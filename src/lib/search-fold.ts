/**
 * How every learner-facing search in the course compares text: lower case, and the combining
 * marks left by NFD removed, so á→a, é→e, ü→u, ñ→n.
 *
 * Learners often type without accents, on a phone or an English keyboard. Until 25 Dec 2026 the
 * glossary and Recursos compared with toLowerCase() alone, so «interprete» and «pándas» found
 * nothing (UX round 2). Folding both sides the same way can only add matches.
 */
export function foldForSearch(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}
