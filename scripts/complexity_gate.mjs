#!/usr/bin/env node
/**
 * chore(lint): cyclomatic complexity ceiling for TypeScript, enforced as a ratchet. Python has its
 * own per-function gate, scripts/complexity_gate_py.py, which counts as ESLint does (owner decision
 * O21); this script checks that both read the same ceiling and, with --base-ref, that neither
 * committed baseline is looser than the base branch's.
 *
 * The ceiling is 10 (McCabe 1976; NIST SP 500-235 section 2.5: "limit to 10 ... or provide a
 * written explanation of why the limit was exceeded"). One number per language, which must agree:
 * COMPLEXITY_CEILING in eslint.config.mjs and `[tool.ruff.lint.mccabe] max-complexity` in
 * pyproject.toml (read by complexity_gate_py.py; Ruff's C901 uses it too, as an editor warning
 * that counts fewer branches than the gate). The gate refuses to run if they differ.
 *
 * Existing TypeScript debt is far above 10 (the worst function scores in the 70s), so a hard
 * ceiling today would block every change. Enforcement is directional: the count of functions above
 * the ceiling and the worst score may fall and may not rise. The baseline file lists every
 * over-ceiling function: the written explanation NIST asks for, not an exemption.
 *
 * Fail closed: before measuring, the gate lints a probe one branch over the ceiling and REFUSES if
 * it is not flagged (a dropped rule or an ignored path would otherwise read as "debt reduced").
 *
 *   node scripts/complexity_gate.mjs                     # check against the baseline
 *   node scripts/complexity_gate.mjs --base-ref <ref>    # also: the committed baseline is no looser than <ref>'s (CI)
 *   node scripts/complexity_gate.mjs --update            # re-baseline (a rise is still caught by --base-ref in CI)
 */
import { ESLint } from 'eslint'
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { COMPLEXITY_CEILING } from '../eslint.config.mjs'
import { compareToBaseline, compareToBase, compareToBasePython } from './complexity_ratchet.mjs'

const CEILING = COMPLEXITY_CEILING
const BASELINE = 'audit/fixer/complexity_baseline.json'
/** Written by scripts/complexity_gate_py.py, which measures Python per function (owner decision O21). */
const BASELINE_PY = 'audit/fixer/complexity_baseline_py.json'

function refuse(why, next) {
  console.log(`REFUSED: ${why}\n  next step: ${next}`)
  process.exit(2)
}

/** A function with exactly `n` decision points, so complexity n + 1. */
const tsProbe = (n) => `export function f(x: number) {\n${Array.from({ length: n }, (_, i) => `  if (x === ${i}) return ${i}`).join('\n')}\n  return -1\n}\n`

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

const summary = (offenders) => {
  offenders.sort((a, b) => b.score - a.score || a.file.localeCompare(b.file))
  return { over_ceiling: offenders.length, worst: offenders[0]?.score ?? 0, offenders }
}

if (pythonCeiling() !== CEILING) {
  refuse(`pyproject.toml max-complexity is ${pythonCeiling()}, eslint.config.mjs COMPLEXITY_CEILING is ${CEILING}`, 'make them equal')
}
const ts = summary(await typescriptOffenders())
const now = { ceiling: CEILING, ...ts }

function baseBaseline(ref, file = BASELINE) {
  const out = spawnSync('git', ['show', `${ref}:${file}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  if (out.status !== 0) {
    if (/does not exist|exists on disk, but not in/.test(out.stderr)) return null
    refuse(`git show ${ref}:${file} failed: ${out.stderr.trim()}`, `fetch the base branch first (git fetch origin main); do not use --depth on a full clone, it makes the clone shallow`)
  }
  return JSON.parse(out.stdout)
}

const write = () => writeFileSync(BASELINE, JSON.stringify(now, null, 1) + '\n')
if (process.argv.includes('--update')) {
  write()
  console.log(`complexity baseline written: ${ts.over_ceiling} over, worst ${ts.worst}`)
  process.exit(0)
}

const result = compareToBaseline(now, existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : null)
if (result.status === 'refused') refuse(result.lines.join('; '), 'see the line above')
for (const line of result.lines) console.log(line)
if (result.status === 'fail') {
  for (const o of ts.offenders.slice(0, 8)) console.log(`  ${o.score}  ${o.file}:${o.line}`)
  process.exit(1)
}
if (result.status === 'tightened') {
  write()
  console.log('debt reduced; baseline tightened.')
}
const refAt = process.argv.indexOf('--base-ref')
if (refAt >= 0) {
  const ref = process.argv[refAt + 1]
  if (!ref) refuse('--base-ref needs a git ref', 'pass e.g. --base-ref FETCH_HEAD')
  const vsBase = compareToBase(JSON.parse(readFileSync(BASELINE, 'utf8')), baseBaseline(ref))
  const vsBasePy = compareToBasePython(JSON.parse(readFileSync(BASELINE_PY, 'utf8')), baseBaseline(ref, BASELINE_PY))
  for (const line of [...vsBase.lines, ...vsBasePy.lines]) console.log(line)
  if (vsBase.status === 'fail' || vsBasePy.status === 'fail') process.exit(1)
}
process.exit(0)
