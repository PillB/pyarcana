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
import { readFileSync } from 'node:fs'
import { t, type Language } from '@/lib/i18n'
import { autocheckCardLang, milestoneNote, startLabel } from '@/lib/learner-moments'
import { autocheckHeading } from '@/lib/course/autocheck-result'
import { STEPS } from '@/components/course/InteractiveTour'

const LANGS: readonly Language[] = ['es-PE', 'es-ES', 'en']
const COURSE = ['S01', 'S02', 'S03', 'S04']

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
  assert.equal(startLabel('es-PE', 1), 'Empezar la Sección 1', 'es-PE: the landing button no longer reads «Empezar la Sección 1»; check progress.start in src/lib/i18n.ts')
  assert.equal(startLabel('en', 1), 'Start Section 1', 'en: the landing button no longer reads «Start Section 1»; check progress.start in src/lib/i18n.ts')
})

test('the milestone line counts only sections the course has, never stale or repeated ids', () => {
  // Guards: counting completedIds.length. An id an old migration left behind ('basics-legacy') and a
  // duplicate must not count. Red if milestoneNote counts the stored array instead of course ids.
  const note = milestoneNote({ completedIds: ['S01', 'S03', 'basics-legacy', 'S03'], courseIds: COURSE, lang: 'es-PE' })
  assert.equal(note, 'Completaste 2 de las 4 secciones del curso.', 'es-PE: milestoneNote counted stale or repeated ids (expected 2 of 4: S01 and S03 once each)')
  assert.equal(milestoneNote({ completedIds: ['S02'], courseIds: COURSE, lang: 'es-ES' }), 'Has completado 1 de las 4 secciones del curso.', 'es-ES: milestone.count lost the es-ES wording «Has completado» or the count is wrong')
})

test('the milestone line names no start date, because the store does not record one', () => {
  // Guards the review finding on PR #236: «Desde que empezaste, el 3 de diciembre…» named the day the
  // landing button was first pressed (progress-store setStartDate, called only from Dashboard.tsx),
  // not the day the learner first opened a section. Red if a dictionary gets a dated milestone key
  // back, if milestone.count takes a {date}, or if the note component reads startDate again.
  for (const lang of LANGS) {
    const count = t('milestone.count', lang)
    assert.ok(count !== 'milestone.count', `${lang}: milestone.count is missing, so the page would show the bare key`)
    assert.ok(!/\{date\}|empez|started/i.test(count), `${lang}: milestone.count «${count}» names a start it cannot vouch for`)
    assert.equal(t('milestone.since', lang), 'milestone.since', `${lang}: a dated milestone line is back in the dictionary («${t('milestone.since', lang)}»)`)
  }
  const component = readFileSync('src/components/course/SectionMilestoneNote.tsx', 'utf8')
  assert.ok(!/startDate/.test(component), 'SectionMilestoneNote.tsx reads startDate again: that field is when «Empezar» was pressed, not when the learner started')
})

test('no line at all while no current section is complete', () => {
  // Guards: «Completaste 0 de las 4 secciones» under a card that just said «Sección completada».
  assert.equal(milestoneNote({ completedIds: [], courseIds: COURSE, lang: 'es-PE' }), null, 'es-PE: with nothing complete the note should be absent, not «Completaste 0 de…»')
  assert.equal(milestoneNote({ completedIds: ['gone'], courseIds: COURSE, lang: 'en' }), null, 'en: an id the course no longer has counted as a completed section')
})

test('the milestone line speaks the language of the Autocheck card it sits in', () => {
  // Guards the review finding on PR #236: with the UI in English the card read «¡Buenazo! Sección
  // completada» (now «¡Buenazo! Aprobaste el Autocheck»), «3 de 5 correctas» and then an English line. Red if autocheckCardLang returns the UI
  // language as is. If the card's own lines are ever translated, the second assertion goes red and
  // this test should change so the note follows the UI language like the rest of the card.
  assert.equal(autocheckCardLang('en'), 'es-PE', 'with the UI in English the note would be English inside a Spanish card')
  assert.equal(autocheckCardLang('es-ES'), 'es-ES', 'es-ES learners would get Peruvian «Completaste» instead of «Has completado»')
  assert.equal(autocheckCardLang('es-PE'), 'es-PE', 'es-PE learners would get another dialect inside the Autocheck card')
  assert.equal(milestoneNote({ completedIds: ['S01'], courseIds: COURSE, lang: autocheckCardLang('en') }), 'Completaste 1 de las 4 secciones del curso.', 'en UI: the note inside the Spanish Autocheck card is not the es-PE line')
  // The heading moved to autocheckHeading (course/autocheck-result.ts) on 20 Dec 2026, still Spanish.
  assert.equal(autocheckHeading(true), '¡Buenazo! Aprobaste el Autocheck', 'the passed heading is no longer this Spanish line: the Autocheck card may be localised now, so the milestone note should follow the UI language (drop autocheckCardLang)')
  const view = readFileSync('src/components/course/SectionView.tsx', 'utf8')
  for (const line of ['de {total} correctas', 'Reintentar']) {
    assert.ok(view.includes(line), `SectionView.tsx no longer writes «${line}» in Spanish: the Autocheck card may be localised now, so the milestone note should follow the UI language (drop autocheckCardLang)`)
  }
})

test('the tour welcome says what the tour does and names the Skip button by its real label', () => {
  // Guards drift between the welcome text and the tour: renaming 'tour.skip' (the text would name a
  // button that is not there), or a tour that no longer opens Section 1 or no longer ends on the home
  // page. Red if tour.skip changes in one dictionary only, or if the last navigate stops being 'home'.
  for (const lang of LANGS) {
    const body = t('tour.welcome.body', lang)
    const skip = t('tour.skip', lang)
    assert.ok(body.includes(skip), `${lang}: the welcome text should name the button «${skip}»; it says «${body}»`)
    assert.ok(/(Secci[oó]n|Section) 1\b/.test(body), `${lang}: the welcome text should name Section 1; it says «${body}»`)
  }
  assert.equal(STEPS[0].titleKey, 'tour.welcome.title', 'the welcome step is no longer the first step')
  assert.ok(STEPS.some((s) => s.navigate === 'section' && s.sectionId === 'S01'), 'the tour no longer opens Section 1, as its welcome text says')
  const navigations = STEPS.filter((s) => s.navigate)
  assert.equal(navigations.at(-1)?.navigate, 'home', 'the tour no longer ends on the home page, as its welcome text says')
})
