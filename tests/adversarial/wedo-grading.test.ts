/**
 * Contract: every We Do step that can run in the browser gets an editor, and it is graded against
 * the solution's output wherever that output reproduces in the browser.
 *
 * Defect modelled: the We Do tab had no autograder at all (UX report 25 Dec); a learner could only
 * read the solution. The counts below were measured in Pyodide on 2026-12-25 (1,202 of 1,227
 * solutions reproduce; see wedo-grading.ts). Drift: a new step that imports a package Pyodide lacks
 * is classified by its import, with no edit here; a step listed as machine-dependent that disappears
 * fails the last test, so the list cannot rot.
 */
import assert from 'node:assert/strict'
import test from 'node:test'

import { COURSE_SECTIONS } from '../../src/lib/course'
import { MACHINE_DEPENDENT, weDoGrading } from '../../src/lib/course/wedo-grading'

const step = (code: string, output?: string, id?: string, language = 'python') => ({
  id, starterCode: { code: '', language }, solutionCode: { code, output },
})

test('a runnable step with a pinned output is graded against it', () => {
  assert.deepEqual(weDoGrading(step('print(1)', '1')), { mode: 'graded', expectedOutput: '1' })
})

test('a step whose solution needs a package Pyodide lacks gets no editor', () => {
  assert.deepEqual(weDoGrading(step('from openpyxl import Workbook\nprint(1)', '1')), { mode: 'unavailable', module: 'openpyxl' })
  assert.deepEqual(weDoGrading(step('import docx\n', '1')), { mode: 'unavailable', module: 'docx' })
  // a name that merely starts like one does not count
  assert.equal(weDoGrading(step('import docxtpl_like_name\nprint(1)', '1'))?.mode, 'graded')
})

test('a machine-dependent step runs but is not graded, and says why', () => {
  const g = weDoGrading(step('import sys\nprint(sys.version)', '3.12.3', 'S01-T1-A-E2'))
  assert.equal(g?.mode, 'ungraded')
  assert.match((g as { reason: string }).reason, /versión de Python/)
})

test('non-Python steps are left alone', () => {
  assert.equal(weDoGrading(step('ls', 'x', undefined, 'bash')), null)
})

const all = COURSE_SECTIONS.flatMap((s) => s.weDo?.steps ?? [])

test('across the course: 1,202 graded, 5 machine-dependent, 20 need a package the browser lacks', () => {
  const by = { graded: 0, ungraded: 0, unavailable: 0, none: 0 }
  for (const st of all) by[weDoGrading(st)?.mode ?? 'none']++
  assert.deepEqual(by, { graded: 1202, ungraded: 5, unavailable: 20, none: 21 })
})

test('every machine-dependent id names a live We Do step', () => {
  const ids = new Set(all.map((s) => s.id))
  assert.deepEqual(Object.keys(MACHINE_DEPENDENT).filter((id) => !ids.has(id)), [])
})
