'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, Moon, Sun, Github, ArrowLeft, ShieldCheck, BookOpen, FileText, Network, CreditCard, Boxes, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTheme } from 'next-themes'
import { useSession } from 'next-auth/react'
import { Sidebar } from '@/components/course/Sidebar'
import { Dashboard } from '@/components/course/Dashboard'
import { SectionView } from '@/components/course/SectionView'
import { ResourcesPage } from '@/components/course/ResourcesPage'
import { AdminDashboard } from '@/components/course/AdminDashboard'
import { Glossary } from '@/components/course/Glossary'
import { FeedbackFab } from '@/components/course/FeedbackFab'
import { PdfReport } from '@/components/course/PdfReport'
import { LanguageToggle } from '@/components/course/LanguageToggle'
import { PricingPage } from '@/components/course/PricingPage'
import { FamiliarityDashboard } from '@/components/course/FamiliarityDashboard'
import { CapstonesPage } from '@/components/course/CapstonesPage'
import { SetupIntro } from '@/components/setup/SetupIntro'
import { WebTrackView } from '@/components/tracks/WebTrackView'
import { followCourseProgressInOtherTabs } from '@/lib/progress-cross-tab'
import { InteractiveTour, PYARCANA_TOUR_STORAGE_KEY } from '@/components/course/InteractiveTour'
import { AccountButton } from '@/components/account/AccountButton'
import { AccountDialog } from '@/components/account/AccountDialog'
import { AdSlot } from '@/components/account/AdSlot'
import { CloudSync } from '@/components/account/CloudSync'
import { ConsentCard, ConsentFooterLink } from '@/components/account/ConsentCard'
import { EntitlementGate } from '@/components/account/EntitlementGate'
import { MovedBanner } from '@/components/account/MovedBanner'
import { SurveyPrompt } from '@/components/account/SurveyPrompt'
import { TrialSoftCard } from '@/components/account/TrialSoftCard'
import { openCloudAccount } from '@/components/account/runtime'
import { useServerProgressSync, type SubStep } from '@/lib/progress-store'
import { COURSE_META, COURSE_SECTIONS } from '@/lib/course'
import { IS_STATIC_SITE } from '@/lib/runtime-mode'
import {
  coursePathFor,
  courseRootPath,
  findCourseSection,
  isSessionZeroPath,
  isSubStep,
  parseCourseHash,
  resolveCourseSectionId as resolveId,
  sessionZeroRoute,
  type CourseView,
  WEB_TRACK_HASH,
} from '@/lib/course/hash-route'
import { SETUP_PARTS } from '@/lib/setup/content'

const SETUP_PART_IDS = SETUP_PARTS.map((p) => p.id)
import { t, useI18n } from '@/lib/i18n'
import { riseIn } from '@/lib/entrance'
import { useDrawerKeyboard } from '@/hooks/use-drawer-keyboard'

// The old Firebase sign-in (AuthModal, UserMenu) belongs to the server edition only. On the static
// site it can never run: UserMenu renders nothing without Firebase settings, and every path that
// opens AuthModal is server-only. The check is written as the literal env comparison, not
// IS_STATIC_SITE, so webpack folds it at build time and the static build never bundles Firebase
// (decision D18). In the server edition the require is synchronous: nothing changes there.
type FirebaseAuthUi = typeof import('@/components/course/AuthModal')
const firebaseAuthUi: FirebaseAuthUi | null =
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  process.env.NEXT_PUBLIC_STATIC_SITE === '1' ? null : (require('@/components/course/AuthModal') as FirebaseAuthUi)
const AuthModal = firebaseAuthUi?.AuthModal ?? null
const UserMenu = firebaseAuthUi?.UserMenu ?? null

type View = CourseView

/**
 * The hash for a section and tab: `#basics` for Teoría (the links people already have), and
 * `#basics/ido` for the others, so a reload or a shared link reopens the same tab. syncFromHash
 * already reads this form; nothing wrote it, so a reload on Yo hago fell back to Teoría.
 */
function stepHash(id: string, step: SubStep): string {
  return step === 'theory' ? id : `${id}/${step}`
}

function resolveCourseSectionId(id: string): string {
  return resolveId(id, COURSE_SECTIONS)
}

/**
 * The course shell: sidebar, both top bars, the view, the footer. src/app/empezar/page.tsx renders
 * this same component, so Sesión 0 opens inside the shell like every section instead of as a bare
 * page with no header or menu (Pablo, 25 Nov 2026). The path picks the first view, which keeps the
 * prerendered /empezar HTML on Sesión 0 for readers without JavaScript and for search engines.
 */
export default function Home() {
  const pathname = usePathname() ?? '/'
  const [view, setView] = useState<View>(() => (isSessionZeroPath(pathname) ? 'session0' : 'home'))
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null)
  const [activeSubStep, setActiveSubStep] = useState<SubStep>('theory')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const drawerRef = useRef<HTMLElement | null>(null)
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  useDrawerKeyboard(sidebarOpen, () => setSidebarOpen(false), drawerRef, menuButtonRef)
  const [authOpen, setAuthOpen] = useState(false)
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login')
  const [glossaryOpen, setGlossaryOpen] = useState(false)
  const [pdfReportOpen, setPdfReportOpen] = useState(false)
  const [tourOpen, setTourOpen] = useState(false)
  const { theme, setTheme } = useTheme()
  const { data: session } = useSession()
  const [mounted, setMounted] = useState(false)
  // False until the page has settled on its first view. See the <main> below.
  const [animateViewChanges, setAnimateViewChanges] = useState(false)
  const lang = useI18n((state) => state.lang)
  const tr = (key: string) => t(key, lang)

  // Sync progress from server when user is logged in
  useServerProgressSync()
  // Another tab completed a section: show it here too (src/lib/progress-cross-tab.ts).
  useEffect(() => followCourseProgressInOtherTabs(window), [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)


    // Sync with URL hash for shareable links (also on hashchange for SPA navigations)
    const syncFromHash = () => {
      // On /empezar an empty hash or a part anchor (#python) is Sesión 0 itself; any other hash is
      // a course route. This is parseCourseLocation (hash-route.ts), where both halves are tested.
      const route =
        sessionZeroRoute(window.location.pathname, window.location.hash, SETUP_PART_IDS) ??
        parseCourseHash(window.location.hash, COURSE_SECTIONS, IS_STATIC_SITE)
      if (!route) {
        // Keep the current view rather than guess; say why, for whoever reads the console.
        console.warn(`[pyarcana] the link ${JSON.stringify(window.location.hash)} names no view or section; staying on the current view`)
        return
      }
      if (route.view === 'section') {
        setActiveSectionId(route.sectionId)
        setActiveSubStep(route.step)
      } else {
        setActiveSectionId(null)
      }
      setView(route.view)
    }

    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
    return () => {
      window.removeEventListener('hashchange', syncFromHash)
    }
  }, [])

  // Show the first-visit interactive tour for new users, once per page load.
  // Not over Sesión 0: whoever opens /empezar is installing programs, and the tour walks the
  // course they cannot use yet. It is offered on the first view that is not Sesión 0, so a learner
  // who starts at /empezar gets it when «Ir a la Sección 1» or the menu takes them into the course
  // in place, without a reload (Codex review on PR 190).
  // The timer outlives view changes (the hash router switches view right after mount); only
  // unmounting cancels it.
  const tourOffered = useRef(false)
  const tourTimer = useRef<number | undefined>(undefined)
  useEffect(
    () => () => {
      window.clearTimeout(tourTimer.current)
      tourOffered.current = false
    },
    [],
  )
  useEffect(() => {
    if (tourOffered.current || view === 'session0') return
    tourOffered.current = true
    try {
      if (localStorage.getItem(PYARCANA_TOUR_STORAGE_KEY) !== '1') {
        // Defer slightly so layout settles and tour targets are present.
        tourTimer.current = window.setTimeout(() => setTourOpen(true), 400)
      }
    } catch {
      // localStorage unavailable — skip the tour.
    }
  }, [view])

  // Armed one commit after the effect above, so the view it restores from the
  // hash (#capstones, #S05) is shown as it loads instead of fading in from 0.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (mounted) setAnimateViewChanges(true)
  }, [mounted])

  const updateUrl = (id: string | null, newView: View) => {
    if (typeof window === 'undefined') return
    const hash = newView === 'home' ? '' : newView === 'resources' ? 'resources' : newView === 'admin' ? 'admin' : newView === 'familiarity' ? 'familiarity' : newView === 'capstones' ? 'capstones' : newView === 'webtrack' ? WEB_TRACK_HASH : id || ''
    // The path follows the view too: /empezar for Sesión 0, the course root for the rest.
    const path = coursePathFor(newView, window.location.pathname)
    const newUrl = hash ? `${path}#${hash}` : path
    window.history.replaceState(null, '', newUrl)
  }

  // Keep the open tab in the URL (#basics/ido), however it was chosen: tab, sidebar, ← →.
  // A link to /empezar from inside the shell (the dashboard card, the Section 1 banner) is a Next.js
  // navigation. When the URL was rewritten from /empezar to the course root by a view change, Next
  // still holds the /empezar page, so it keeps this component mounted and only the path changes:
  // without this the click left the old view on screen under the /empezar address.
  const lastPathname = useRef(pathname)
  useEffect(() => {
    if (lastPathname.current === pathname) return
    lastPathname.current = pathname
    if (isSessionZeroPath(pathname)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveSectionId(null)
      setView('session0')
    }
  }, [pathname])

  useEffect(() => {
    if (view !== 'section' || !activeSectionId || typeof window === 'undefined') return
    // Keep the section as the link spelled it (#S05 stays #S05): only the tab part changes.
    // Rewriting it to the slug changed the location a QA report captures (static_first_paint).
    const [written] = window.location.hash.slice(1).split('/')
    const base = written && resolveCourseSectionId(written) === activeSectionId ? written : activeSectionId
    const want = `#${stepHash(base, activeSubStep)}`
    // /empezar#basics opens Section 2; the address moves to the course root, where a section lives.
    if (window.location.hash !== want || isSessionZeroPath(window.location.pathname)) {
      window.history.replaceState(null, '', `${courseRootPath(window.location.pathname)}${window.location.search}${want}`)
    }
  }, [view, activeSectionId, activeSubStep])

  const handleSelectSection = (id: string, subStep?: SubStep) => {
    // Snapshot scroll of the section we are leaving so return can resume.
    if (
      typeof window !== 'undefined' &&
      activeSectionId &&
      activeSectionId !== id
    ) {
      sessionStorage.setItem(
        `pyarcana:sectionScroll:${activeSectionId}`,
        String(window.scrollY || 0),
      )
    }
    if (id === '__resources__') {
      setActiveSectionId(null)
      setView('resources')
      updateUrl(null, 'resources')
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    } else {
      // Accept both slug IDs ("setup") and S## IDs ("S04") from the capstones
      // catalog gateSection field. Map S## to the section with matching index.
      const target = findCourseSection(id, COURSE_SECTIONS)
      if (!target) {
        // A section id no section has (a drifted capstone gateSection, tour step or glossary
        // link) used to set view 'section' with nothing to render: a blank page. Stay put.
        console.error(`[pyarcana] no section has the id ${JSON.stringify(id)}; staying on the current view`)
        setSidebarOpen(false)
        return
      }
      const resolvedId = target.id
      const nextStep: SubStep = isSubStep(subStep) ? subStep : 'theory'
      setActiveSectionId(resolvedId)
      setActiveSubStep(nextStep)
      setView('section')
      updateUrl(resolvedId, 'section')
      // Scroll restore/top is handled by SectionView on section.id change.
      // Force top only when opening a section with no registered offset.
      if (typeof window !== 'undefined') {
        const saved = sessionStorage.getItem(`pyarcana:sectionScroll:${resolvedId}`)
        if (saved == null || Number(saved) <= 0) {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
      }
    }
    setSidebarOpen(false)
  }

  const handleHome = () => {
    if (typeof window !== 'undefined' && activeSectionId) {
      sessionStorage.setItem(
        `pyarcana:sectionScroll:${activeSectionId}`,
        String(window.scrollY || 0),
      )
    }
    setView('home')
    setActiveSectionId(null)
    updateUrl(null, 'home')
    setSidebarOpen(false)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  // Sesión 0 opens in place, like a section: the shell stays, only the view and the URL change.
  const handleOpenSessionZero = () => {
    if (typeof window !== 'undefined' && activeSectionId) {
      sessionStorage.setItem(`pyarcana:sectionScroll:${activeSectionId}`, String(window.scrollY || 0))
    }
    setView('session0')
    setActiveSectionId(null)
    updateUrl(null, 'session0')
    setSidebarOpen(false)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // The web track opens in place too, from the menu entry beside Sesión 0.
  const handleOpenWebTrack = () => {
    if (typeof window !== 'undefined' && activeSectionId) {
      sessionStorage.setItem(`pyarcana:sectionScroll:${activeSectionId}`, String(window.scrollY || 0))
    }
    setView('webtrack')
    setActiveSectionId(null)
    updateUrl(null, 'webtrack')
    setSidebarOpen(false)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleOpenAuth = (tab: 'login' | 'register' = 'login') => {
    // Where cloud accounts run (stage not off), "Entrar" opens the account dialog instead.
    if (openCloudAccount()) return
    setAuthTab(tab)
    setAuthOpen(true)
  }

  const handleRepeatTour = () => {
    try {
      localStorage.removeItem(PYARCANA_TOUR_STORAGE_KEY)
    } catch {
      // ignore
    }
    setTourOpen(true)
  }

  const activeSection = useMemo(
    () => COURSE_SECTIONS.find((s) => s.id === activeSectionId) || null,
    [activeSectionId]
  )

  const activeIndex = activeSection
    ? COURSE_SECTIONS.findIndex((s) => s.id === activeSection.id)
    : -1

  return (
    <div className="flex min-h-screen bg-background">
      {AuthModal && <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} defaultTab={authTab} />}
      <AccountDialog />
      <CloudSync />
      <ConsentCard />
      <SurveyPrompt />
      <Glossary open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
      {!IS_STATIC_SITE && <FeedbackFab sectionId={activeSectionId} />}
      {!IS_STATIC_SITE && <PdfReport open={pdfReportOpen} onClose={() => setPdfReportOpen(false)} />}
      <InteractiveTour
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        onNavigate={(target, sectionId, subStep) => {
          if (target === 'capstones') {
            setView('capstones')
            updateUrl(null, 'capstones')
          } else if (target === 'resources') {
            setView('resources')
            updateUrl(null, 'resources')
          } else if (target === 'home') {
            setView('home')
            updateUrl(null, 'home')
          } else if (target === 'section' && sectionId) {
            handleSelectSection(sectionId, subStep)
          }
        }}
      />

      {/* Sidebar — desktop */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-sidebar-border lg:block">
        <Sidebar
          sections={COURSE_SECTIONS}
          activeSectionId={activeSectionId}
          onSelectSection={handleSelectSection}
          onHome={handleHome}
          onOpenSessionZero={handleOpenSessionZero}
          onOpenWebTrack={handleOpenWebTrack}
          view={view}
        />
      </aside>

      {/* Sidebar — mobile drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              ref={drawerRef}
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-sidebar-border bg-sidebar lg:hidden"
            >
              <Sidebar
                sections={COURSE_SECTIONS}
                activeSectionId={activeSectionId}
                onSelectSection={handleSelectSection}
                onHome={handleHome}
                onOpenSessionZero={handleOpenSessionZero}
          onOpenWebTrack={handleOpenWebTrack}
                view={view}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <MovedBanner />
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background/80 px-4 py-3 backdrop-blur lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            ref={menuButtonRef}
            onClick={() => setSidebarOpen(true)}
            className="shrink-0 lg:hidden"
            aria-label={tr('nav.menu')}
          >
            <Menu className="h-5 w-5" />
          </Button>
          {/* min-w-0 + truncate: at 320px the brand must give way rather than
              push the control cluster past the edge of the viewport. */}
          <button onClick={handleHome} className="flex min-w-0 items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg gradient-primary text-xs font-bold text-white">
              Py
            </div>
            <span className="truncate text-sm font-bold" style={{ fontFamily: 'var(--font-display)' }}>PyArcana</span>
          </button>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => { setView('capstones'); updateUrl(null, 'capstones') }}
              className="h-9 w-9"
              aria-label={tr('nav.capstones')}
              data-testid="nav-capstones"
              title={tr('nav.capstones')}
            >
              <Boxes className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setGlossaryOpen(true)}
              className="h-9 w-9"
              aria-label={tr('nav.glossary')}
              data-testid="nav-glossary"
            >
              <BookOpen className="h-4 w-4" />
            </Button>
            {!IS_STATIC_SITE && session?.user && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPdfReportOpen(true)}
                className="h-9 w-9"
                aria-label={tr('nav.reports')}
              >
                <FileText className="h-4 w-4" />
              </Button>
            )}
            <ThemeToggle mounted={mounted} theme={theme} setTheme={setTheme} />
            <LanguageToggle />
            <AccountButton />
            {UserMenu && <UserMenu onOpenAuth={() => handleOpenAuth('login')} />}
          </div>
        </header>

        {/* Desktop top bar */}
        {/*
          gap-2 and min-w-0: at exactly 1024px -- the lg breakpoint, so this bar
          appears at its tightest -- the section title on the left and the
          control cluster on the right came to 1067px and pushed the whole page
          into a horizontal scroll. Neither side could shrink, because a flex
          child defaults to min-width:auto. The title gives way now; the
          controls do not.
        */}
        <header className="sticky top-0 z-20 hidden items-center justify-between gap-2 border-b border-border bg-background/70 px-6 py-3 backdrop-blur lg:flex">
          <div className="flex min-w-0 items-center gap-3">
            {view !== 'home' && (
              <Button variant="ghost" size="sm" onClick={handleHome} className="gap-1.5">
                <ArrowLeft className="h-4 w-4" />
                {tr('nav.back')}
              </Button>
            )}
            <div className="min-w-0 truncate text-sm text-muted-foreground">
              {view === 'home' && tr('nav.home')}
              {view === 'resources' && tr('nav.resources')}
              {/* Every view names itself here; #familiarity used to leave the crumb empty. */}
              {view === 'familiarity' && 'Familiarity'}
              {view === 'webtrack' && tr('nav.webTrack')}
              {view === 'capstones' && (
                <span className="flex items-center gap-1">
                  <Boxes className="h-3.5 w-3.5 text-primary" />
                  <span className="text-primary font-medium">{tr('nav.capstones')}</span>
                </span>
              )}
              {view === 'admin' && (
                <span className="flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  <span className="text-primary font-medium">{tr('admin.title')}</span>
                </span>
              )}
              {view === 'session0' && (
                <span>
                  {tr('sidebar.session0.title')} · <span className="text-foreground">{tr('sidebar.session0.tagline')}</span>
                </span>
              )}
              {view === 'section' && activeSection && (
                <span>
                  {lang === 'en' ? 'Section' : 'Sección'} {activeSection.index} · <span className="text-foreground">{activeSection.shortTitle}</span>
                </span>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {/* Capstones / Projects view */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setView('capstones'); updateUrl(null, 'capstones') }}
              className="gap-1.5"
              data-testid="nav-capstones"
              title={tr('nav.capstones')}
            >
              <Boxes className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tr('nav.capstones')}</span>
            </Button>
            {/* Familiarity Dashboard — VP feature */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setView('familiarity'); updateUrl(null, 'familiarity') }}
              className="gap-1.5"
              title="Familiarity Score Dashboard"
            >
              <Network className="h-3.5 w-3.5 text-gold" />
              <span className="hidden sm:inline">Familiarity</span>
            </Button>
            {/* Admin link — only for admins */}
            {!IS_STATIC_SITE && session?.user?.role === 'ADMIN' && view !== 'admin' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => { setView('admin'); updateUrl(null, 'admin') }}
                className="gap-1.5"
                data-testid="nav-admin"
                title={tr('nav.admin')}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{tr('nav.admin')}</span>
              </Button>
            )}
            {/* Pricing — always visible */}
            {!IS_STATIC_SITE && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { setView('pricing'); updateUrl(null, 'pricing') }}
                className="gap-1.5"
                title="Planes y precios"
              >
                <CreditCard className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Planes</span>
              </Button>
            )}
            {/* Glossary — available to everyone */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setGlossaryOpen(true)}
              className="gap-1.5"
              data-testid="glossary-open"
              title="Glosario (Cmd+K)"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tr('nav.glossary')}</span>
            </Button>
            {/* PDF report — only for logged-in users */}
            {!IS_STATIC_SITE && session?.user && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPdfReportOpen(true)}
                className="gap-1.5"
                title={tr('reports.title')}
              >
                <FileText className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{tr('nav.reports')}</span>
              </Button>
            )}
            <a
              href="https://github.com/PillB/pyarcana"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <Github className="h-4 w-4" />
              <span className="hidden sm:inline">{tr('nav.repository')}</span>
            </a>
            <ThemeToggle mounted={mounted} theme={theme} setTheme={setTheme} />
            <LanguageToggle />
            <AccountButton />
            {UserMenu && <UserMenu onOpenAuth={() => handleOpenAuth('login')} />}
          </div>
        </header>

        {/* Content area */}
        {/*
          The view is swapped the moment it changes; only the entrance is
          animated. This used to sit in <AnimatePresence mode="wait">, which
          mounts the next view only after the old one has finished animating
          out -- and that animation needs requestAnimationFrame. A background
          tab, a hidden preview pane or an embedded webview runs no frames, so
          there "Proyectos" set #capstones and the landing stayed for good.
          The animation is decoration; which view is on screen is state.

          The first view does not animate in. framer-motion writes `initial`
          into the server HTML, so the prerendered landing used to ship at
          opacity 0: blank without JavaScript, blank until hydration plus a
          frame, and not counted for LCP until then (Chrome ignores opacity-0
          paints). Until the page has settled, riseIn() gives initial={false},
          which mounts at the `animate` values. Every view's own entrances
          follow the same flag, so a view restored from the hash (#capstones,
          #S05) mounts at rest with its contents, not only its wrapper.
        */}
        <main className="flex-1" data-animate-view-changes={animateViewChanges}>
          <motion.div
            key={view + (activeSectionId || '')}
            initial={riseIn(animateViewChanges, 8)}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {view === 'home' && (
              <Dashboard
                animateEntrance={animateViewChanges}
                meta={COURSE_META}
                sections={COURSE_SECTIONS}
                onSelectSection={handleSelectSection}
                onOpenAuth={handleOpenAuth}
              />
            )}
            {view === 'resources' && (
              <ResourcesPage
                animateEntrance={animateViewChanges}
                sections={COURSE_SECTIONS.map((s) => ({
                  id: s.id,
                  index: s.index,
                  title: s.title,
                  shortTitle: s.shortTitle,
                  resources: s.resources,
                }))}
              />
            )}
            {!IS_STATIC_SITE && view === 'admin' && <AdminDashboard />}
            {view === 'session0' && <SetupIntro onContinue={() => handleSelectSection('S01')} />}
            {view === 'webtrack' && <WebTrackView />}
            {view === 'familiarity' && <FamiliarityDashboard animateEntrance={animateViewChanges} />}
            {view === 'capstones' && (
              <CapstonesPage animateEntrance={animateViewChanges} onOpenSection={handleSelectSection} />
            )}
            {!IS_STATIC_SITE && view === 'pricing' && (
              <PricingPage
                isAuthenticated={!!session?.user}
                onOpenAuth={() => handleOpenAuth('login')}
                onSelectPlan={async (planCode, cycle, country) => {
                  try {
                    const res = await fetch('/api/subscription/checkout', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ planCode, billingCycle: cycle, country }),
                    })
                    const data = await res.json()
                    if (data.redirectUrl) {
                      window.location.hash = data.redirectUrl.replace('/#', '')
                      setView('section')
                    }
                  } catch {
                    // silent fail in test mode
                  }
                }}
              />
            )}
            {view === 'section' && activeSection && (
              <>
                <EntitlementGate sectionIndex={activeSection.index} sectionId={activeSection.id} onSelectSection={handleSelectSection}>
                  <SectionView
                    animateEntrance={animateViewChanges}
                    section={activeSection}
                    activeSubStep={activeSubStep}
                    onActiveSubStepChange={setActiveSubStep}
                    sections={COURSE_SECTIONS}
                    position={activeIndex}
                    onSelectSection={handleSelectSection}
                    onOpenAuth={() => handleOpenAuth('login')}
                  />
                </EntitlementGate>
                <TrialSoftCard sectionIndex={activeSection.index} sectionId={activeSection.id} />
                <AdSlot key={activeSection.id} placement="section_end" sectionId={activeSection.id} />
                <AdSlot key={`rail-${activeSection.id}`} placement="rail" sectionId={activeSection.id} />
              </>
            )}
          </motion.div>
        </main>

        {/* Footer */}
        <footer className="mt-auto border-t border-border bg-muted/30 py-6">
          <div className="mx-auto max-w-6xl px-4 text-center text-xs text-muted-foreground sm:px-6 lg:px-8">
            <p>
              {tr('footer.tagline')}
            </p>
            <p className="mt-1">
              {tr('footer.method')} · interfaz es-PE, es-ES y English · lecciones en español peruano / lessons in Peruvian Spanish
            </p>
            <p className="mt-3 flex items-center justify-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRepeatTour}
                className="h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
                data-testid="tour-restart"
                title={tr('tour.restart')}
              >
                <RotateCcw className="h-3 w-3" />
                {tr('tour.restart')}
              </Button>
              <ConsentFooterLink />
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
}

function ThemeToggle({
  mounted,
  theme,
  setTheme,
}: {
  mounted: boolean
  theme: string | undefined
  setTheme: (t: string) => void
}) {
  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-9"
        data-testid="theme-toggle"
        aria-label="Cambiar tema"
      >
        <Sun className="h-4 w-4" />
      </Button>
    )
  }
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="h-9 w-9"
      data-testid="theme-toggle"
      aria-label="Cambiar tema"
      title="Cambiar tema"
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  )
}
