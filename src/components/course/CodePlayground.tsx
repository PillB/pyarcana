'use client'

import { useState, useEffect, useRef, useCallback, useId } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Loader2, RotateCcw, Square, Terminal, CheckCircle2, XCircle, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { PYODIDE_CDN } from '@/lib/pyodide'
import { PythonRunner, RUN_TIME_LIMIT_MS, type RunHandle, type RunResult, type WorkerLike } from '@/lib/python-runner'
import { siteAsset } from '@/lib/runtime-mode'
import { resolveEditorKey } from '@/components/course/code-playground-keys'
import { readDraft, writeDraft } from '@/components/course/code-drafts'
import { describeDifference, firstDifference } from '@/components/course/code-playground-diff'

// Python runs in a Web Worker (public/python-worker.js) so a run that never ends cannot freeze the
// tab; src/lib/python-runner.ts stops it on request or after RUN_TIME_LIMIT_MS. One runner per page.
// Subresource Integrity for pyodide.js: the worker fetches it with this hash before importing it.
// Hash of the exact bytes at PYODIDE_CDN (v0.26.2). Recompute when bumping PYODIDE_VERSION:
// `curl -sL <url> | openssl dgst -sha384 -binary | openssl base64 -A`.
const PYODIDE_INTEGRITY = 'sha384-tVslJOEkg7nVRW3Y3/ReGX0NnonNrbcmt1R5qFbQXQdGa2chRkoJYHAjAsv3zoTq'

let pythonRunner: PythonRunner | null = null

function getPythonRunner(): PythonRunner {
  if (!pythonRunner) {
    pythonRunner = new PythonRunner({
      createWorker: () => new Worker(siteAsset('/python-worker.js')) as unknown as WorkerLike,
      init: { indexURL: PYODIDE_CDN, integrity: PYODIDE_INTEGRITY },
    })
  }
  return pythonRunner
}

interface CodePlaygroundProps {
  initialCode?: string
  expectedOutput?: string
  hint?: string
  title?: string
  className?: string
  /** Keeps what the learner typed when the editor is unmounted and mounted again (code-drafts.ts). */
  draftKey?: string
  /** Stable selector for Playwright max suite */
  testId?: string
}

interface OutputLine {
  type: 'stdout' | 'stderr' | 'result' | 'system'
  content: string
}

const TIME_LIMIT_S = Math.round(RUN_TIME_LIMIT_MS / 1000)

/** The editor textarea's line box (0.875rem text, line-height 1.65); the gutter uses the same. */
export const EDITOR_LINE_HEIGHT = 'calc(0.875rem * 1.65)'

/** What the learner reads after a run, one line per printed line plus a closing note. */
export function toOutputLines(result: RunResult): OutputLine[] {
  const lines: OutputLine[] = result.lines.map((l) => ({ type: l.stream, content: l.text }))
  if (result.outcome === 'error') {
    // Extract just the Python error (last line usually)
    const errLines = (result.error ?? '').split('\n').filter((l) => l.trim())
    return [...lines, { type: 'stderr', content: errLines[errLines.length - 1] || (result.error ?? '') }]
  }
  if (result.outcome === 'stopped') return [...lines, { type: 'system', content: 'Ejecución detenida.' }]
  if (result.outcome === 'timeout') {
    return [
      ...lines,
      {
        type: 'stderr',
        content: `Se detuvo después de ${TIME_LIMIT_S} s. Si tu código tiene un bucle que nunca termina (por ejemplo, while True sin break), corrígelo y vuelve a ejecutarlo.`,
      },
    ]
  }
  if (result.outcome === 'unavailable') return [{ type: 'stderr', content: result.error ?? 'Python no está disponible.' }]
  return lines.length > 0 ? lines : [{ type: 'system', content: '✓ Código ejecutado (sin output)' }]
}

/** Compared with the expected output only when the run finished; a stopped run gets no verdict. */
export function verdict(result: RunResult, lines: OutputLine[], expectedOutput?: string): boolean | null {
  if (!expectedOutput) return null
  // One normalization for the verdict and the diagnostic (firstDifference), so a failed verdict always
  // has a first differing line to show. Trailing spaces on a line are invisible and are not a mistake.
  if (result.outcome === 'ok') return firstDifference(expectedOutput, stdoutOf(lines)) === null
  return result.outcome === 'error' ? false : null
}

/** What to read under a wrong verdict: the first differing line, or where an error stopped the run. */
export function mismatchNote(result: RunResult, lines: OutputLine[], expectedOutput?: string): string | null {
  if (!expectedOutput) return null
  if (result.outcome === 'error') return 'Tu código se detuvo con un error antes de terminar: lee la última línea en rojo de la salida.'
  if (result.outcome !== 'ok') return null
  const d = firstDifference(expectedOutput, stdoutOf(lines))
  return d ? describeDifference(d) : null
}

function stdoutOf(lines: OutputLine[]): string {
  return lines
    .filter((l) => l.type === 'stdout')
    .map((l) => l.content)
    .join('\n')
    .trim()
}

export function CodePlayground({
  initialCode = '',
  expectedOutput,
  hint,
  title = 'Editor interactivo',
  className,
  draftKey,
  testId,
}: CodePlaygroundProps) {
  const [code, setCode] = useState(() => readDraft(draftKey) ?? initialCode)
  const [output, setOutput] = useState<OutputLine[]>([])
  const [loading, setLoading] = useState(false)
  const [pyodideReady, setPyodideReady] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const runHandleRef = useRef<RunHandle | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [passed, setPassed] = useState<boolean | null>(null)
  const [mismatch, setMismatch] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const escapeArmedRef = useRef(false)
  const keyboardHelpId = useId()
  const lineNumbersRef = useRef<HTMLDivElement>(null)

  useEffect(() => writeDraft(draftKey, code, initialCode), [draftKey, code, initialCode])

  useEffect(() => {
    const runner = getPythonRunner()
    // One subscription carries every load state, so a replacement worker that fails after Stop
    // reaches this editor too, not only the first load.
    const unsubscribe = runner.onStateChange((state) => {
      setPyodideReady(state.ready)
      setLoadError(state.error ?? null)
    })
    runner
      .ready()
      .then(() => setPyodideReady(true))
      .catch((err) => setLoadError(err.message || 'Error cargando Pyodide'))
    return () => {
      unsubscribe()
    }
  }, [])

  // Map Python import names to Pyodide package names.
  // Many course demos use numpy / pandas / matplotlib / sklearn — these are NOT
  // loaded automatically by Pyodide and must be loaded explicitly via loadPackage
  // before the user code runs, otherwise the demo fails with ModuleNotFoundError.
  const REQUIRED_PACKAGES: Record<string, string> = {
    numpy: 'numpy',
    pandas: 'pandas',
    matplotlib: 'matplotlib',
    sklearn: 'scikit-learn',
    scipy: 'scipy',
    sympy: 'sympy',
    networkx: 'networkx',
    PIL: 'Pillow',
    pillow: 'Pillow',
    yaml: 'pyyaml',
    requests: 'requests',
    beautifulsoup4: 'beautifulsoup4',
    bs4: 'beautifulsoup4',
    // Unvendored from Pyodide's standard library: without loadPackage, `import sqlite3` raises
    // ModuleNotFoundError in the browser (S12, S28, S29 theory examples; live test 2026-12-25).
    sqlite3: 'sqlite3',
    jinja2: 'jinja2',
  }

  const detectRequiredPackages = (src: string): string[] => {
    const needed = new Set<string>()
    for (const [importName, packageName] of Object.entries(REQUIRED_PACKAGES)) {
      // Match `import <name>` or `from <name> import ...` at the start of a line.
      // The character after <name> can be: whitespace, comma, end-of-line (for
      // `import numpy` or `import numpy as np`), or a dot (for
      // `import matplotlib.pyplot` or `from sklearn.linear_model import ...`).
      const importRegex = new RegExp(
        `^\\s*(?:from\\s+${importName}(?:\\.|\\s|,|$)|import\\s+${importName}(?:\\.|\\s|,|$))`,
        'm',
      )
      if (importRegex.test(src)) {
        needed.add(packageName)
      }
    }
    return Array.from(needed)
  }

  const runCode = useCallback(async () => {
    // After a failed load, Run tries again: ready() starts a fresh worker.
    if (!pyodideReady && !loadError) return
    setLoading(true)
    setOutput([])
    setPassed(null)
    setMismatch(null)

    // Auto-load any third-party packages the student's code imports.
    // This keeps the educational code clean (no `import micropip` boilerplate
    // at the top of every demo) while still making numpy/pandas/sklearn work.
    const packages = detectRequiredPackages(code)
    const handle = getPythonRunner().start(code, packages, (stage) => {
      // The loading notice shows while packages load and is dropped before the run, so the
      // expected-output check still passes.
      setOutput(stage === 'packages' ? [{ type: 'system', content: `Cargando paquetes: ${packages.join(', ')} (primera vez ~5-15s)...` }] : [])
    })
    runHandleRef.current = handle
    const result = await handle.result
    runHandleRef.current = null
    const lines = toOutputLines(result)
    setOutput(lines)
    setPassed(verdict(result, lines, expectedOutput))
    setMismatch(mismatchNote(result, lines, expectedOutput))
    setLoading(false)
  }, [code, pyodideReady, loadError, expectedOutput])

  // Stops this editor's own run, queued or active, never another editor's.
  const stopRun = () => runHandleRef.current?.cancel()

  const reset = () => {
    setCode(initialCode)
    setOutput([])
    setPassed(null)
    setMismatch(null)
    setShowHint(false)
  }

  // Sync line numbers with scroll
  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop
    }
  }

  // Tab inserts four spaces; Shift+Tab, or Escape then Tab, leaves the editor (code-playground-keys.ts).
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const { action, escapeArmed } = resolveEditorKey(e.key, e.shiftKey, escapeArmedRef.current)
    escapeArmedRef.current = escapeArmed
    if (action !== 'indent') return
    e.preventDefault()
    const start = e.currentTarget.selectionStart
    const end = e.currentTarget.selectionEnd
    const newCode = code.substring(0, start) + '    ' + code.substring(end)
    setCode(newCode)
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 4
      }
    }, 0)
  }

  const lineCount = code.split('\n').length

  return (
    <div
      className={cn('group relative overflow-hidden rounded-xl border border-border/60 shadow-card', className)}
      data-testid={testId || 'code-playground'}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 bg-muted/40 px-4 py-2">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <Terminal className="h-3.5 w-3.5" />
          <span>{title}</span>
          {pyodideReady && (
            <span className="flex items-center gap-1 rounded-full bg-green-500/10 px-2 py-0.5 text-[10px] text-green-800 dark:text-green-300">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
              Python listo
            </span>
          )}
          {loading && (
            <span className="flex items-center gap-1 text-[10px] text-amber-700 dark:text-amber-300">
              <Loader2 className="h-3 w-3 animate-spin" />
              Ejecutando...
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={reset}
            className="h-7 gap-1 px-2 text-xs"
            data-testid={testId ? `${testId}-reset` : 'playground-reset'}
          >
            <RotateCcw className="h-3 w-3" />
            Reiniciar
          </Button>
          {loading ? (
            <Button
              variant="destructive"
              size="sm"
              onClick={stopRun}
              className="h-7 gap-1 px-3 text-xs"
              data-testid={testId ? `${testId}-stop` : 'playground-stop'}
            >
              <Square className="h-3 w-3" />
              Detener
            </Button>
          ) : (
            <Button
              variant="default"
              size="sm"
              onClick={runCode}
              disabled={!pyodideReady && !loadError}
              className="h-7 gap-1 px-3 text-xs"
              data-testid={testId ? `${testId}-run` : 'playground-run'}
            >
              <Play className="h-3 w-3" />
              Ejecutar
            </Button>
          )}
        </div>
      </div>

      {/* Load error */}
      {loadError && (
        <div className="border-b border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
          ⚠️ No se pudo cargar el editor Python (Pyodide). Verifica tu conexión. Las imágenes del curso siguen funcionando.
          <details className="mt-1 text-[10px] opacity-70">
            <summary>Detalles técnicos</summary>
            {loadError}
          </details>
        </div>
      )}

      {/* Editor area — shared dark code pane tokens for AA contrast */}
      <div className="code-block code-block-dark flex">
        {/* Line numbers */}
        <div
          ref={lineNumbersRef}
          className="code-tok-line-num select-none overflow-hidden py-4 pl-3 pr-2 text-right text-xs"
          style={{ minWidth: '3rem' }}
        >
          {Array.from({ length: lineCount }, (_, i) => (
            // Same line box as the editor's 0.875rem × 1.65, or the numbers drift off their lines (M5).
            <div key={i} style={{ height: EDITOR_LINE_HEIGHT, lineHeight: EDITOR_LINE_HEIGHT }}>
              {i + 1}
            </div>
          ))}
        </div>
        {/* Code textarea */}
        <textarea
          data-initial-code={initialCode}
          aria-label="Editor de código Python"
          aria-describedby={keyboardHelpId}
          ref={textareaRef}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          className="code-block flex-1 resize-none bg-transparent py-4 pl-2 pr-4 text-[0.875rem] leading-[1.65] text-[var(--code-fg)] outline-none"
          style={{ fontFamily: 'var(--font-geist-mono), monospace', tabSize: 4, minHeight: '120px' }}
        />
        <span id={keyboardHelpId} className="sr-only">
          Tab inserta cuatro espacios. Para salir del editor con el teclado, usa Mayús+Tab, o pulsa Escape y luego Tab.
        </span>
      </div>

      {/* Output area */}
      <div className="border-t border-border/60 bg-muted/20">
        <div className="px-4 py-1.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
          Salida
        </div>
        <div className="code-block code-block-dark min-h-[60px] overflow-x-auto p-4">
          {output.length === 0 ? (
            <span className="code-tok-line-num">
              {pyodideReady ? 'Presiona Ejecutar para correr tu código...' : 'Cargando Python...'}
            </span>
          ) : (
            output.map((line, i) => (
              <div
                key={i}
                className={cn(
                  'whitespace-pre-wrap',
                  line.type === 'stderr' && 'text-red-400',
                  line.type === 'stdout' && 'text-[var(--code-fg)]',
                  line.type === 'system' && 'text-green-400',
                  line.type === 'result' && 'text-blue-400'
                )}
              >
                {line.content}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Result indicator */}
      <AnimatePresence>
        {passed !== null && expectedOutput && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={cn(
              'flex items-center gap-2 px-4 py-2 text-sm font-medium',
              passed ? 'bg-green-500/10 text-green-700 dark:text-green-300' : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
            )}
          >
            {passed ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                ¡Correcto! La salida coincide con la esperada.
              </>
            ) : (
              <span className="flex flex-col gap-0.5">
                <span className="flex items-center gap-2">
                  <XCircle className="h-4 w-4" />
                  La salida no coincide con la esperada. Revisa tu código.
                </span>
                {mismatch && <span className="text-xs font-normal" data-testid={testId ? `${testId}-mismatch` : 'playground-mismatch'}>{mismatch}</span>}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint */}
      {hint && (
        <div className="border-t border-border/60 bg-violet-500/5 px-4 py-2">
          <button
            onClick={() => setShowHint(!showHint)}
            className="flex items-center gap-1.5 text-xs font-medium text-violet-600 hover:underline"
          >
            <Zap className="h-3 w-3" />
            {showHint ? 'Ocultar pista' : 'Ver pista'}
          </button>
          {showHint && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-1 text-xs text-foreground/70"
            >
              {hint}
            </motion.p>
          )}
        </div>
      )}
    </div>
  )
}
