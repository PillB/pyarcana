import { fillTemplate } from '@/lib/cloud/ui-state'
import { t, type Language } from '@/lib/i18n'

export interface MilestoneInput {
  /** The ids in the learner's completedSections, as stored (they may hold ids no section has now). */
  completedIds: readonly string[]
  /** The ids of the course's sections, in order. */
  courseIds: readonly string[]
  lang: Language
}

/**
 * The sentence under the passed Autocheck's heading («¡Buenazo! Aprobaste el Autocheck»): how many of the course's sections the learner
 * has completed, from their own stored progress, so the line never states a figure the device does
 * not hold. It names no start date: progress-store's startDate is set when the landing's «Empezar» or
 * «Continuar» button is first pressed, not when the learner first opened a section, so it cannot be
 * called the day they started (review of PR #236).
 * Only ids of current sections count, so an id left by an old migration never shows "53 de 52".
 * null when nothing true can be said (no current section completed).
 */
export function milestoneNote({ completedIds, courseIds, lang }: MilestoneInput): string | null {
  const done = new Set(completedIds)
  const n = courseIds.filter((id) => done.has(id)).length
  if (n === 0) return null
  return fillTemplate(t('milestone.count', lang), { n: String(n), total: String(courseIds.length) })
}

/**
 * The language of the Autocheck result card. Its own lines (the heading from autocheckHeading in
 * course/autocheck-result.ts, «3 de 5 correctas» and «Reintentar» in SectionView.tsx) are written in
 * Spanish whatever the UI language, so a line added to that card follows the card: Spanish of Spain when the UI is es-ES,
 * Peruvian Spanish otherwise, which is the card's own register («¡Buenazo!»).
 */
export function autocheckCardLang(uiLang: Language): Language {
  return uiLang === 'es-ES' ? 'es-ES' : 'es-PE'
}

/**
 * The landing's first button for a newcomer: «Empezar la Sección 1». It names the section the click
 * opens (the Dashboard's nextSection), so the number comes from the course, never from the words.
 */
export function startLabel(lang: Language, sectionIndex: number): string {
  return fillTemplate(t('progress.start', lang), { n: sectionIndex })
}
