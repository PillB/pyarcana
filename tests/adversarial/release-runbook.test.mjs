/**
 * docs/RELEASE_RUNBOOK.md, the release plan the person deploying follows, held to the repository.
 *
 * A runbook fails silently: a script is renamed, a REDEPLOY step is renumbered, a path moves, and
 * the page still reads fine while it sends the reader to something that no longer exists. Each
 * check runs twice: on the real files (must pass) and on a copy with the drift a future edit could
 * make (must fail and name what drifted). Without the second half a green run would only prove the
 * checker accepts the text it was written from.
 *
 * Checks:
 *   1. every `npm run <script>` it names is a script in package.json;
 *   2. every repository path it names in backticks exists;
 *   3. every "REDEPLOY Xn" step it cites (B1…B8, D1…D3, R1…R3) is a `### Xn.` heading in
 *      workers/billing/REDEPLOY.md, and every such heading appears in its step table;
 *   4. it holds no Cloudflare-token-shaped string and no 32-hex id.
 */
import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8')
const RUNBOOK = read('docs/RELEASE_RUNBOOK.md')
const REDEPLOY = read('workers/billing/REDEPLOY.md')
const SCRIPTS = Object.keys(JSON.parse(read('package.json')).scripts)

function missingScripts(doc, scripts) {
  const named = [...doc.matchAll(/npm run ([a-z0-9:_-]+)/g)].map((m) => m[1])
  return [...new Set(named)].filter((s) => !scripts.includes(s))
}

function missingPaths(doc, exists) {
  const candidates = [...doc.matchAll(/`([^`\s]+)`/g)].map((m) => m[1].replace(/[),.:]+$/, ''))
  const looksLikePath = (p) => /^(src|scripts|docs|tests|workers|audit|capstone_validation|course-state)\//.test(p)
  return [...new Set(candidates.filter(looksLikePath))].filter((p) => !exists(p))
}

function redeploySteps(doc) {
  return [...doc.matchAll(/^### ([BDR]\d+)\./gm)].map((m) => m[1])
}

function stepProblems(runbook, redeploy) {
  const real = redeploySteps(redeploy)
  const cited = [...runbook.matchAll(/REDEPLOY\s+\*{0,2}([BDR]\d+)/g)].map((m) => m[1])
  const tabled = [...runbook.matchAll(/^\| \*\*([BD]\d+)\*\* \|/gm)].map((m) => m[1])
  const problems = []
  for (const s of new Set([...cited, ...tabled])) if (!real.includes(s)) problems.push(`cites ${s}, which REDEPLOY.md does not have`)
  for (const s of real.filter((x) => /^[BD]/.test(x))) if (!tabled.includes(s)) problems.push(`REDEPLOY.md step ${s} is missing from the §5 table`)
  return problems
}

function secrets(doc) {
  return [...doc.matchAll(/\b[0-9a-f]{32}\b|\b[A-Za-z0-9_-]{40}\b/g)].map((m) => m[0])
}

const fileExists = (p) => existsSync(path.join(ROOT, p))

test('every npm script the runbook names exists', () => {
  assert.deepEqual(missingScripts(RUNBOOK, SCRIPTS), [], 'docs/RELEASE_RUNBOOK.md names npm scripts that package.json does not define; rename them in the runbook')
})
test('drift: a renamed npm script is reported', () => {
  assert.deepEqual(missingScripts(RUNBOOK, SCRIPTS.filter((s) => s !== 'test:ux-gates')), ['test:ux-gates'])
})

test('every repository path the runbook names exists', () => {
  assert.deepEqual(missingPaths(RUNBOOK, fileExists), [], 'docs/RELEASE_RUNBOOK.md names paths that do not exist; update the runbook')
})
test('drift: a moved file is reported', () => {
  const moved = RUNBOOK.replace('`scripts/hash_route_entry_check.mjs`', '`scripts/route_check_renamed.mjs`') + '\n`scripts/route_check_renamed.mjs`\n'
  assert.deepEqual(missingPaths(moved, fileExists), ['scripts/route_check_renamed.mjs'])
})

test('every REDEPLOY step cited exists, and every B/D step is explained', () => {
  assert.deepEqual(stepProblems(RUNBOOK, REDEPLOY), [], 'docs/RELEASE_RUNBOOK.md and workers/billing/REDEPLOY.md disagree on step names; align §5')
})
test('drift: a renumbered REDEPLOY step is reported both ways', () => {
  const renumbered = REDEPLOY.replace('### B8.', '### B9.')
  const p = stepProblems(RUNBOOK, renumbered)
  assert.ok(p.some((x) => x.includes('cites B8')), `expected "cites B8", got ${JSON.stringify(p)}`)
  assert.ok(p.some((x) => x.includes('step B9 is missing')), `expected "B9 is missing", got ${JSON.stringify(p)}`)
})

test('no token or 32-hex id in the runbook', () => {
  assert.deepEqual(secrets(RUNBOOK), [])
})
test('drift: a pasted token is reported', () => {
  const leaked = RUNBOOK + '\nexport CLOUDFLARE_API_TOKEN=abcdEFGHijklMNOPqrstUVWXyz0123456789_-ab\n'
  assert.equal(secrets(leaked).length, 1)
})
