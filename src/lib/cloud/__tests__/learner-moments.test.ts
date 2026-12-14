/**
 * Three learner-facing moments (growth plan of 2026-12-14): the landing's first button, the welcome
 * step of the tour, and the line under a passed Autocheck. Kept in the client group
 * (scripts/run_billing_tests.mjs) because that runner gives each suite a floor, as setup-intro does;
 * the logic lives in src/lib/learner-moments.ts and src/components/course/InteractiveTour.tsx.
 *
 * Each test names the defect it guards and the change that turns it red.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import type { Language } from '@/lib/i18n'
import { milestoneNote, startLabel } from '@/lib/learner-moments'

const LANGS: readonly Language[] = ['es-PE', 'es-ES', 'en']
const COURSE = ['S01', 'S02', 'S03', 'S04']
// Midday UTC, so the day is the same in every time zone from UTC-11 to UTC+11 a CI runner may use.
const STARTED = '2026-12-03T12:00:00.000Z'
const NOW = Date.parse('2026-12-14T12:00:00.000Z')

test('the first button names the section it opens, in every language', () => {
  // Guards: a dictionary entry without {n} ("Empezar ahora") or a missing key, which t() turns into
  // the bare key "progress.start" on the page. Red if any of the three entries loses {n}.
  for (const lang of LANGS) {
    for (const index of [1, 7]) {
      const label = startLabel(lang, index)
      assert.match(label, new RegExp(`\\b${index}$`), `${lang}: «${label}» should end with section ${index}`)
      assert.ok(!label.includes('{') && label !== 'progress.start', `${lang}: «${label}» left a placeholder or the bare key`)
    }
  }
  assert.equal(startLabel('es-PE', 1), 'Empezar la Sección 1')
  assert.equal(startLabel('en', 1), 'Start Section 1')
})

test('the milestone line counts only sections the course has, never stale or repeated ids', () => {
  // Guards: counting completedIds.length. An id an old migration left behind ('basics-legacy') and a
  // duplicate must not count. Red if milestoneNote counts the stored array instead of course ids.
  const note = milestoneNote({ completedIds: ['S01', 'S03', 'basics-legacy', 'S03'], courseIds: COURSE, startDateIso: null, lang: 'es-PE', nowMs: NOW })
  assert.equal(note, 'Completaste 2 de las 4 secciones del curso.')
})

test('the milestone line names the day the learner started, when the device knows it', () => {
  // Guards: a date shown that the store does not hold, and a {date} placeholder left in the text.
  const es = milestoneNote({ completedIds: ['S01'], courseIds: COURSE, startDateIso: STARTED, lang: 'es-PE', nowMs: NOW })
  assert.equal(es, 'Desde que empezaste, el 3 de diciembre de 2026, completaste 1 de las 4 secciones del curso.')
  const en = milestoneNote({ completedIds: ['S01'], courseIds: COURSE, startDateIso: STARTED, lang: 'en', nowMs: NOW })
  assert.equal(en, 'Since you started on December 3, 2026, you have completed 1 of the 4 sections in the course.')
})

test('without a trustworthy start date the line drops the date instead of inventing one', () => {
  // Guards: "Invalid Date" or a day in the future (a wrong clock) shown as when they started.
  for (const startDateIso of [null, '', 'not a date', '2027-01-01T00:00:00.000Z']) {
    for (const lang of LANGS) {
      const note = milestoneNote({ completedIds: ['S02'], courseIds: COURSE, startDateIso, lang, nowMs: NOW })
      if (note === null) throw new assert.AssertionError({ message: `${lang} ${String(startDateIso)}: expected the count sentence, got null` })
      assert.ok(!/\{|Invalid|2027/.test(note), `${lang} ${String(startDateIso)}: «${note}» shows a date it cannot vouch for`)
      assert.ok(note.includes('1') && note.includes('4'), `${lang}: «${note}» should say 1 of 4`)
    }
  }
})

test('no line at all while no current section is complete', () => {
  // Guards: «Completaste 0 de las 4 secciones» under a card that just said «Sección completada».
  assert.equal(milestoneNote({ completedIds: [], courseIds: COURSE, startDateIso: STARTED, lang: 'es-PE', nowMs: NOW }), null)
  assert.equal(milestoneNote({ completedIds: ['gone'], courseIds: COURSE, startDateIso: STARTED, lang: 'en', nowMs: NOW }), null)
})

