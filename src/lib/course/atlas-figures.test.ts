/**
 * Atlas V5 figures in the lessons (owner's choice, 11 Dec 2026). Each test names the wrong
 * behaviour it exists to catch.
 *
 * Run: node --import tsx --test src/lib/course/atlas-figures.test.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'

import { COURSE_SECTIONS } from '@/lib/course'
import { anchorHolds, withAtlasFigures } from '@/lib/course/atlas-figures'
import { ATLAS_PLACEMENTS } from '@/components/course/figures/atlas/placements'
import { ATLAS_LOADERS } from '@/components/course/figures/atlas/loaders'
import type { AtlasDrawing } from '@/components/course/figures/atlas/types'

const OPTIONS = 'audit/beginner-comprehension/visual-atlas-v5/options/'
const section = (id: string) => COURSE_SECTIONS.find((s) => s.id === id)!

async function drawings(): Promise<Map<string, AtlasDrawing>> {
  const all = new Map<string, AtlasDrawing>()
  for (const [, load] of Object.entries(ATLAS_LOADERS)) {
    for (const [id, d] of Object.entries((await load()).default)) all.set(id, d)
  }
  return all
}

function renderings(d: AtlasDrawing): string[] {
  if (d.kind === 'steps') return d.steps.map((s) => s.svg)
  if (d.kind === 'parts') return [d.base + d.parts.join('')]
  return [d.svg]
}

test('every atlas option the owner chose is placed: 143 figures, one per atlas file', () => {
  const files = readdirSync(OPTIONS).filter((f) => f.endsWith('.json'))
  // Wrong: a recommended figure silently missing from the lessons.
  assert.equal(ATLAS_PLACEMENTS.length, files.length)
  assert.equal(new Set(ATLAS_PLACEMENTS.map((p) => p.id)).size, files.length, 'two placements share an id')
})

test('each figure still sits next to the paragraph it was drawn for', () => {
  for (const p of ATLAS_PLACEMENTS) {
    // Wrong: the lesson text moved or changed, and the picture now explains the wrong paragraph.
    assert.ok(anchorHolds(p, section(p.sectionId).theory), `${p.id}: block ${p.block} ¶${p.after} no longer starts «${p.quote}»`)
  }
})

test('an existing figure is redrawn where it already was; a new one is added exactly once, after its paragraph', () => {
  for (const s of COURSE_SECTIONS) {
    const mine = ATLAS_PLACEMENTS.filter((p) => p.sectionId === s.id)
    const theory = withAtlasFigures(s.id, s.theory)
    if (!mine.some((p) => p.kind === 'new')) assert.equal(theory, s.theory, `${s.id}: theory copied with nothing to add`)
    for (const p of mine) {
      const block = theory[p.block]
      const anchored = (block.figures ?? []).filter((f) => f.id === p.id)
      if (p.kind === 'existing') {
        // Wrong: the atlas id does not name a figure the lesson has (it would never render).
        assert.ok(block.figure?.id === p.id || anchored.length === 1, `${p.id}: not on block ${p.block}`)
        continue
      }
      assert.equal(anchored.length, 1, `${p.id}: added ${anchored.length} times`)
      assert.equal(anchored[0].after, p.after, `${p.id}: placed after the wrong paragraph`)
      assert.equal(anchored[0].caption, p.caption)
    }
    // Idempotent: anchoring twice adds nothing more.
    assert.deepEqual(withAtlasFigures(s.id, theory), theory)
    assert.equal(theory.length, s.theory.length, `${s.id}: blocks added or lost`)
  }
})

test('the lesson content itself is not changed (figures are added on a copy)', () => {
  const s1 = section('setup')
  const before = JSON.stringify(s1.theory)
  withAtlasFigures('setup', s1.theory)
  assert.equal(JSON.stringify(s1.theory), before)
})

test('every placement has its drawing, with the number of steps or parts it announces', async () => {
  const all = await drawings()
  for (const p of ATLAS_PLACEMENTS) {
    const d = all.get(p.id)
    assert.ok(d, `${p.id}: no drawing in svg-${p.section}.ts`)
    const count = d.kind === 'steps' ? d.steps.length : d.kind === 'parts' ? d.parts.length : 1
    assert.equal(count, p.count, `${p.id}: placement says ${p.count}, drawing has ${count}`)
    if (d.kind === 'parts') assert.ok(count >= 2 && count <= 4, `${p.id}: ${count} parts`)
    if (d.kind === 'steps') for (const s of d.steps) assert.ok(s.text.trim(), `${p.id}: a step without text`)
    for (const w of [p.title, p.caption, p.alt]) assert.ok(w.trim(), `${p.id}: empty title, caption or alt`)
  }
})

test('splitting a drawing into parts loses and repeats nothing', async () => {
  const all = await drawings()
  const texts = (svg: string) => (svg.match(/<text\b[\s\S]*?<\/text>/g) ?? []).map((t) => t.replace(/\s(id|clip-path)="[^"]*"/g, '')).sort()
  for (const p of ATLAS_PLACEMENTS) {
    const d = all.get(p.id)!
    if (d.kind !== 'parts') continue
    const option = JSON.parse(readFileSync(`${OPTIONS}${p.id}.json`, 'utf8'))
    const chosen = option.options.find((o: { key: string }) => o.key === option.recommended)
    const shapes = (svg: string) => (svg.match(/<(rect|path|line|circle|ellipse|text|polygon|polyline)\b/g) ?? []).length
    // Wrong: a label dropped from every part (never shown) or copied into two.
    assert.deepEqual(texts(d.base + d.parts.join('')), texts(chosen.svg), `${p.id}: labels differ from the chosen drawing`)
    assert.equal(shapes(d.base + d.parts.join('')), shapes(chosen.svg), `${p.id}: shapes differ from the chosen drawing`)
    for (const part of d.parts) assert.ok(/<text\b/.test(part), `${p.id}: a part with no words in it`)
  }
})

test('the injected SVG holds no script, handler, embedded or external reference', async () => {
  const all = await drawings()
  const bad = [/<\s*script/i, /<\s*foreignObject/i, /<\s*(image|iframe|object|embed|use)\b/i, /\son[a-z]+\s*=/i, /href\s*=\s*"(?!#)/i, /url\(\s*(?!#)/i, /javascript:/i]
  for (const [id, d] of all) {
    for (const svg of renderings(d)) for (const rx of bad) assert.doesNotMatch(svg, rx, `${id}: ${rx}`)
  }
})

test('ids are unique across the figures of a section, and every url(#…) resolves in its own drawing', async () => {
  const all = await drawings()
  const seen = new Map<string, string>()
  for (const p of ATLAS_PLACEMENTS) {
    const d = all.get(p.id)!
    for (const [k, svg] of renderings(d).entries()) {
      const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
      assert.equal(new Set(ids).size, ids.length, `${p.id}: an id repeats inside one drawing`)
      for (const ref of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref[1]), `${p.id}: url(#${ref[1]}) points nowhere (arrowhead vanishes)`)
      for (const id of ids) {
        const owner = seen.get(id)
        // Wrong: two figures on one page share a marker id; the second figure's arrows use the first's.
        assert.ok(!owner || owner === `${p.id}`, `${id} used by ${owner} and ${p.id}#${k}`)
        seen.set(id, p.id)
      }
    }
  }
})

test('things you do on a computer are framed as a screen, everything else as a sheet', () => {
  const SCREEN = new Set(['interface-schematic', 'trace', 'predict-reveal', 'stepper'])
  for (const p of ATLAS_PLACEMENTS) assert.equal(p.frame, SCREEN.has(p.format) ? 'screen' : 'file', p.id)
})

test('the generated figure data matches the atlas (no hand edits, no stale build)', () => {
  // Wrong: an atlas option edited without re-running the generator, or a generated file edited by hand.
  execFileSync('python3', ['scripts/build_atlas_figures.py', '--check'], { stdio: 'pipe' })
})
