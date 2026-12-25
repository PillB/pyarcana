/**
 * Structure test for docs/process/REVIEW_ROLES.md (setup prompt v1.2, step 6).
 *
 * Correct behaviour: every gate has exactly one decider; a veto belongs only to a role with a
 * written veto scope; the developer never decides, vetoes or approves; every matrix column has a
 * role block with all five fields; every backticked trigger path matches a file.
 * Defects this catches: each of those rules broken by a later edit. Every rule has a positive and a
 * negative fixture below, so a parser that stopped reading the doc cannot pass silently.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, globSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const DOC_PATH = 'docs/process/REVIEW_ROLES.md'
const DOC = readFileSync(new URL(DOC_PATH, `file://${ROOT}`), 'utf8')
const FIELDS = ['Mandate', 'Activates on', 'Input level', 'Veto scope', 'Escalation']
const LEVELS = new Set(['D', 'V', 'A', 'S', 'C', 'P', '-'])
const AUTHOR = 'DEV'

function section(md, heading) {
  const start = md.search(new RegExp(`^## \\d+\\. ${heading}`, 'm'))
  if (start < 0) return ''
  const rest = md.slice(start + 1)
  const end = rest.search(/\n## /)
  return end < 0 ? rest : rest.slice(0, end)
}
const rows = (text) => text.split('\n').filter((l) => l.startsWith('|') && !/^\|[-| :]+\|$/.test(l))
  .map((l) => l.slice(1, -1).split('|').map((c) => c.trim()))

function parseRoles(md) {
  const roles = {}
  for (const block of section(md, 'Roles').split('\n### ').slice(1)) {
    roles[block.split(/\s/)[0]] = Object.fromEntries([...block.matchAll(/^- \*\*([^:*]+):\*\* (.+)$/gm)].map((m) => [m[1], m[2]]))
  }
  return roles
}
function parseMatrix(md) {
  const [header, ...body] = rows(section(md, 'Gates'))
  return header ? { cols: header.slice(1), gates: body.map(([gate, ...cells]) => ({ gate, cells })) } : { cols: [], gates: [] }
}
function cellProblems(gate, cells, cols, roles) {
  const out = []
  for (const c of cells) if (!LEVELS.has(c)) out.push(`${gate}: bad level "${c}"`)
  if (cells.length !== cols.length) out.push(`${gate}: ${cells.length} cells for ${cols.length} columns`)
  const deciders = cells.filter((c) => c === 'D').length
  if (deciders !== 1) out.push(`${gate}: ${deciders} deciders, need exactly 1`)
  cells.forEach((c, i) => {
    const scope = roles[cols[i]]?.['Veto scope'] ?? 'none'
    if (c === 'V' && /^none\b/i.test(scope)) out.push(`${gate}: ${cols[i]} vetoes with no scope`)
    if (cols[i] === AUTHOR && ['D', 'V', 'A'].includes(c)) out.push(`${gate}: the author holds ${c}`)
  })
  return out
}
function matrixProblems(md) {
  const roles = parseRoles(md)
  const { cols, gates } = parseMatrix(md)
  const out = cols.filter((c) => !roles[c]).map((c) => `column ${c} has no role block`)
  for (const { gate, cells } of gates) out.push(...cellProblems(gate, cells, cols, roles))
  return out
}
const roleProblems = (md) => Object.entries(parseRoles(md))
  .flatMap(([id, f]) => FIELDS.filter((k) => !f[k]).map((k) => `${id}: missing ${k}`))
const triggerPaths = (md) => rows(section(md, 'Triggers')).slice(1)
  .map(([t]) => /^`([^`]+)`$/.exec(t)?.[1]).filter(Boolean)
const deadPaths = (md) => triggerPaths(md).filter((p) => globSync(p, { cwd: ROOT }).length === 0)

const GOOD = `## 3. Roles
### AAA — One
- **Mandate:** m
- **Activates on:** a
- **Input level:** D
- **Veto scope:** none.
- **Escalation:** e
### BBB — Two
- **Mandate:** m
- **Activates on:** a
- **Input level:** V
- **Veto scope:** any claim without held-out data.
- **Escalation:** e
## 4. Gates and the decision matrix
| Gate | AAA | BBB |
|---|---|---|
| G1 x | D | V |
## 5. Triggers
| Trigger | Roles |
|---|---|
| \`no/such/file.zzz\` | BBB |
| \`package.json\` | BBB |
## 6. Next`
const swap = (row) => GOOD.replace('| G1 x | D | V |', row)

test('fixture: a well-formed doc has no problems', () => {
  assert.deepEqual([...matrixProblems(GOOD), ...roleProblems(GOOD)], [])
})

test('fixture: each rule is caught', () => {
  assert.match(matrixProblems(swap('| G1 x | D | D |')).join(), /2 deciders/)
  assert.match(matrixProblems(swap('| G1 x | C | V |')).join(), /0 deciders/)
  assert.match(matrixProblems(swap('| G1 x | V | D |')).join(), /AAA vetoes with no scope/)
  assert.match(matrixProblems(swap('| G1 x | D | X |')).join(), /bad level "X"/)
  assert.match(matrixProblems(swap('| G1 x | D |')).join(), /1 cells for 2 columns/)
  assert.match(matrixProblems(GOOD.replace(/BBB/g, 'DEV').replace('| G1 x | D | V |', '| G1 x | C | D |')).join(), /the author holds D/)
  assert.match(matrixProblems(GOOD.replace(/BBB/g, 'DEV').replace('| G1 x | D | V |', '| G1 x | D | A |')).join(), /the author holds A/)
  assert.match(matrixProblems(GOOD.replace('| Gate | AAA | BBB |', '| Gate | AAA | ZZZ |')).join(), /ZZZ has no role block/)
  assert.match(roleProblems(GOOD.replace('- **Escalation:** e\n## 4', '\n## 4')).join(), /BBB: missing Escalation/)
  assert.deepEqual(triggerPaths(GOOD), ['no/such/file.zzz', 'package.json'])
  assert.deepEqual(deadPaths(GOOD), ['no/such/file.zzz'], 'the dead-path check must flag a missing file and pass an existing one')
})

test(`${DOC_PATH}: one decider per gate, scoped vetoes, complete roles`, () => {
  const { gates } = parseMatrix(DOC)
  assert.ok(gates.length >= 5, `${DOC_PATH}: gate matrix did not parse (${gates.length} rows); keep the "## 4. Gates" heading and table`)
  const problems = [...matrixProblems(DOC), ...roleProblems(DOC)]
  assert.deepEqual(problems, [], `${DOC_PATH}: ${problems.join('; ')}`)
})

test(`${DOC_PATH}: every trigger path matches a file`, () => {
  const paths = triggerPaths(DOC)
  assert.ok(paths.length > 0, `${DOC_PATH}: no trigger paths parsed from "## 5. Triggers"`)
  const dead = deadPaths(DOC)
  assert.deepEqual(dead, [], `${DOC_PATH}: stale trigger paths (no file matches): ${dead.join(', ')}; fix the path or the row`)
})
