#!/usr/bin/env node
/**
 * chore(lint): cyclomatic complexity ceiling, enforced as a ratchet, in both languages.
 *
 * The ceiling is 10 (McCabe 1976; NIST SP 500-235 section 2.5: "limit to 10 ... or provide a
 * written explanation of why the limit was exceeded"). It lives in one place per language:
 * COMPLEXITY_CEILING in eslint.config.mjs (TypeScript, ESLint's `complexity` rule) and
 * `[tool.ruff.lint.mccabe] max-complexity` in pyproject.toml (Python, Ruff's C901). The two must
 * agree; the gate refuses to run if they do not.
 *
 * Existing debt is far above 10 (the worst TypeScript function scores in the 70s), so a hard
 * ceiling today would block every change. Enforcement is directional: for each language, the
 * count of functions above the ceiling and the worst score may fall and may not rise. New code
 * meets the ceiling; existing debt is visible, counted, and cannot grow. The baseline file is the
 * written explanation NIST asks for: every function in it is listed debt, not an exemption.
 *
 * Fail closed: before measuring, each half lints a probe function one branch over the ceiling and
 * REFUSES if the probe is not flagged (a dropped rule or an ignored path would otherwise read as
 * "debt reduced" and silently re-baseline to zero).
 *
 *   node scripts/complexity_gate.mjs            # check against the baseline
 *   node scripts/complexity_gate.mjs --update   # re-baseline after reducing debt
 */
import { ESLint } from 'eslint'
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { COMPLEXITY_CEILING } from '../eslint.config.mjs'

const CEILING = COMPLEXITY_CEILING
const BASELINE = 'audit/fixer/complexity_baseline.json'
const RUFF_VERSION = '0.16.9'

function refuse(why, next) {
  console.log(`REFUSED: ${why}\n  next step: ${next}`)
  process.exit(2)
}

/** A function with exactly `n` decision points, so complexity n + 1. */
const tsProbe = (n) => `export function f(x: number) {\n${Array.from({ length: n }, (_, i) => `  if (x === ${i}) return ${i}`).join('\n')}\n  return -1\n}\n`
const pyProbe = (n) => `def f(x):\n${Array.from({ length: n }, (_, i) => `    if x == ${i}:\n        return ${i}\n`).join('')}    return -1\n`

function pythonCeiling() {
  const toml = readFileSync('pyproject.toml', 'utf8')
  const m = /\[tool\.ruff\.lint\.mccabe\][^[]*?max-complexity\s*=\s*(\d+)/.exec(toml)
  if (!m) refuse('pyproject.toml has no [tool.ruff.lint.mccabe] max-complexity', 'restore it; it must equal COMPLEXITY_CEILING')
  return Number(m[1])
}

async function typescriptOffenders() {
  const eslint = new ESLint({
    overrideConfig: { rules: { complexity: ['error', CEILING] } },
    overrideConfigFile: 'eslint.config.mjs',
  })
  const [probe] = await eslint.lintText(tsProbe(CEILING), { filePath: 'src/lib/__complexity_probe__.ts' })
  if (!probe.messages.some((m) => m.ruleId === 'complexity')) {
    refuse(`ESLint did not flag a probe at complexity ${CEILING + 1} in src/lib`, 'check the complexity override and eslint.config.mjs ignores')
  }
  const results = await eslint.lintFiles(['src/**/*.ts', 'src/**/*.tsx'])
  const offenders = []
  for (const r of results) {
    for (const m of r.messages) {
      const n = m.ruleId === 'complexity' && /complexity of (\d+)/.exec(m.message)
      if (n) offenders.push({ score: +n[1], file: r.filePath.split(`${process.cwd()}/`).pop(), line: m.line })
    }
  }
  return offenders
}

function ruff(args, input) {
  const out = spawnSync('ruff', ['check', '--no-cache', '--output-format', 'json', '--exit-zero', ...args], {
    encoding: 'utf8', input, maxBuffer: 256 * 1024 * 1024,
  })
  if (out.error || out.status !== 0) refuse(`ruff did not run (${out.error?.message ?? out.stderr.trim()})`, `pip install ruff==${RUFF_VERSION}`)
  return JSON.parse(out.stdout)
}

function pythonOffenders() {
  const version = spawnSync('ruff', ['--version'], { encoding: 'utf8' })
  if (version.status !== 0) refuse('ruff is not installed', `pip install ruff==${RUFF_VERSION}`)
  if (!version.stdout.includes(RUFF_VERSION)) refuse(`ruff is ${version.stdout.trim()}, the gate is pinned to ${RUFF_VERSION}`, `pip install ruff==${RUFF_VERSION}`)
  const probe = ruff(['--stdin-filename', 'scripts/__complexity_probe__.py', '-'], pyProbe(CEILING))
  if (!probe.some((d) => d.code === 'C901')) {
    refuse(`ruff did not flag a probe at complexity ${CEILING + 1} under pyproject.toml`, 'restore extend-select = ["C901"] in pyproject.toml')
  }
  return ruff(['.'])
    .filter((d) => d.code === 'C901')
    .map((d) => ({ score: +/\((\d+) > \d+\)/.exec(d.message)[1], file: d.filename.split(`${process.cwd()}/`).pop(), line: d.location.row }))
}

const summary = (offenders) => {
  offenders.sort((a, b) => b.score - a.score || a.file.localeCompare(b.file))
  return { over_ceiling: offenders.length, worst: offenders[0]?.score ?? 0, worst_offenders: offenders.slice(0, 10) }
}

if (pythonCeiling() !== CEILING) {
  refuse(`pyproject.toml max-complexity is ${pythonCeiling()}, eslint.config.mjs COMPLEXITY_CEILING is ${CEILING}`, 'make them equal')
}
const ts = summary(await typescriptOffenders())
const py = summary(pythonOffenders())
const now = { ceiling: CEILING, ...ts, python: py }

if (process.argv.includes('--update') || !existsSync(BASELINE)) {
  writeFileSync(BASELINE, JSON.stringify(now, null, 1) + '\n')
  console.log(`complexity baseline written: ts ${ts.over_ceiling} over, worst ${ts.worst}; python ${py.over_ceiling} over, worst ${py.worst}`)
  process.exit(0)
}

const was = JSON.parse(readFileSync(BASELINE, 'utf8'))
if (was.ceiling !== CEILING || !was.python) {
  refuse(`the baseline was measured at ceiling ${was.ceiling}${was.python ? '' : ' without Python'}, the gate runs at ${CEILING}`,
    'run `node scripts/complexity_gate.mjs --update` in the commit that changes the ceiling, and state it in the PR')
}
let failed = false
let reduced = false
for (const [name, cur, base] of [['typescript', ts, was], ['python', py, was.python]]) {
  console.log(`${name}: ceiling ${CEILING}: ${cur.over_ceiling} functions over (baseline ${base.over_ceiling}), worst ${cur.worst} (baseline ${base.worst})`)
  if (cur.over_ceiling > base.over_ceiling || cur.worst > base.worst) {
    failed = true
    console.log(`\nFAIL (${name}): complexity grew. Split the new function, or reduce elsewhere first. Never add an inline disable.`)
    for (const o of cur.worst_offenders.slice(0, 8)) console.log(`  ${o.score}  ${o.file}:${o.line}`)
  }
  reduced ||= cur.over_ceiling < base.over_ceiling || cur.worst < base.worst
}
if (failed) process.exit(1)
if (reduced) {
  writeFileSync(BASELINE, JSON.stringify(now, null, 1) + '\n')
  console.log('debt reduced; baseline tightened.')
}
process.exit(0)
