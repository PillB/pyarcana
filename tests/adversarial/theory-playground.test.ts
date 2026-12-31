/**
 * Contract: the «Pruébalo tú mismo» editor at the end of each theory tab practises that section.
 *
 * Live test 2026-12-25: 37 of 52 sections opened the editor on code from the retired curriculum
 * (S10 Módulos y CLI on scikit-learn, S14 NumPy on password hashing that crashed in Pyodide, S41
 * FastAPI on QLoRA). src/lib/course/theory-playground.ts now names, for each of those sections, one
 * of its own theory examples. These tests read the real course (COURSE_SECTIONS) and fail when:
 * the editor's code is not one of the section's own theory examples (the defect); a named
 * example disappears or loses its pinned output; or a moved block breaks the pick (drift).
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

import { COURSE_SECTIONS } from '../../src/lib/course'
import { THEORY_PLAYGROUND, theoryPlayground } from '../../src/lib/course/theory-playground'

const VIEW = readFileSync(join(process.cwd(), 'src/components/course/SectionView.tsx'), 'utf8')
const PLAYGROUND = readFileSync(join(process.cwd(), 'src/components/course/CodePlayground.tsx'), 'utf8')

/** The old `demos` dictionary's code for a section, read from the source as the learner got it. */
function legacyDemoCode(sectionId: string): string | null {
  const start = VIEW.indexOf(`    '${sectionId}': {\n      title: '`)
  if (start < 0) return null
  const code = VIEW.indexOf('code: `', start)
  return VIEW.slice(code + 7, VIEW.indexOf('`,', code + 7))
}

const byId = new Map(COURSE_SECTIONS.map((s) => [s.id, s]))

test('every named section exists and every named example is in its own theory, with a pinned output', () => {
  const missing: string[] = []
  for (const [id, title] of Object.entries(THEORY_PLAYGROUND)) {
    const section = byId.get(id)
    const demo = section ? theoryPlayground(id, section.theory) : null
    if (!demo || !demo.expectedOutput) missing.push(`${id}: ${title}`)
  }
  assert.deepEqual(missing, [], 'expected each name to match a theory code title with an output')
})

test("the editor's code is the section's own, not the retired curriculum's (the defect)", () => {
  const offTopic: string[] = []
  for (const id of Object.keys(THEORY_PLAYGROUND)) {
    const section = byId.get(id)!
    const shown = theoryPlayground(id, section.theory)?.code ?? legacyDemoCode(id) ?? ''
    const own = section.theory.some((b) => b.code?.code === shown)
    if (!own) offTopic.push(id)
  }
  assert.deepEqual(offTopic, [])
})

test('the 37 sections whose old demo was off-topic are all covered, and only through this map', () => {
  assert.equal(Object.keys(THEORY_PLAYGROUND).length, 37)
  // The defect model: the old demo of S14 is the hashing code that crashed in Pyodide.
  assert.match(legacyDemoCode('security') ?? '', /pbkdf2_hmac/)
  assert.doesNotMatch(theoryPlayground('security', byId.get('security')!.theory)!.code, /pbkdf2_hmac/)
  assert.match(VIEW, /theoryPlayground\(sectionId, theory\) \?\? demos\[sectionId\]/, 'the map wins over the old dictionary')
})

test('drift: a theory block inserted before the pick, or the pick moved, keeps the same example', () => {
  const section = byId.get('llm-finetuning')!
  const before = theoryPlayground(section.id, section.theory)!
  const inserted = [{ heading: 'nuevo', paragraphs: [], code: { language: 'python', title: 'otro.py', code: 'print(1)', output: '1' } }, ...section.theory]
  assert.equal(theoryPlayground(section.id, inserted)!.code, before.code)
  assert.equal(theoryPlayground(section.id, [...section.theory].reverse())!.code, before.code)
  const renamed = section.theory.map((b) => (b.code?.title === before.title ? { ...b, code: { ...b.code, title: 'renombrado.py' } } : b))
  assert.equal(theoryPlayground(section.id, renamed), null, 'a renamed example falls back loudly to the old demo, and the first test fails')
})

test('an example that imports sqlite3 or jinja2 gets the Pyodide package it needs', () => {
  const needs = new Set<string>()
  for (const [id] of Object.entries(THEORY_PLAYGROUND)) {
    const code = theoryPlayground(id, byId.get(id)!.theory)!.code
    for (const mod of ['sqlite3', 'jinja2']) if (new RegExp(`^\\s*(import|from)\\s+${mod}\\b`, 'm').test(code)) needs.add(mod)
  }
  assert.ok(needs.has('sqlite3'), 'S29 keys_constraints.py imports sqlite3')
  for (const mod of needs) assert.match(PLAYGROUND, new RegExp(`\\b${mod}: '${mod}'`), `${mod} must be loaded before the run`)
})
