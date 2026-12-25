/**
 * The complexity ratchet's decisions (scripts/complexity_ratchet.mjs), modelled both ways.
 *
 * Correct behaviour: debt equal to the baseline passes; a rise in either language's count or worst
 * score fails; a fall tightens; a missing or stale baseline is REFUSED, never re-created silently;
 * a committed baseline looser than the base branch's fails, and so does a raised ceiling.
 * Defects this catches: an inverted comparison; a language dropped from the check; --update used
 * to loosen the baseline in a PR (QRE trial review of fefb8713, findings 2, 3 and 7).
 * Fixtures are literal numbers, not measured by the code under test.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compareToBaseline, compareToBase } from '../../scripts/complexity_ratchet.mjs'

const m = (ceiling, ts, tsWorst, py, pyWorst) => ({
  ceiling, over_ceiling: ts, worst: tsWorst, offenders: [], python: { over_ceiling: py, worst: pyWorst, offenders: [] },
})
const BASE = m(10, 92, 78, 121, 177)

test('equal debt passes; a fall in either language tightens', () => {
  assert.equal(compareToBaseline(m(10, 92, 78, 121, 177), BASE).status, 'pass')
  assert.equal(compareToBaseline(m(10, 91, 78, 121, 177), BASE).status, 'tightened')
  assert.equal(compareToBaseline(m(10, 92, 78, 121, 150), BASE).status, 'tightened')
})

test('a rise in count or worst score fails, in each language, even when the other falls', () => {
  for (const [label, now] of [
    ['ts count', m(10, 93, 78, 121, 177)], ['ts worst', m(10, 92, 79, 121, 177)],
    ['py count', m(10, 92, 78, 122, 177)], ['py worst', m(10, 92, 78, 121, 178)],
    ['ts up, py down', m(10, 93, 78, 100, 100)],
  ]) {
    const r = compareToBaseline(now, BASE)
    assert.equal(r.status, 'fail', `${label}: a rise passed the ratchet`)
    assert.match(r.lines.join('\n'), /FAIL \((typescript|python)\): complexity grew/)
  }
})

test('a missing, other-ceiling or Python-less baseline is refused, not re-created', () => {
  assert.equal(compareToBaseline(BASE, null).status, 'refused')
  assert.equal(compareToBaseline(BASE, { ...BASE, ceiling: 15 }).status, 'refused')
  const { python, ...tsOnly } = BASE
  assert.equal(compareToBaseline(BASE, tsOnly).status, 'refused')
})

test('the committed baseline may not be looser than the base branch, nor raise the ceiling', () => {
  assert.equal(compareToBase(BASE, BASE).status, 'pass')
  assert.equal(compareToBase(m(10, 90, 70, 120, 170), BASE).status, 'pass')
  assert.equal(compareToBase(m(10, 93, 78, 121, 177), BASE).status, 'fail', 'a PR that ran --update over new debt passed')
  assert.equal(compareToBase(m(10, 92, 78, 121, 178), BASE).status, 'fail')
  assert.equal(compareToBase(m(15, 32, 78, 50, 177), BASE).status, 'fail', 'a raised ceiling passed without the owner')
  // Lowering the ceiling re-measures the debt, so more functions are over: that is a tightening.
  const old15 = { ceiling: 15, over_ceiling: 32, worst: 78 }
  assert.equal(compareToBase(BASE, old15).status, 'pass')
  assert.equal(compareToBase(BASE, null).status, 'pass')
})
