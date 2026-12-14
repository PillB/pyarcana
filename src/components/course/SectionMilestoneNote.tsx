'use client'

import { useI18n } from '@/lib/i18n'
import { useProgressStore } from '@/lib/progress-store'
import { milestoneNote } from '@/lib/learner-moments'

/**
 * Under a passed Autocheck: «Desde que empezaste, el 3 de diciembre de 2026, completaste 4 de las
 * 52 secciones.» Shown only once this section is in completedSections, so it never counts a
 * section the store has not recorded. `show` keeps the branch out of QuizTab (complexity ratchet).
 */
export function SectionMilestoneNote({ show, sectionId, courseIds }: { show: boolean; sectionId: string; courseIds: readonly string[] }) {
  const lang = useI18n((s) => s.lang)
  const completedIds = useProgressStore((s) => s.completedSections)
  const startDateIso = useProgressStore((s) => s.startDate)
  if (!show || !completedIds.includes(sectionId)) return null
  const note = milestoneNote({ completedIds, courseIds, startDateIso, lang, nowMs: Date.now() })
  if (!note) return null
  return (
    <p className="mt-2 text-sm text-foreground/80" data-testid="sc-milestone" role="status">
      {note}
    </p>
  )
}
