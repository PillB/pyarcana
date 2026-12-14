/**
 * An atlas figure's long description is read once, and the drawing is named by its title.
 *
 * The drawing used to carry the long description as its aria-label while the figure
 * printed the same text again in an sr-only paragraph, so a screen reader read it twice
 * (found in the 2026-12-11 wording pass). The drawing now takes the title as its name and
 * points at the paragraph with aria-describedby, as Figure.tsx does for the other figures.
 *
 * Each assertion fails on the old markup: there the alt sat in the drawing's aria-label,
 * no aria-describedby existed and the paragraph had no id.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { AtlasFigure, Drawing } from '../../src/components/course/figures/atlas/AtlasFigure.tsx'
import { ATLAS_LOADERS } from '../../src/components/course/figures/atlas/loaders.ts'
import { ATLAS_PLACEMENTS } from '../../src/components/course/figures/atlas/placements.ts'
import type { AtlasDrawing } from '../../src/components/course/figures/atlas/types.ts'

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

async function drawings(): Promise<Map<string, AtlasDrawing>> {
  const all = new Map<string, AtlasDrawing>()
  for (const load of Object.values(ATLAS_LOADERS)) {
    for (const [id, d] of Object.entries((await load()).default)) all.set(id, d)
  }
  return all
}

test('every kind of drawing is named by its title and described by reference', async () => {
  const all = await drawings()
  for (const kind of ['whole', 'parts', 'steps'] as const) {
    const p = ATLAS_PLACEMENTS.find((x) => all.get(x.id)?.kind === kind)
    assert.ok(p, `no atlas figure of kind ${kind}: the test would check nothing for it`)
    const label = { name: p.title, desc: 'fig-desc' }
    const html = renderToStaticMarkup(createElement(Drawing, { drawing: all.get(p.id)!, p, label, lang: 'es' }))
    assert.ok(html.includes(`aria-label="${escape(p.title)}"`), `${p.id} (${kind}): drawing not named by its title`)
    assert.ok(html.includes('aria-describedby="fig-desc"'), `${p.id} (${kind}): drawing does not point at its description`)
    assert.ok(!html.includes(escape(p.alt)), `${p.id} (${kind}): long description inside the drawing, read twice`)
  }
})

test('the figure prints its long description once, in the paragraph the drawing points at', () => {
  const p = ATLAS_PLACEMENTS[0]
  const html = renderToStaticMarkup(createElement(AtlasFigure, { placement: p }))
  const alt = escape(p.alt)
  assert.equal(html.split(alt).length - 1, 1, `${p.id}: long description printed ${html.split(alt).length - 1} times`)
  const m = html.match(/<p id="([^"]+-desc)" class="sr-only" data-testid="atlas-description">/)
  assert.ok(m, `${p.id}: description paragraph has no id for aria-describedby`)
  assert.ok(html.indexOf(m[0]) < html.indexOf(alt), `${p.id}: long description is not inside that paragraph`)
})
