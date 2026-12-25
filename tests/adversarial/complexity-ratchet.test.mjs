/**
 * The complexity ratchet's decisions (scripts/complexity_ratchet.mjs), modelled both ways.
 *
 * Correct behaviour: debt equal to the baseline passes; a rise in the TypeScript count or worst
 * score fails; a fall tightens; a missing or stale baseline is REFUSED, never re-created silently;
 * a committed baseline looser than the base branch's fails, and so does a raised ceiling.
 * Defects this catches: an inverted comparison; a language dropped from the check; --update used
 * to loosen the baseline in a PR (QRE trial review of fefb8713, findings 2, 3 and 7).
 * Fixtures are literal numbers, not measured by the code under test.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compareToBaseline, compareToBase, compareToBasePython } from '../../scripts/complexity_ratchet.mjs'

const m = (ceiling, ts, tsWorst) => ({ ceiling, over_ceiling: ts, worst: tsWorst, offenders: [] })
const BASE = m(10, 92, 78)

test('equal debt passes; a fall in count or worst score tightens', () => {
  assert.equal(compareToBaseline(m(10, 92, 78), BASE).status, 'pass')
  assert.equal(compareToBaseline(m(10, 91, 78), BASE).status, 'tightened')
  assert.equal(compareToBaseline(m(10, 92, 60), BASE).status, 'tightened')
})

test('a rise in count or worst score fails, even when the other falls', () => {
  for (const [label, now] of [['count', m(10, 93, 78)], ['worst', m(10, 92, 79)], ['count up, worst down', m(10, 93, 50)]]) {
    const r = compareToBaseline(now, BASE)
    assert.equal(r.status, 'fail', `${label}: a rise passed the ratchet`)
    assert.match(r.lines.join('\n'), /FAIL \(typescript\): complexity grew/)
  }
})

test('a missing or other-ceiling baseline is refused, not re-created', () => {
  assert.equal(compareToBaseline(BASE, null).status, 'refused')
  assert.equal(compareToBaseline(BASE, { ...BASE, ceiling: 15 }).status, 'refused')
})

test('the committed Python baseline may not gain a key or a point against the base branch', () => {
  const base = { ceiling: 10, offenders: { 'scripts/a.py::f': 20, 'scripts/a.py::g': 12 } }
  assert.equal(compareToBasePython(base, base).status, 'pass')
  assert.equal(compareToBasePython({ ceiling: 10, offenders: { 'scripts/a.py::f': 18 } }, base).status, 'pass')
  const grown = compareToBasePython({ ceiling: 10, offenders: { ...base.offenders, 'scripts/a.py::f': 21 } }, base)
  assert.equal(grown.status, 'fail', 'a hand-raised score passed')
  assert.match(grown.lines.join(), /scripts\/a\.py::f is 21 .* 20 on the base branch/)
  const added = compareToBasePython({ ceiling: 10, offenders: { ...base.offenders, 'scripts/b.py::h': 11 } }, base)
  assert.equal(added.status, 'fail', 'a new key absorbed into the baseline passed')
  assert.match(added.lines.join(), /scripts\/b\.py::h is 11 .* absent on the base branch/)
  assert.equal(compareToBasePython({ ceiling: 15, offenders: {} }, base).status, 'fail', 'a raised ceiling passed')
  assert.equal(compareToBasePython({ ceiling: 10, offenders: { x: 99 } }, { ceiling: 15, offenders: {} }).status, 'pass')
  assert.equal(compareToBasePython(base, null).status, 'pass')
})

test('the committed baseline may not be looser than the base branch, nor raise the ceiling', () => {
  assert.equal(compareToBase(BASE, BASE).status, 'pass')
  assert.equal(compareToBase(m(10, 90, 70), BASE).status, 'pass')
  assert.equal(compareToBase(m(10, 93, 78), BASE).status, 'fail', 'a PR that ran --update over new debt passed')
  assert.equal(compareToBase(m(10, 92, 79), BASE).status, 'fail')
  assert.equal(compareToBase(m(15, 32, 78), BASE).status, 'fail', 'a raised ceiling passed without the owner')
  // Lowering the ceiling re-measures the debt, so more functions are over: that is a tightening.
  const old15 = { ceiling: 15, over_ceiling: 32, worst: 78 }
  assert.equal(compareToBase(BASE, old15).status, 'pass')
  assert.equal(compareToBase(BASE, null).status, 'pass')
})
