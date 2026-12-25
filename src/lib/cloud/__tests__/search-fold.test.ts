/**
 * Recursos search folds accents like the glossary does (UX round 2, 25 Dec 2026): the same root
 * cause, a toLowerCase()-only comparison, fixed once in src/lib/search-fold.ts.
 *
 * Correct: «pándas» finds what «pandas» finds, and a resource whose text has an accent is found
 * by the same word typed without it. Defect it guards: the old comparison, which the first test
 * runs on the real catalogue to show it returns nothing for «pándas».
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { RESOURCES, filterResources, type ResourceFilterCriteria } from '@/components/course/ResourcesPage'
import { foldForSearch } from '@/lib/search-fold'

const NONE: ResourceFilterCriteria = { search: '', types: new Set(), levels: new Set(), sectionId: '', topic: '' }
const search = (q: string) => filterResources(RESOURCES, { ...NONE, search: q }, []).map((r) => r.id)
const text = (r: (typeof RESOURCES)[number]) => `${r.title} ${r.provider} ${r.whyUseful} ${r.topics.join(' ')}`
const oldSearch = (q: string) => RESOURCES.filter((r) => text(r).toLowerCase().includes(q.trim().toLowerCase()))

test('the defect is real: the old comparison finds nothing for «pándas»', () => {
  assert.ok(oldSearch('pandas').length > 0, 'fixture: some resource mentions pandas')
  assert.equal(oldSearch('pándas').length, 0)
})

test('«pándas» finds exactly what «pandas» finds', () => {
  assert.deepEqual(search('pándas'), search('pandas'))
})

test('an accented word in a resource is found when typed without the accent', () => {
  const accented = RESOURCES.map((r) => text(r).match(/\p{L}*[áéíóú]\p{L}+/u)?.[0]).find((w) => w && w.length >= 6)
  assert.ok(accented, 'fixture: some resource text has an accented word')
  const plain = foldForSearch(accented)
  assert.notEqual(plain, accented.toLowerCase())
  assert.ok(search(plain).length > 0, `«${plain}» (for «${accented}») found nothing`)
})
