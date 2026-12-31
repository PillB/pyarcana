/**
 * The wording of the Autocheck result card (SectionView QuizTab), kept apart so a test can
 * hold it to what is true at each score.
 *
 * Until 20 Dec 2026 the card said «Casi, vuelve a intentarlo» for every score under the
 * threshold, 0% included, and «¡Buenazo! Sección completada» on a pass while the same card
 * offered «Marcar como completada». Owner-approved replacements: proposal 14
 * (review-full/proposals-14-autocheck-result-copy.md), approved 19 Dec 2026.
 */
import { SELF_CHECK_PASS_PCT as AUTOCHECK_PASS_PCT } from '@/lib/self-check'

export function autocheckHeading(passed: boolean): string {
  return passed ? '¡Buenazo! Aprobaste el Autocheck' : `Aún no llegas al ${AUTOCHECK_PASS_PCT}%, vuelve a intentarlo`
}

export const AUTOCHECK_BELOW_PASS_HINT =
  `Verás las respuestas correctas y sus explicaciones cuando alcances el ${AUTOCHECK_PASS_PCT}%; ` +
  'ahora repasa la teoría y la pestaña I Do de esta sección, y vuelve a intentarlo.'
