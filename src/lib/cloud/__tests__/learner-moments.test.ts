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
import { startLabel } from '@/lib/learner-moments'

const LANGS: readonly Language[] = ['es-PE', 'es-ES', 'en']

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
