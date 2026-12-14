import { formatDate } from '@/lib/cloud/billing-ui'
import { fillTemplate } from '@/lib/cloud/ui-state'
import { t, type Language } from '@/lib/i18n'

export interface MilestoneInput {
  /** The ids in the learner's completedSections, as stored (they may hold ids no section has now). */
  completedIds: readonly string[]
  /** The ids of the course's sections, in order. */
  courseIds: readonly string[]
  /** progress-store startDate: an ISO string set the first time «Empezar» is pressed, or null. */
  startDateIso: string | null
  lang: Language
  /** Now, in ms; a start date after it (a wrong clock) is left out rather than shown. */
  nowMs: number
}

/**
 * The sentence under «¡Buenazo! Sección completada»: how many of the course's sections the learner
 * has completed and, when the course knows it, the day they started. Both come from their own
 * stored progress, so the line is about them and never states a figure the device does not hold.
 * Only ids of current sections count, so an id left by an old migration never shows "53 de 52".
 * null when nothing true can be said (no current section completed).
 */
export function milestoneNote({ completedIds, courseIds, startDateIso, lang, nowMs }: MilestoneInput): string | null {
  const done = new Set(completedIds)
  const n = courseIds.filter((id) => done.has(id)).length
  if (n === 0) return null
  const vars = { n: String(n), total: String(courseIds.length) }
  const startMs = startDateIso ? Date.parse(startDateIso) : Number.NaN
  if (!Number.isFinite(startMs) || startMs > nowMs) return fillTemplate(t('milestone.count', lang), vars)
  return fillTemplate(t('milestone.since', lang), { ...vars, date: formatDate(Math.floor(startMs / 1000), lang) })
}

/**
 * The landing's first button for a newcomer: «Empezar la Sección 1». It names the section the click
 * opens (the Dashboard's nextSection), so the number comes from the course, never from the words.
 */
export function startLabel(lang: Language, sectionIndex: number): string {
  return fillTemplate(t('progress.start', lang), { n: sectionIndex })
}
