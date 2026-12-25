/**
 * The decisions of the complexity ratchet, as pure functions so a test can model both the rule and
 * its violation (scripts/complexity_gate.mjs does the measuring and the file and git I/O).
 *
 * A measurement is { ceiling, over_ceiling, worst, offenders, python: { over_ceiling, worst, offenders } }.
 */

const LANGS = [['typescript', (m) => m], ['python', (m) => m.python]]

const grew = (cur, base) => cur.over_ceiling > base.over_ceiling || cur.worst > base.worst
const fell = (cur, base) => cur.over_ceiling < base.over_ceiling || cur.worst < base.worst

/**
 * The current measurement against the committed baseline.
 * Returns { status: 'pass' | 'tightened' | 'fail' | 'refused', lines: [...] }.
 */
export function compareToBaseline(now, was) {
  if (!was) return { status: 'refused', lines: ['no baseline file: run `node scripts/complexity_gate.mjs --update` and commit it'] }
  if (was.ceiling !== now.ceiling || !was.python) {
    return { status: 'refused', lines: [`the baseline was measured at ceiling ${was.ceiling}${was.python ? '' : ' without Python'}, the gate runs at ${now.ceiling}: run --update in the commit that changes the ceiling`] }
  }
  const lines = []
  let status = 'pass'
  for (const [name, pick] of LANGS) {
    const cur = pick(now)
    const base = pick(was)
    lines.push(`${name}: ceiling ${now.ceiling}: ${cur.over_ceiling} functions over (baseline ${base.over_ceiling}), worst ${cur.worst} (baseline ${base.worst})`)
    if (grew(cur, base)) {
      status = 'fail'
      lines.push(`FAIL (${name}): complexity grew. Split the new function, or reduce elsewhere first. Never add an inline disable.`)
    } else if (status === 'pass' && fell(cur, base)) {
      status = 'tightened'
    }
  }
  return { status, lines }
}

/**
 * The committed baseline against the base branch's baseline, so that a PR cannot loosen it with
 * --update. A lower ceiling is a tightening (re-measured, allowed); a higher one needs the owner.
 */
export function compareToBase(committed, base) {
  if (!base) return { status: 'pass', lines: ['base branch has no baseline yet'] }
  if (committed.ceiling > base.ceiling) {
    return { status: 'fail', lines: [`FAIL: the ceiling rose from ${base.ceiling} to ${committed.ceiling}; raising it needs the owner's written approval (AGENTS.md chore(lint))`] }
  }
  if (committed.ceiling < base.ceiling) return { status: 'pass', lines: [`ceiling lowered from ${base.ceiling} to ${committed.ceiling}: re-measured debt accepted`] }
  const lines = []
  let status = 'pass'
  for (const [name, pick] of LANGS) {
    const cur = pick(committed)
    const old = pick(base)
    if (cur && old && grew(cur, old)) {
      status = 'fail'
      lines.push(`FAIL (${name}): the committed baseline is looser than the base branch's (${cur.over_ceiling} over, worst ${cur.worst}; base ${old.over_ceiling}, worst ${old.worst}). A baseline only moves down.`)
    }
  }
  return { status, lines }
}
