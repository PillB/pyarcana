/**
 * The Autocheck result card says what is true at the learner's score.
 *
 * Until 20 Dec 2026 the heading was «Casi, vuelve a intentarlo» for every score under 70%
 * (the daily live test got it at 2 of 8, 25%), and «¡Buenazo! Sección completada» on a pass
 * while the same card offered «Marcar como completada», so the heading and the button
 * contradicted each other. Owner-approved replacements: proposal 14, 19 Dec 2026.
 *
 * Both behaviours are modeled. The checks below pass on autocheckHeading and fail on the old
 * heading function, kept here as `OLD`; the last test proves they still can.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { AUTOCHECK_BELOW_PASS_HINT, autocheckHeading } from '../../src/lib/course/autocheck-result.ts'
import { gradeSelfCheck, revealsKey, SELF_CHECK_PASS_PCT } from '../../src/lib/self-check.ts'

const OLD = (passed: boolean) => (passed ? '¡Buenazo! Sección completada' : 'Casi, vuelve a intentarlo')

/** Problems with a heading function, judged at each possible score of an 8-question Autocheck. */
function problems(heading: (passed: boolean) => string): string[] {
  const out: string[] = []
  const questions = Array.from({ length: 8 }, () => ({ question: 'q', options: ['a', 'b', 'c', 'd'], correctIndex: 0, explanation: 'e' }))
  for (let right = 0; right <= 8; right++) {
    const answers = Object.fromEntries(questions.map((_, i) => [i, i < right ? 0 : 1]))
    const { pct } = gradeSelfCheck(questions as never, answers)
    const text = heading(revealsKey(pct))
    if (/\bcasi\b/i.test(text) && pct < SELF_CHECK_PASS_PCT - 15) out.push(`${pct}%: «${text}» calls a far score close`)
    // The card shows «Marcar como completada» after a pass, so its heading must not say completed.
    if (revealsKey(pct) && /complet/i.test(text)) out.push(`${pct}%: «${text}» beside the «Marcar como completada» button`)
    if (!revealsKey(pct) && !text.includes(`${SELF_CHECK_PASS_PCT}%`)) out.push(`${pct}%: «${text}» does not name the threshold`)
  }
  return out
}

test('the heading is true at every score from 0 to 8 of 8', () => {
  assert.deepEqual(problems(autocheckHeading), [])
})

test('the old headings are caught, so the check can still fail', () => {
  const found = problems(OLD)
  assert.ok(found.some((p) => p.startsWith('0%') && p.includes('close')), found.join('\n'))
  assert.ok(found.some((p) => p.includes('Marcar como completada')), found.join('\n'))
})

test('the hint names the tab and the threshold, and the card uses both strings', () => {
  assert.match(AUTOCHECK_BELOW_PASS_HINT, new RegExp(`${SELF_CHECK_PASS_PCT}%.*la pestaña I Do`))
  const view = readFileSync(new URL('../../src/components/course/SectionView.tsx', import.meta.url), 'utf8')
  assert.match(view, /\{autocheckHeading\(reveal\)\}/, 'the card no longer takes its heading from autocheckHeading')
  assert.match(view, /\{AUTOCHECK_BELOW_PASS_HINT\}/, 'the card no longer takes its hint from AUTOCHECK_BELOW_PASS_HINT')
  assert.doesNotMatch(view, /Casi, vuelve a intentarlo|Sección completada'/, 'an old heading is back in the card')
})
