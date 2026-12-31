/**
 * Scripts that read git output which grows with the repository give Node room for it.
 *
 * Correct behaviour: a call to execSync, execFileSync or spawnSync that captures the output of a
 * whole-tree git listing (ls-files, ls-tree, log, diff), or a `git(...)` helper that runs whatever
 * command a caller passes, sets `maxBuffer`. Defect this catches: Node's default maxBuffer is
 * 1 MiB. On 11 Dec 2026 the repository's file list passed it (15,425 paths, 1,053,530 bytes) and
 * the preservation sentinel's helper threw ENOBUFS, failing PR 226 as TESTS_MIGRATIONS_UNCOMPARABLE
 * although it removed nothing. generate_preservation_manifest.mjs had the same helper. The file
 * list only grows, so a new call written the old way fails some later PR the same way.
 *
 * Calls whose output goes straight to the terminal (`stdio: 'inherit'`) or nowhere
 * (`stdio: 'ignore'`) have no buffer to fill and are not checked.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const DIRS = ['scripts', 'tools']
const SKIP = new Set(['node_modules', 'quarantine_theater', '.next'])
const CALL = /\b(execSync|execFileSync|spawnSync)\s*\(/g
const GROWS = /\b(ls-files|ls-tree|log|diff)\b/

function sources(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue
    const path = join(dir, name)
    if (statSync(path).isDirectory()) sources(path, out)
    else if (/\.(mjs|js|mts|ts)$/.test(name) && !/\.test\./.test(name)) out.push(path)
  }
  return out
}

/** The text of the call starting at `open` (the index of its opening parenthesis), brackets balanced. */
function callText(src, open) {
  let depth = 0
  for (let i = open; i < src.length; i++) {
    const c = src[i]
    if (c === '(' || c === '{' || c === '[') depth++
    else if (c === ')' || c === '}' || c === ']') depth--
    if (depth === 0) return src.slice(open, i + 1)
  }
  return src.slice(open)
}

/** Every call that captures git output able to pass 1 MiB without setting maxBuffer, as file:line. */
export function unboundedGitCalls(files, read = (f) => readFileSync(f, 'utf8')) {
  const found = []
  for (const file of files) {
    const src = read(file)
    for (const m of src.matchAll(CALL)) {
      const text = callText(src, m.index + m[0].length - 1)
      if (/maxBuffer/.test(text) || /stdio:\s*['"](inherit|ignore)['"]/.test(text)) continue
      const runsGit = /^\(\s*['"`]git\b/.test(text)
      // A helper declared on one of the three lines above the call, e.g. `function git(cmd) {`.
      const above = src.slice(0, m.index).split('\n').slice(-4).join('\n')
      const insideGitHelper = /(function\s+(git|tryGit)\s*\(|const\s+(git|tryGit)\s*=)/.test(above)
      if ((runsGit && GROWS.test(text)) || insideGitHelper) {
        found.push(`${relative(ROOT, file)}:${src.slice(0, m.index).split('\n').length}`)
      }
    }
  }
  return found
}

test('no script captures growing git output with Node\'s 1 MiB default buffer', () => {
  const files = DIRS.flatMap((d) => sources(join(ROOT, d)))
  assert.ok(files.length > 50, `found only ${files.length} script files; the scan is not reading the repository`)
  const bad = unboundedGitCalls(files)
  assert.deepEqual(bad, [], `these calls would throw ENOBUFS once their output passes 1 MiB; pass maxBuffer (scripts/preservation/history.mjs exports MAX_BUFFER):\n  ${bad.join('\n  ')}`)
})

test('the scan flags both shapes of the defect and passes their fixed forms', () => {
  const fixtures = {
    'helper.mjs': "function git(cmd) {\n  return execSync(cmd, { cwd: ROOT, encoding: 'utf8' }).trim()\n}\n",
    'literal.mjs': "const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })\n",
    'helper-fixed.mjs': "function git(cmd) {\n  return execSync(cmd, { cwd: ROOT, encoding: 'utf8', maxBuffer: MAX_BUFFER }).trim()\n}\n",
    'literal-fixed.mjs': "const files = execFileSync('git', ['ls-files'], { encoding: 'utf8', maxBuffer: 1 << 28 })\n",
    'small.mjs': "const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' })\n",
    'inherit.mjs': "spawnSync('git', ['log'], { stdio: 'inherit' })\n",
  }
  const bad = unboundedGitCalls(Object.keys(fixtures).map((f) => join(ROOT, f)), (f) => fixtures[relative(ROOT, f)])
  assert.deepEqual(bad, ['helper.mjs:2', 'literal.mjs:1'])
})
