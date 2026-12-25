/**
 * The decisions of the complexity ratchet, as pure functions so a test can model both the rule and
 * its violation (scripts/complexity_gate.mjs does the measuring and the file and git I/O).
 *
 * A TypeScript measurement is { ceiling, over_ceiling, worst, offenders }. Python is measured per function
 * by scripts/complexity_gate_py.py (owner decision O21), whose baseline is { ceiling, offenders: {key: score} }.
 */

const LANGS = [['typescript', (m) => m]]

const grew = (cur, base) => cur.over_ceiling > base.over_ceiling || cur.worst > base.worst
const fell = (cur, base) => cur.over_ceiling < base.over_ceiling || cur.worst < base.worst

/**
 * The current measurement against the committed baseline.
 * Returns { status: 'pass' | 'tightened' | 'fail' | 'refused', lines: [...] }.
 */
export function compareToBaseline(now, was) {
  if (!was) return { status: 'refused', lines: ['no baseline file: run `node scripts/complexity_gate.mjs --update` and commit it'] }
  if (was.ceiling !== now.ceiling) {
    return { status: 'refused', lines: [`the baseline was measured at ceiling ${was.ceiling}, the gate runs at ${now.ceiling}: run --update in the commit that changes the ceiling`] }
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

/**
 * The committed Python baseline against the base branch's, per function: no new key and no higher
 * score at the same ceiling, so editing complexity_baseline_py.json by hand cannot absorb new debt.
 */
export function compareToBasePython(committed, base) {
  if (!base) return { status: 'pass', lines: ['base branch has no Python baseline yet'] }
  if (committed.ceiling > base.ceiling) {
    return { status: 'fail', lines: [`FAIL (python): the ceiling rose from ${base.ceiling} to ${committed.ceiling}; raising it needs the owner's written approval`] }
  }
  if (committed.ceiling < base.ceiling) return { status: 'pass', lines: [`python ceiling lowered from ${base.ceiling} to ${committed.ceiling}: re-measured debt accepted`] }
  const lines = Object.entries(committed.offenders)
    .filter(([key, score]) => !(key in base.offenders) || score > base.offenders[key])
    .map(([key, score]) => `FAIL (python): ${key} is ${score} in the committed baseline, ${base.offenders[key] ?? 'absent'} on the base branch. A baseline only moves down.`)
  return { status: lines.length ? 'fail' : 'pass', lines }
}
