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

/**
 * Learner-facing code that compares search text with toLowerCase() alone, the root cause above.
 * A literal needle (`.includes('runnable')`) is a code-path check, not a search, so it is skipped.
 */
const UNFOLDED = /\.toLowerCase\(\)(\.trim\(\))?\.includes\((?!['"`])/
/** Not learner-facing: the admin dashboard searches e-mail addresses, which carry no accents. */
const NOT_LEARNER_FACING = new Set(['src/components/course/AdminDashboard.tsx'])

test('the scanner flags an unfolded comparison and passes a folded one (it can fail)', () => {
  assert.ok(UNFOLDED.test("entry.term.toLowerCase().includes(q)"))
  assert.ok(!UNFOLDED.test('foldForSearch(entry.term).includes(q)'))
  assert.ok(!UNFOLDED.test("block.title?.toLowerCase().includes('runnable')"))
})

test('no learner-facing component compares search text without folding accents', async () => {
  const { readdirSync, readFileSync, statSync } = await import('node:fs')
  const { join } = await import('node:path')
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      const p = join(dir, n)
      return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(p) && !p.includes('__tests__') ? [p] : []
    })
  const offenders = walk('src/components')
    .filter((f) => !NOT_LEARNER_FACING.has(f))
    .flatMap((f) => readFileSync(f, 'utf8').split('\n').filter((l) => UNFOLDED.test(l)).map((l) => `${f}: ${l.trim()}`))
  assert.deepEqual(offenders, [], `Use foldForSearch from @/lib/search-fold on both sides:\n${offenders.join('\n')}`)
})
