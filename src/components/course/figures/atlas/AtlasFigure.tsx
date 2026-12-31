'use client'

import { useEffect, useId, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Eye, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t, useI18n, type Language } from '@/lib/i18n'
import { DeviceFrame } from '../../DeviceFrame'
import { InlineField } from '../../RichText'
import { ATLAS_LOADERS } from './loaders'
import type { AtlasDrawing, AtlasPlacement } from './types'

/**
 * One atlas V5 figure: the owner's chosen drawing in a computer window or on a sheet, revealed
 * one step or one part at a time.
 *
 * Nothing plays by itself. Each press shows the next step (a stepped figure) or adds the next
 * part (a drawing split along its empty gutters, see scripts/build_atlas_figures.py), so a
 * newcomer meets one idea at a time and decides when to move on. «Ver todo» is always there for
 * whoever wants the whole picture at once. Hidden parts keep their space, so the figure never
 * jumps. Reduced motion: the global rule in globals.css cuts the CSS fade, and the Motion step
 * transition is set to zero here.
 *
 * The SVG markup is injected as markup. It comes only from the committed generated files, which
 * the generator and atlas-figures.test.ts check for scripts, handlers and external references.
 */
function fill(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce((s, [k, v]) => s.split(`{${k}}`).join(String(v)), template)
}

function useDrawing(p: AtlasPlacement): AtlasDrawing | null {
  const [drawing, setDrawing] = useState<AtlasDrawing | null>(null)
  useEffect(() => {
    let live = true
    ATLAS_LOADERS[p.section]?.().then((m) => {
      if (live) setDrawing(m.default[p.id] ?? null)
    })
    return () => {
      live = false
    }
  }, [p.section, p.id])
  return drawing
}

// The canvas contract of Figure.tsx (FIG): 560 wide, never narrower than 460. Repeated here
// rather than imported, because Figure.tsx imports this file.
const CANVAS = 560
const SVG_STYLE = { width: '100%', minWidth: 460, maxWidth: CANVAS, height: 'auto' } as const

/** How a drawing is announced: its title as the name, the long description by reference. */
export type Label = { name: string; desc: string }

function Svg({ viewBox, label, markup }: { viewBox: string; label: Label; markup: string }) {
  return (
    <svg
      role="img"
      aria-label={label.name}
      aria-describedby={label.desc}
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      style={SVG_STYLE}
      className="mx-auto block"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  )
}

const BUTTON =
  'inline-flex min-h-11 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-[13px] font-medium hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40'

function PartsDrawing({ drawing, label, lang }: { drawing: Extract<AtlasDrawing, { kind: 'parts' }>; label: Label; lang: Language }) {
  const total = drawing.parts.length
  const [shown, setShown] = useState(1)
  const groups = drawing.parts
    .map((part, i) => `<g class="atlas-part" data-shown="${i < shown}">${part}</g>`)
    .join('')
  const all = shown >= total
  return (
    <>
      <Svg viewBox={drawing.viewBox} label={label} markup={drawing.base + groups} />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {all ? (
          <button type="button" className={BUTTON} onClick={() => setShown(1)} data-testid="atlas-parts-again">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t('figure.parts.again', lang)}
          </button>
        ) : (
          <>
            <button type="button" className={BUTTON} onClick={() => setShown((n) => n + 1)} data-testid="atlas-parts-next">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
              {t('figure.parts.next', lang)}
            </button>
            <button type="button" className={BUTTON} onClick={() => setShown(total)} data-testid="atlas-parts-all">
              <Eye className="h-4 w-4" aria-hidden="true" />
              {t('figure.parts.all', lang)}
            </button>
          </>
        )}
        <span className="text-[13px] text-muted-foreground" role="status" data-testid="atlas-parts-position">
          {fill(t('figure.parts.position', lang), { n: shown, total })}
        </span>
      </div>
    </>
  )
}

function StepDots({ total, step, go, lang }: { total: number; step: number; go: (n: number) => void; lang: Language }) {
  return (
    <div className="flex items-center">
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => go(i)}
          aria-label={fill(t('figure.steps.go', lang), { n: i + 1 })}
          aria-current={i === step ? 'step' : undefined}
          className="flex h-11 w-7 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className={cn('h-2.5 w-2.5 rounded-full', i === step ? 'bg-foreground' : 'bg-muted-foreground/40')} />
        </button>
      ))}
    </div>
  )
}

function StepsDrawing({ drawing, label, lang }: { drawing: Extract<AtlasDrawing, { kind: 'steps' }>; label: Label; lang: Language }) {
  const [step, setStep] = useState(0)
  const reduced = useReducedMotion()
  const total = drawing.steps.length
  const current = drawing.steps[step]
  return (
    <>
      {/* mode="wait": one step in the DOM at a time, so step frames never share marker ids. */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          initial={reduced ? false : { opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? { opacity: 1 } : { opacity: 0, x: -16 }}
          transition={reduced ? { duration: 0 } : { duration: 0.25 }}
        >
          <Svg viewBox={current.viewBox} label={label} markup={current.svg} />
        </motion.div>
      </AnimatePresence>
      <p className="mt-3 text-[14px] leading-relaxed" aria-live="polite" data-testid="atlas-step-text">
        {current.text}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" className={BUTTON} disabled={step === 0} onClick={() => setStep(step - 1)} data-testid="atlas-step-prev">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          {t('figure.steps.prev', lang)}
        </button>
        <StepDots total={total} step={step} go={setStep} lang={lang} />
        {step < total - 1 ? (
          <button type="button" className={BUTTON} onClick={() => setStep(step + 1)} data-testid="atlas-step-next">
            {t('figure.steps.next', lang)}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button type="button" className={BUTTON} onClick={() => setStep(0)} data-testid="atlas-step-restart">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t('figure.steps.restart', lang)}
          </button>
        )}
      </div>
    </>
  )
}

export function Drawing({ drawing, p, label, lang }: { drawing: AtlasDrawing | null; p: AtlasPlacement; label: Label; lang: Language }) {
  if (!drawing) {
    return (
      <div
        role="status"
        style={{ aspectRatio: `${CANVAS} / ${p.height}`, maxWidth: CANVAS }}
        className="mx-auto flex w-full items-center justify-center rounded-md bg-muted/40 text-[13px] text-muted-foreground"
      >
        {t('figure.loading', lang)}
      </div>
    )
  }
  if (drawing.kind === 'steps') return <StepsDrawing drawing={drawing} label={label} lang={lang} />
  if (drawing.kind === 'parts') return <PartsDrawing drawing={drawing} label={label} lang={lang} />
  return <Svg viewBox={drawing.viewBox} label={label} markup={drawing.svg} />
}

export function AtlasFigure({ placement }: { placement: AtlasPlacement }) {
  const lang = useI18n((s) => s.lang)
  const drawing = useDrawing(placement)
  // The long description is read once, by reference from the drawing. It used to be both the
  // drawing's aria-label and this paragraph, so a screen reader read it twice.
  const desc = `${useId()}-desc`
  const label = { name: placement.title, desc }
  return (
    <figure
      data-testid="course-figure"
      data-figure-id={placement.id}
      data-atlas={placement.kind}
      data-frame-kind={placement.frame}
      className="my-5"
    >
      <DeviceFrame kind={placement.frame} title={placement.title}>
        <Drawing drawing={drawing} p={placement} label={label} lang={lang} />
      </DeviceFrame>
      <figcaption className="mt-3 text-[13px] leading-relaxed text-muted-foreground"><InlineField text={placement.caption} /></figcaption>
      <p id={desc} className="sr-only" data-testid="atlas-description">
        <InlineField text={placement.alt} />
      </p>
    </figure>
  )
}
