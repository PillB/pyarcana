/**
 * The figure-reference parser must resolve structure, never echo raw text.
 *
 * A prose or comment mention of `figures: [` is a real scenario (the lesson
 * documents its own fields), and this parser feeds the schema gate, the optional-
 * block guard and the render probe. A raw regex over source made such a mention a
 * phantom figure id (then demanded of the registry), made an unbalanced `[` in a
 * comment throw and take every consumer down, and let a `}` inside a caption
 * silently drop the real entry beside it — the exact invisible-figure failure the
 * parser exists to prevent. These cases are the red-team counterexamples, kept as
 * the regression they now guard.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { figureRefs } from '../../scripts/lib/figure_refs.mjs'

test('a figures: mention inside a string is not a figure', () => {
  const src = `const p = ["texto figures: [{ id: 'PHANTOM', after: 9 }] fin"]`
  assert.deepEqual(figureRefs(src), [])
})

test('an unbalanced figures: [ inside a comment does not throw the consumers', () => {
  const src = `// ver figures: [ { sin cerrar\nconst b = { figure: { id: "REAL", caption: "x" } }`
  assert.deepEqual(figureRefs(src), [{ id: 'REAL', after: null }])
})

test('braces or brackets inside a caption do not hide the entry that holds them', () => {
  const src = `const f = { figures: [ { id: "OK", after: 1, caption: 'usar [x] y {y} y "comillas"' } ] }`
  assert.deepEqual(figureRefs(src), [{ id: 'OK', after: 1 }])
})

test('a field that merely ends in "figure" is not a figure slot', () => {
  const src = `const subfigure: { id: "NO" }`
  assert.deepEqual(figureRefs(src), [])
})

test('CRLF section files parse identically', () => {
  const src = "const a = { figures: [\r\n  { id: \"W\", after: 2 }\r\n] }"
  assert.deepEqual(figureRefs(src), [{ id: 'W', after: 2 }])
})

test('figure syntax inside a template literal is prose, not structure', () => {
  assert.deepEqual(figureRefs("const code = `echo hi figures: [{ id: 'NO', after: 1 }]`"), [])
})

test('figure syntax inside a template expression IS structure (it is real code)', () => {
  const src = "const t = `a ${ figures: [ { id: 'FROMEXPR', after: 1 } ] } b`"
  assert.deepEqual(figureRefs(src), [{ id: 'FROMEXPR', after: 1 }])
})

test('a genuinely unbalanced real figures: array fails loudly', () => {
  assert.throws(() => figureRefs('const a = { figures: [ { id: "X", after: 1'), /unbalanced|unterminated/)
})

test('the real S01 file yields exactly its five figure references, three anchored', () => {
  const src = readFileSync('src/lib/course/sections/s01-setup.ts', 'utf8')
  const refs = figureRefs(src)
  assert.deepEqual(refs, [
    { id: 'S01-repl-vs-script', after: null },
    { id: 'S01-cwd-path', after: null },
    { id: 'S01-repro-two-machines', after: 1 },
    { id: 'S01-terminal-shell-venv', after: 2 },
    { id: 'S01-commit-push-clone', after: 3 },
  ])
})
