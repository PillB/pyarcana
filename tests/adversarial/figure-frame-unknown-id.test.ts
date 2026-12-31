/**
 * The unknown-figure-id branch must keep teaching, exactly as documented.
 *
 * FigureFrame's comment promised "the caption still teaches" while the code
 * returned null — dropping the caption and the sr-only description with it, so
 * a mis-registered id blanked the figure in production and only a dev warning
 * said why (caught by the integration review, 2026-12-04).
 *
 * Both behaviors are modeled, as the repo requires of every test: the correct
 * one is the live frame's rendered output; the defect is what `return null`
 * rendered — the empty string. The same assertions pass on the first and go
 * red on the second, so reverting FigureFrame to the null branch turns this
 * file red rather than silently agreeing with it.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement, Fragment } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { FigureFrame } from '../../src/components/course/Figure.tsx'

const CAPTION = 'El caption enseña aunque el dibujo no exista aún.'
const ALT = 'Descripción larga para lector de pantalla que sobrevive al fallo.'
const UNKNOWN = { id: 'ZZ-does-not-exist', caption: CAPTION, alt: ALT }

/** What the fixed frame emits for an unknown id. */
const fixed = renderToStaticMarkup(createElement(FigureFrame, { figure: UNKNOWN }))
/** What `return null` emitted: a hole where the figure was. */
const defective = renderToStaticMarkup(createElement(Fragment))

test('an unknown figure id keeps the caption, the sr-only copy and its identity', () => {
  assert.ok(fixed.includes(CAPTION), 'caption dropped: the frame blanked the lesson')
  assert.ok(fixed.includes(ALT), 'sr-only description dropped with the drawing')
  assert.ok(fixed.includes('data-figure-id="ZZ-does-not-exist"'), 'frame stays identifiable for diagnostics')
})

test('the defect it replaces renders none of that', () => {
  assert.equal(defective, '', 'model of `return null` — the pre-fix branch rendered nothing')
  assert.ok(!defective.includes(CAPTION))
  assert.ok(!defective.includes(ALT))
})

// S01-cwd-path was the example here until the owner chose the atlas V5 redraw of it
// (11 Dec 2026); a redrawn id is now drawn by AtlasFigure (next test). S17-wide-long is a
// registered drawing the atlas does not cover, so it still exercises the same path.
test('registered figure ids keep drawing inside the same shell', () => {
  const html = renderToStaticMarkup(
    createElement(FigureFrame, { figure: { id: 'S17-wide-long', caption: CAPTION, alt: ALT } }),
  )
  assert.ok(html.includes('data-figure-id="S17-wide-long"'))
  assert.ok(html.includes('<svg'), 'registered figures still draw')
  assert.ok(html.includes(CAPTION))
})

test('a figure the atlas redrew renders the atlas version, with the words written for that drawing', () => {
  const html = renderToStaticMarkup(
    createElement(FigureFrame, { figure: { id: 'S01-cwd-path', caption: CAPTION, alt: ALT } }),
  )
  assert.ok(html.includes('data-figure-id="S01-cwd-path"'), 'frame stays identifiable')
  assert.ok(html.includes('data-atlas="existing"'), 'the old drawing is still used')
  // The old caption described the old drawing; showing it under the new one would mislead.
  assert.ok(!html.includes(CAPTION), 'the old caption is shown under the new drawing')
  assert.match(html, /data-frame="(screen|file)"/, 'the drawing is not framed')
  assert.match(html, /<figcaption[^>]*>[^<]{20,}<\/figcaption>/, 'no caption under the atlas drawing')
  // The drawing names itself by its title and points here with aria-describedby, so the
  // description sits once, in a paragraph with an id (tests/adversarial/atlas-figure-a11y.test.ts).
  assert.match(html, /<p id="[^"]+-desc" class="sr-only"[^>]*>[^<]{20,}</, 'no screen-reader description')
})
