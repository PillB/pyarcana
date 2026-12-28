/**
 * The arithmetic behind a figure, where a wrong answer is invisible.
 *
 * A figure that renders is not a figure that is right. The number-line archetype shipped with
 * `at < min(fences) || at > max(fences)`, which is correct for a pair and marks EVERY value
 * when there is one fence -- the single-fence picture is exactly the upper-fence-only habit
 * S16-T3-B-E2 is built around, so the first reuse would have drawn every value as an outlier.
 * Nothing in the render probe could see it: the figure paints, the labels fit, the contrast
 * passes, and the rings are simply wrong.
 *
 * The data gate below is the other half: points may sit outside the axis domain (they get a
 * bay past the axis break), but a fence or a band edge has no bay. The component clamps them
 * so they cannot be painted off the canvas, which makes the mistake invisible again -- so the
 * authored data has to be right, and that is what this asserts.
 */
import assert from 'node:assert/strict'
import test from 'node:test'

import { decisionInputWidth, outsideFences, splitLongToken, textWidth, wrapLines, wrapMono } from '../../src/components/course/figures/archetypes/types'
import { FIGURE_DATA } from '../../src/components/course/figures/data'

test('no fences marks nothing', () => {
  assert.equal(outsideFences(5, undefined), false)
  assert.equal(outsideFences(5, []), false)
})

test('a pair of fences marks what lies beyond either of them', () => {
  const fences = [{ at: 6.5 }, { at: 16.5 }]
  assert.equal(outsideFences(-1, fences), true)
  assert.equal(outsideFences(5000, fences), true)
  assert.equal(outsideFences(10, fences), false)
  assert.equal(outsideFences(6.5, fences), false, 'a value on the fence is not beyond it')
  assert.equal(outsideFences(16.5, fences), false)
})

test('a lone fence marks only its own side', () => {
  const upper = [{ at: 16.5, side: 'upper' as const }]
  assert.equal(outsideFences(5000, upper), true)
  assert.equal(outsideFences(-1, upper), false, 'the low value is not beyond an upper fence')
  assert.equal(outsideFences(10, upper), false)

  const lower = [{ at: 6.5, side: 'lower' as const }]
  assert.equal(outsideFences(-1, lower), true)
  assert.equal(outsideFences(5000, lower), false)
})

test('a lone fence with no side marks nothing rather than everything', () => {
  const fences = [{ at: 16.5 }]
  for (const v of [-1, 10, 11, 12, 13, 5000]) {
    assert.equal(outsideFences(v, fences), false, `${v} must not be marked by a sideless fence`)
  }
})

test('every number-line fence and band edge lies inside its own axis', () => {
  const offAxis: string[] = []
  for (const [id, data] of Object.entries(FIGURE_DATA)) {
    if (data.kind !== 'numberline') continue
    const inAxis = (v: number) => v >= data.from && v <= data.to
    for (const f of data.fences ?? []) {
      if (!inAxis(f.at)) offAxis.push(`${id}: fence ${f.at} outside [${data.from}, ${data.to}]`)
    }
    if (data.band && (!inAxis(data.band.from) || !inAxis(data.band.to))) {
      offAxis.push(`${id}: band ${data.band.from}-${data.band.to} outside [${data.from}, ${data.to}]`)
    }
  }
  assert.deepEqual(offAxis, [], 'widen the axis domain: only points get the off-scale bay')
})

test('a number line with one fence declares its side', () => {
  const missing: string[] = []
  for (const [id, data] of Object.entries(FIGURE_DATA)) {
    if (data.kind !== 'numberline') continue
    const fences = data.fences ?? []
    if (fences.length === 1 && !fences[0].side) missing.push(id)
  }
  assert.deepEqual(missing, [], 'one fence needs side: "lower" | "upper" or nothing is marked')
})

// ── Text that must fit its box ───────────────────────────────────────────────
//
// 2026-12-28, the first on-screen look at the S34-S52 figures: 'COLLECT_MORE_SHADOW_EVIDENCE'
// (S47) ran off the canvas because a word without spaces could not wrap and capitals were
// costed at the lowercase rate; 'propuesta de agente' (S49) and 'atributo del registro' (S51)
// overflowed the decision's input box, which never wrapped. Rendered widths measured in the
// browser at 14px: 6.6-7.5px a lowercase character, 8.9px a capital.


test('capitals cost more than lowercase, so an identifier wraps before it is clipped', () => {
  assert.ok(textWidth('RUN_AGENT_BASELINE') >= 18 * 8.9, 'an identifier at the measured capital width')
  assert.ok(textWidth('falta medir a uno') <= 17 * 7.5, 'lowercase stays near the measured width')
})

test('a word longer than its line is split after an underscore', () => {
  assert.deepEqual(splitLongToken('COLLECT_MORE_SHADOW_EVIDENCE', 200), ['COLLECT_MORE_SHADOW_', 'EVIDENCE'])
  assert.deepEqual(splitLongToken('PASS', 200), ['PASS'])
  assert.deepEqual(splitLongToken('supercalifragilistico', 60), ['supercalifragilistico'], 'no break point, left whole')
  // The old rule: words were joined by length alone, so the identifier stayed on one 28-character line.
  assert.equal(wrapLines('COLLECT_MORE_SHADOW_EVIDENCE', 200).length, 2)
})

/** Lines wider than their column. A single word with no break point is reported too. */
function overflowing(lines: string[], width: number, mono: boolean): string[] {
  return lines.filter((l) => textWidth(l, mono ? 8.4 : 7.2, mono) > width)
}

test('every decision label fits the column it is drawn in', () => {
  // Layout from DecisionFigure: input box decisionInputWidth (text inside 10px less), test
  // column 196 - 20, result column from the test column's right edge to the canvas edge.
  const bad: string[] = []
  for (const [id, data] of Object.entries(FIGURE_DATA)) {
    if (data.kind !== 'decision') continue
    const inputW = decisionInputWidth(data.input)
    const resultW = 560 - (24 + inputW + 18 + 196 + 16) - 16
    for (const l of overflowing(wrapMono(data.input, inputW - 10), inputW - 10, true)) bad.push(`${id} input: "${l}"`)
    for (const b of data.branches) {
      for (const l of overflowing(wrapMono(b.test, 176), 176, true)) bad.push(`${id} test: "${l}"`)
      for (const l of overflowing(wrapLines(b.result, resultW), resultW, false)) bad.push(`${id} result: "${l}"`)
    }
  }
  assert.deepEqual(bad, [], 'labels wider than their column after wrapping')
})

test('the input box grows for a word that cannot wrap', () => {
  assert.equal(decisionInputWidth('llamada'), 90)
  assert.ok(decisionInputWidth('construcción') >= 12 * 8.4 + 10, 'construcción must fit inside the box')
  assert.equal(wrapMono('canary 5 %', decisionInputWidth('canary 5 %') - 10).length, 1, 'a short input is not split')
  assert.equal(wrapMono('propuesta de agente', decisionInputWidth('propuesta de agente') - 10).length, 2)
})
