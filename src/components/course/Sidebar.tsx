'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  BookOpen,
  PlayCircle,
  Users,
  Rocket,
  HelpCircle,
  ChevronRight,
  Bookmark,
  BookmarkCheck,
} from 'lucide-react'
import * as Icons from 'lucide-react'
import { cn } from '@/lib/utils'
import { InlineText } from './RichText'
import { useProgressStore, SUB_STEPS, type SubStep } from '@/lib/progress-store'
import type { CourseSection } from '@/lib/types'
import { useI18n, t } from '@/lib/i18n'
import { countDone, loadSetupProgress, type SetupProgress } from '@/lib/setup/progress'
import { setupStepIds } from '@/lib/setup/content'
import { WebTrackSidebarLink } from '@/components/tracks/WebTrackSidebarLink'

interface SidebarProps {
  sections: CourseSection[]
  activeSectionId: string | null
  onSelectSection: (id: string, subStep?: SubStep) => void
  onHome: () => void
  /** Opens Sesión 0 inside the course shell. Without it the link loads /empezar as a page. */
  onOpenSessionZero?: () => void
  /** Opens the web track inside the shell. Without it the entry is a plain `#ruta-web` link. */
  onOpenWebTrack?: () => void
  view: 'home' | 'section' | 'resources' | 'dashboard' | 'admin' | 'familiarity' | 'pricing' | 'capstones' | 'session0' | 'webtrack'
}

const SUB_STEP_ICONS: Record<SubStep, React.ElementType> = {
  theory: BookOpen,
  ido: PlayCircle,
  wedo: Users,
  youdo: Rocket,
  quiz: HelpCircle,
}

const SUB_STEP_COLORS: Record<SubStep, string> = {
  theory: 'text-sky-600 bg-sky-500/10',
  ido: 'text-violet-600 bg-violet-500/10',
  wedo: 'text-amber-600 bg-amber-500/10',
  youdo: 'text-emerald-600 bg-emerald-500/10',
  quiz: 'text-rose-600 bg-rose-500/10',
}

const SUB_STEP_KEYS: Record<SubStep, string> = {
  theory: 'section.theory',
  ido: 'section.ido',
  wedo: 'section.wedo',
  youdo: 'section.youdo',
  quiz: 'section.quiz',
}

function fill(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce(
    (s, [k, v]) => s.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v)),
    template
  )
}

export function Sidebar({ sections, activeSectionId, onSelectSection, onHome, onOpenSessionZero, onOpenWebTrack, view }: SidebarProps) {
  const { completedSections, completedSubSteps, toggleBookmark, bookmarks, setLastVisited } = useProgressStore()
  const lang = useI18n((s) => s.lang)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  const safeCompletedSections = mounted ? completedSections : []
  const safeCompletedSubSteps = mounted ? completedSubSteps : {}
  const safeBookmarks = mounted ? bookmarks : []

  const completedCount = safeCompletedSections.length
  const totalProgress = Math.round((completedCount / sections.length) * 100)

  return (
    <nav className="flex h-full flex-col bg-sidebar">
      <button
        onClick={onHome}
        className="flex items-center gap-3 border-b border-sidebar-border px-5 py-4 text-left transition-colors hover:bg-sidebar-accent/50"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl gradient-primary shadow-glow">
          <span className="text-lg font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>Py</span>
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-bold tracking-tight text-foreground" style={{ fontFamily: 'var(--font-display)' }}>
            {t('sidebar.brand', lang)}
          </div>
          <div className="truncate text-xs text-muted-foreground">{t('sidebar.tagline', lang)}</div>
        </div>
      </button>

      <div className="border-b border-sidebar-border px-5 py-4" data-testid="sidebar-progress">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">{t('progress.yourProgress', lang)}</span>
          <span className="font-bold text-primary">{totalProgress}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          {/* Stored progress is read after hydration. Mounted with it, at rest,
              the fill shows it at once; it grew there from 0 before, which
              needs animation frames, and without them stayed at 0 beside a
              label reading 8%. Only later progress animates. */}
          {mounted && (
            <motion.div
              className="h-full rounded-full gradient-primary"
              initial={false}
              animate={{ width: `${totalProgress}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          )}
        </div>
        <div className="mt-2 text-xs text-muted-foreground">
          {fill(t('sidebar.sectionsDone', lang), {
            done: completedCount,
            total: sections.length,
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scroll-area-thin px-3 py-3">
      <SessionZeroLink mounted={mounted} active={view === 'session0'} onOpen={onOpenSessionZero} />
      <WebTrackSidebarLink active={view === 'webtrack'} onOpen={onOpenWebTrack} />
      <div
        data-testid="sidebar-sections"
        role="list"
        // fill(), like the visible copy two lines up. Without it a screen
        // reader announced the template itself -- "{done} de {total} secciones
        // completadas" -- while sighted users saw the real numbers.
        aria-label={fill(t('sidebar.sectionsDone', lang), {
          done: completedCount,
          total: sections.length,
        })}
      >
        <div className="space-y-1">
          {sections.map((section, idx) => {
            const isCompleted = safeCompletedSections.includes(section.id)
            const isActive = activeSectionId === section.id
            const subStepsDone = safeCompletedSubSteps[section.id] || []
            const isBookmarked = safeBookmarks.includes(section.id)
            const Icon = (Icons as unknown as Record<string, React.ElementType>)[section.icon] || Icons.Circle

            const phaseHeader = section.phase === 1 && (idx === 0 || sections[idx - 1].phase !== 1)
              ? t('sidebar.phase1', lang)
              : section.phase === 2 && (idx === 0 || sections[idx - 1].phase !== 2)
              ? t('sidebar.phase2', lang)
              : section.phase === 3 && (idx === 0 || sections[idx - 1].phase !== 3)
              ? t('sidebar.phase3', lang)
              : null

            return (
              // role="listitem": the container declares role="list", and a list
              // whose children are anything else is a critical axe violation
              // because assistive tech cannot report position or count.
              <div key={section.id} role="listitem">
                {phaseHeader && (
                  <div className="mt-4 mb-1 px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                    {phaseHeader}
                  </div>
                )}
                {/*
                  The row used to be a div with role="button" wrapping the
                  bookmark button. Nesting one control inside another is a
                  serious axe violation for a reason: a screen reader announces
                  the outer as a single button and the inner one is unreliable
                  to reach, while a keyboard user tabs into a button that is
                  inside a button. It also meant hand-rolling Enter and Space.
                  The container is now inert and holds two siblings: a real
                  button for navigation and a real button for the bookmark.
                */}
                <div
                  className={cn(
                    'group relative flex w-full items-center gap-3 rounded-lg pr-2 transition-all',
                    isActive
                      ? 'bg-sidebar-accent shadow-sm'
                      : 'hover:bg-sidebar-accent/50'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSection(section.id)
                      setLastVisited(section.id)
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    data-testid={`sidebar-section-${section.id}`}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                  <div
                    className={cn(
                      'relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-colors',
                      isCompleted
                        ? 'gradient-primary text-white'
                        : isActive
                          ? 'bg-primary/10 text-primary'
                          : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <span>{section.index}</span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div
                      className={cn(
                        'truncate text-sm font-medium',
                        isActive ? 'text-foreground' : 'text-foreground/80'
                      )}
                    >
                      {section.shortTitle}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      <InlineText text={section.tagline} />
                    </div>
                  </div>

                  </button>

                  <button
                    type="button"
                    onClick={() => toggleBookmark(section.id)}
                    className="shrink-0 p-1 text-muted-foreground opacity-0 transition-opacity hover:text-primary focus-visible:opacity-100 group-hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={t('sidebar.bookmark', lang)}
                    aria-pressed={isBookmarked}
                  >
                    {isBookmarked ? (
                      <BookmarkCheck className="h-3.5 w-3.5 text-primary" />
                    ) : (
                      <Bookmark className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {isActive && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="ml-4 mt-1 space-y-0.5 border-l border-sidebar-border pl-3"
                  >
                    {SUB_STEPS.map((step) => {
                      const StepIcon = SUB_STEP_ICONS[step]
                      const stepDone = subStepsDone.includes(step)
                      return (
                        <button
                          key={step}
                          type="button"
                          data-testid={`sidebar-substep-${step}`}
                          onClick={(event) => {
                            event.stopPropagation()
                            onSelectSection(section.id, step)
                          }}
                          className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-xs transition-colors hover:bg-sidebar-accent/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <div
                            className={cn(
                              'flex h-5 w-5 items-center justify-center rounded',
                              SUB_STEP_COLORS[step]
                            )}
                          >
                            <StepIcon className="h-3 w-3" />
                          </div>
                          <span
                            className={cn(
                              'flex-1',
                              stepDone ? 'text-foreground' : 'text-muted-foreground'
                            )}
                          >
                            {t(SUB_STEP_KEYS[step], lang)}
                          </span>
                          {stepDone && (
                            <CheckCircle2 className="h-3 w-3 text-green-600" />
                          )}
                        </button>
                      )
                    })}
                  </motion.div>
                )}
              </div>
            )
          })}
        </div>
      </div>
      </div>

      <div className="border-t border-sidebar-border p-3">
        <button
          onClick={onHome}
          className={cn(
            'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
            view === 'home' || view === 'dashboard'
              ? 'bg-sidebar-accent text-foreground'
              : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground'
          )}
        >
          <Icons.LayoutDashboard className="h-4 w-4" />
          {t('nav.home', lang)}
          <ChevronRight className="ml-auto h-4 w-4" />
        </button>
        <button
          onClick={() => onSelectSection('__resources__')}
          data-testid="nav-resources"
          className={cn(
            'mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
            view === 'resources'
              ? 'bg-sidebar-accent text-foreground'
              : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground'
          )}
        >
          <Icons.Library className="h-4 w-4" />
          {t('nav.resources', lang)}
          <ChevronRight className="ml-auto h-4 w-4" />
        </button>
      </div>
    </nav>
  )
}

function setupStore(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

/**
 * Sesión 0 in the menu, above Section 1 (tester feedback, 18 Nov 2026: "la sesión 0 está en el
 * dashboard, no desde el menú de la izquierda"). It was reachable only from the dashboard card
 * and a banner at the top of Section 1, both of which a returning learner scrolls past.
 *
 * Outside the section list on purpose: Sesión 0 is not one of the 52 sections (empezar/page.tsx),
 * so it must not join the list a screen reader counts as «N de 52 secciones». Its progress is the
 * one /empezar keeps, read once after mount; with no system chosen yet it shows no count.
 *
 * Marked as the current page while Sesión 0 is open, as a section is. A plain click opens it in
 * place through `onOpen`; a modified click (new tab, new window) keeps the browser's own handling.
 * The progress is read again on each open, so ticks made in Sesión 0 show on the way back.
 */
function SessionZeroLink({ mounted, active, onOpen }: { mounted: boolean; active: boolean; onOpen?: () => void }) {
  const lang = useI18n((s) => s.lang)
  const [progress, setProgress] = useState<SetupProgress | null>(null)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (mounted) setProgress(loadSetupProgress(setupStore()))
  }, [mounted, active])
  const ids = progress?.os ? setupStepIds(progress.os) : []
  const done = progress ? countDone(progress, ids) : 0
  const complete = ids.length > 0 && done === ids.length
  return (
    <Link
      href="/empezar"
      data-testid="sidebar-session0"
      aria-current={active ? 'page' : undefined}
      onClick={(e) => {
        if (!onOpen || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        onOpen()
      }}
      className={cn(
        'mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        active ? 'bg-sidebar-accent shadow-sm' : 'hover:bg-sidebar-accent/50'
      )}
    >
      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
          complete ? 'gradient-primary text-white' : 'border border-dashed border-primary/40 text-primary'
        )}
      >
        {complete ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <span>0</span>}
      </div>
      <div className="min-w-0 flex-1">
        <div className={cn('truncate text-sm font-medium', active ? 'text-foreground' : 'text-foreground/80')}>{t('sidebar.session0.title', lang)}</div>
        <div className="truncate text-xs text-muted-foreground">
          {ids.length > 0 && !complete
            ? fill(t('sidebar.session0.progress', lang), { done, total: ids.length })
            : t('sidebar.session0.tagline', lang)}
        </div>
      </div>
    </Link>
  )
}
