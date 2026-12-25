/**
 * A stored progress blob that lacks a field must not erase that field's default.
 *
 * Found by tampering with localStorage in the round-2 UX review: a v0 blob without
 * `completedSubSteps` (or `completedSections`) made every page throw `undefined.setup` and showed
 * «Algo salió mal». Reloading read the same blob again, so the learner was locked out until they
 * cleared site data by hand. The cause was `migrateSectionIds` writing `undefined` for every
 * field it did not find; the store merges persisted state over its defaults, and an explicit
 * `undefined` wins that merge.
 *
 * This models the store's own read path: sanitize, migrate from the stored version, then a
 * shallow merge over EMPTY_PROGRESS (zustand persist's default merge).
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { EMPTY_PROGRESS, migrateProgressState, sanitizePersisted } from '@/lib/progress-sanitize'
import { SECTION_ID_RENAMES, SECTION_ID_SCHEMA_VERSION, migrateSectionIds } from '@/lib/section-id-migrations'

function rehydrate(stored: unknown, version: number) {
  const migrated = migrateProgressState(sanitizePersisted(stored), version, SECTION_ID_SCHEMA_VERSION).state
  return { ...EMPTY_PROGRESS, ...migrated }
}

const SHAPES: Record<keyof typeof EMPTY_PROGRESS, (v: unknown) => boolean> = {
  completedSections: Array.isArray,
  completedSubSteps: (v) => typeof v === 'object' && v !== null && !Array.isArray(v),
  quizScores: (v) => typeof v === 'object' && v !== null && !Array.isArray(v),
  lastVisited: (v) => v === null || typeof v === 'string',
  bookmarks: Array.isArray,
  startDate: (v) => v === null || typeof v === 'string',
  isHydratedFromServer: (v) => typeof v === 'boolean',
}

function badFields(state: Record<string, unknown>): string[] {
  return Object.entries(SHAPES).filter(([k, ok]) => !ok(state[k])).map(([k]) => `${k}=${JSON.stringify(state[k])}`)
}

const BLOBS: Array<[string, unknown]> = [
  ['empty object', {}],
  ['only completedSections', { completedSections: ['basics'] }],
  ['only quizScores', { quizScores: { basics: 80 } }],
  ['wrong types everywhere', { completedSections: 'basics', completedSubSteps: [], quizScores: 5, lastVisited: 3 }],
  ['not an object', 'basics'],
  ['null', null],
]

for (const version of [0, SECTION_ID_SCHEMA_VERSION]) {
  for (const [name, blob] of BLOBS) {
    test(`a v${version} blob with ${name} rehydrates to a complete state`, () => {
      const state = rehydrate(blob, version)
      assert.deepEqual(badFields(state), [], `Fields that lost their default after rehydrating "${name}" from v${version}`)
    })
  }
}

test('migrateSectionIds leaves absent fields absent instead of writing undefined', () => {
  const out = migrateSectionIds({ completedSections: ['basics'] })
  assert.deepEqual(Object.keys(out).sort(), ['completedSections'])
})

test('migrateSectionIds still renames the fields it is given', () => {
  const [oldId, newId] = Object.entries(SECTION_ID_RENAMES).find(([a, b]) => a !== b)!
  const out = migrateSectionIds({ completedSections: [oldId], quizScores: { [oldId]: 3 }, lastVisited: oldId })
  assert.deepEqual(out.completedSections, [newId])
  assert.deepEqual(out.quizScores, { [newId]: 3 })
  assert.equal(out.lastVisited, newId)
})
