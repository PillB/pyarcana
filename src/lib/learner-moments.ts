import { fillTemplate } from '@/lib/cloud/ui-state'
import { t, type Language } from '@/lib/i18n'

/**
 * The landing's first button for a newcomer: «Empezar la Sección 1». It names the section the click
 * opens (the Dashboard's nextSection), so the number comes from the course, never from the words.
 */
export function startLabel(lang: Language, sectionIndex: number): string {
  return fillTemplate(t('progress.start', lang), { n: sectionIndex })
}
