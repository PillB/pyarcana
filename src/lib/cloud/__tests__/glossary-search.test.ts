/**
 * Glossary search as learners type it (UX round 2, 25 Dec 2026).
 *
 * Correct: «interprete», typed without the accent, finds the entry «Intérprete»; a query with an
 * accent still works; nonsense finds nothing. Defect it guards: the toLowerCase()-only match the
 * dialog used before, which returns no entry for «interprete». The first test runs that old
 * match on the real glossary to show the defect is real, so the guard cannot pass vacuously.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { GLOSSARY_TERMS } from '@/lib/glossary'
import { foldForSearch, matchesGlossaryQuery } from '@/lib/glossary/search'

const entries = GLOSSARY_TERMS.map((t) => ({ term: t.term, definition: t.definition, category: t.category }))
const find = (q: string) => entries.filter((e) => matchesGlossaryQuery(e, q)).map((e) => e.term)
const oldMatch = (q: string) =>
  entries.filter((e) => [e.term, e.definition, e.category].some((f) => f.toLowerCase().includes(q.toLowerCase().trim())))

test('the defect is real: the old match finds nothing for «interprete»', () => {
  assert.ok(entries.some((e) => e.term === 'Intérprete'), 'fixture: «Intérprete» is a glossary entry')
  assert.equal(oldMatch('interprete').length, 0)
})

test('a query without accents finds the accented entry', () => {
  assert.ok(find('interprete').includes('Intérprete'), `got ${JSON.stringify(find('interprete'))}`)
})

test('accents and capitals in the query still match', () => {
  assert.ok(find('INTÉRPRETE').includes('Intérprete'))
})

test('an empty query keeps every entry; nonsense keeps none', () => {
  assert.equal(find('   ').length, entries.length)
  assert.deepEqual(find('zzzxq'), [])
})

test('folding removes only combining marks', () => {
  assert.equal(foldForSearch('Año Ñandú pingüino'), 'ano nandu pinguino')
  assert.equal(foldForSearch('__init__.py'), '__init__.py')
})
