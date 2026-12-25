/**
 * Contract: when a learner's output is wrong, the editor says where; and its chrome is in Spanish.
 *
 * UX report 21 Dec. M3: a wrong output got only «Output diferente al esperado», so a learner with
 * many printed lines had to find the difference by eye. M4: the buttons read Run and Reset in a
 * Spanish course. These tests model both defects: the old sentence and the English labels fail them.
 * The gutter drift (M5) and ligatures (M6) are measured in the rendered page, in
 * scripts/static_public.spec.ts.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

import { describeDifference, firstDifference } from '../../src/components/course/code-playground-diff'

test('the first differing line is named, with both sides', () => {
  const d = firstDifference('a\nb\nc', 'a\nB\nc')
  assert.deepEqual(d, { line: 2, expected: 'b', actual: 'B' })
  assert.equal(describeDifference(d!), 'Primera diferencia en la línea 2. Se esperaba «b» y tu código imprimió «B».')
})

test('output that stops early, or prints an extra line, is described as such', () => {
  const short = firstDifference('a\nb', 'a')!
  assert.deepEqual(short, { line: 2, expected: 'b', actual: null })
  assert.match(describeDifference(short), /termina en la línea 1; se esperaba una línea 2: «b»/)
  const long = firstDifference('a', 'a\nextra')!
  assert.deepEqual(long, { line: 2, expected: null, actual: 'extra' })
  assert.match(describeDifference(long), /una línea de más \(2\): «extra»/)
})

test('equal output, or one that differs only by trailing spaces, has no difference', () => {
  assert.equal(firstDifference('a\nb\n', 'a  \nb'), null)
})

test('a wrong verdict after a finished run carries the difference; after an error it points at the error', async () => {
  const { mismatchNote } = await import('../../src/components/course/CodePlayground')
  const out = [{ type: 'stdout' as const, content: '41' }]
  assert.match(mismatchNote({ outcome: 'ok', lines: [] }, out, '42') ?? '', /línea 1\. Se esperaba «42» y tu código imprimió «41»/)
  assert.match(mismatchNote({ outcome: 'error', lines: [] }, out, '42') ?? '', /se detuvo con un error/)
  assert.equal(mismatchNote({ outcome: 'stopped', lines: [] }, out, '42'), null)
  assert.equal(mismatchNote({ outcome: 'ok', lines: [] }, out, undefined), null)
})

const PLAYGROUND = readFileSync(join(process.cwd(), 'src/components/course/CodePlayground.tsx'), 'utf8')
const CSS = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8')

test('the verdict and the diagnostic agree: every failed verdict names a line (Codex review, PR 247)', async () => {
  const { verdict, mismatchNote } = await import('../../src/components/course/CodePlayground')
  const ok = { outcome: 'ok' as const, lines: [] }
  const out = (...l: string[]) => l.map((content) => ({ type: 'stdout' as const, content }))
  // trailing spaces on an interior line: invisible, so not a failure
  assert.equal(verdict(ok, out('a  ', 'b'), 'a\nb'), true)
  assert.equal(mismatchNote(ok, out('a  ', 'b'), 'a\nb'), null)
  // a real difference after such a line is still found, at its own line
  assert.equal(verdict(ok, out('a  ', 'c'), 'a\nb'), false)
  assert.match(mismatchNote(ok, out('a  ', 'c'), 'a\nb') ?? '', /línea 2/)
})

test('the editor chrome is in Spanish (the defect: Run, Reset, Output)', () => {
  for (const english of [/^\s*Run\s*$/m, /^\s*Reset\s*$/m, /^\s*Output\s*$/m, /Output diferente al esperado/]) {
    assert.doesNotMatch(PLAYGROUND, english)
  }
  for (const spanish of [/^\s*Ejecutar\s*$/m, /^\s*Reiniciar\s*$/m, /^\s*Salida\s*$/m]) assert.match(PLAYGROUND, spanish)
})

test('code blocks turn ligatures off', () => {
  const block = CSS.slice(CSS.indexOf('.code-block {'), CSS.indexOf('}', CSS.indexOf('.code-block {')))
  assert.match(block, /font-variant-ligatures: none/)
})
