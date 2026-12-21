/**
 * Glossary term markers must never reach the learner as text.
 *
 * annotateGlossaryTermsPlain wraps the first use of each term in ⟦TERM:id⟧…⟦/TERM⟧, and
 * InlineAnnotated turns each pair into a hint button. It marked the longest alias first but did
 * not protect the spans it had already marked, so a shorter alias of a later term matched inside
 * one: `commits` inside the marked «Conventional Commits». The nested pair broke the lazy split in
 * InlineAnnotated, and S01's We Do showed «Título al estilo Conventional ⟦TERM:commit⟧Commits⟦/TERM⟧»
 * on pyarcana.dev and on the GitHub Pages build of main (daily live test, 15 Dec 2026).
 *
 * Both behaviours are modeled. The correct one: the S01 sentence renders one hint button for
 * «Conventional Commits» and no bracket, and a sweep renders every prose string of every
 * section with that section's glossary and finds no bracket. The defect: the same sentence
 * rendered by the unprotected annotator, reproduced below, does leak, so if this check stopped
 * being able to see a leak, the third test would say so.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { RichText } from '../../src/components/course/RichText.tsx'
import { COURSE_SECTIONS } from '../../src/lib/course/index.ts'

const S01_SENTENCE = 'Título al estilo Conventional Commits; cuerpo orientado al revisor, no a ti.'
const MARKER = /[⟦⟧]/

function render(content: string, sectionId: string): string {
  return renderToStaticMarkup(createElement(RichText, { content, sectionId }))
}

function proseStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    if (value.length > 12 && /\s/.test(value)) out.push(value)
  } else if (Array.isArray(value)) {
    for (const v of value) proseStrings(v, out)
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) if (!['code', 'output', 'solution', 'starterCode', 'id'].includes(k)) proseStrings(v, out)
  }
  return out
}

test('the S01 sentence renders «Conventional Commits» as one hint and no bracket', () => {
  const html = render(S01_SENTENCE, 'setup')
  assert.doesNotMatch(html, MARKER, `a marker reached the page:\n${html}`)
  assert.match(html, /Conventional Commits/, 'the term text itself went missing')
})

test('no prose string in any section leaks a glossary marker', () => {
  const leaks: string[] = []
  let checked = 0
  for (const section of COURSE_SECTIONS) {
    for (const text of proseStrings(section)) {
      checked++
      const html = render(text, section.id)
      if (MARKER.test(html)) leaks.push(`${section.id}: ${html.replace(/<[^>]+>/g, '').slice(0, 140)}`)
    }
  }
  assert.ok(checked > 5000, `only ${checked} strings were rendered; the sweep lost its input`)
  assert.deepEqual(leaks.slice(0, 20), [], `${leaks.length} strings leak a marker`)
})

test('the defect model still leaks: nesting a shorter alias inside a marked span', () => {
  // What the unprotected annotator produced for the S01 sentence.
  const nested = 'Título al estilo ⟦TERM:conventional-commits⟧Conventional ⟦TERM:commit⟧Commits⟦/TERM⟧⟦/TERM⟧; cuerpo.'
  const split = nested.split(/(⟦TERM:[^⟧]+⟧[\s\S]*?⟦\/TERM⟧)/g) // InlineAnnotated's split
  assert.ok(split.some((part) => !part.startsWith('⟦TERM:') && MARKER.test(part)), 'the nested form no longer leaks, so this test cannot see the defect')
})
