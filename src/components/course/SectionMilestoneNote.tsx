'use client'

import { useI18n } from '@/lib/i18n'
import { useProgressStore } from '@/lib/progress-store'
import { autocheckCardLang, milestoneNote } from '@/lib/learner-moments'

/**
 * Under a passed Autocheck: «Completaste 4 de las 52 secciones del curso.» Shown only once this
 * section is in completedSections, so it never counts a section the store has not recorded. Written
 * in the card's language (autocheckCardLang), because the card's other lines are Spanish whatever
 * the UI language. `show` keeps the branch out of QuizTab (complexity ratchet).
 */
export function SectionMilestoneNote({ show, sectionId, courseIds }: { show: boolean; sectionId: string; courseIds: readonly string[] }) {
  const lang = useI18n((s) => s.lang)
  const completedIds = useProgressStore((s) => s.completedSections)
  if (!show || !completedIds.includes(sectionId)) return null
  const note = milestoneNote({ completedIds, courseIds, lang: autocheckCardLang(lang) })
  if (!note) return null
  return (
    <p className="mt-2 text-sm text-foreground/80" data-testid="sc-milestone" role="status">
      {note}
    </p>
  )
}
