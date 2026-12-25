/**
 * The glossary's search match, kept pure so a test can hold it to how learners type.
 *
 * Until 25 Dec 2026 the dialog compared with toLowerCase() alone, so «interprete» found nothing
 * although «Intérprete» is an entry: many learners type without accents, on a phone or on an
 * English keyboard (UX round 2). Both sides are now folded: lower case, and the combining marks
 * left by NFD removed, so á→a, é→e, ü→u. «ñ» folds to «n» as well, which can only add matches.
 */
export function foldForSearch(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

export function matchesGlossaryQuery(
  entry: { term: string; definition: string; category: string },
  query: string,
): boolean {
  const q = foldForSearch(query.trim())
  if (!q) return true
  return [entry.term, entry.definition, entry.category].some((field) => foldForSearch(field).includes(q))
}
