/**
 * Runs learner Python in a Web Worker (public/python-worker.js), so a run that never ends cannot
 * freeze the page. A run ends one of four ways: it finishes, it raises, the learner cancels it,
 * or it passes RUN_TIME_LIMIT_MS. The last two terminate the worker and start a fresh one, the only
 * way to stop Python that is busy in a loop: a worker gets no message while it computes, and
 * Pyodide's interrupt buffer needs SharedArrayBuffer, which needs cross-origin isolation (COOP and
 * COEP headers) that GitHub Pages cannot send.
 *
 * Framework-free and given its Worker factory and timers, so tests/adversarial/python-runner.test.ts
 * drives it with a fake worker that never answers, the same way the infinite loop does.
 */

/** A run longer than this is stopped. The clock starts after packages load, not before. */
export const RUN_TIME_LIMIT_MS = 30_000

export interface WorkerLike {
  postMessage(message: unknown): void
  terminate(): void
  onmessage: ((event: { data: unknown }) => void) | null
  onerror: ((event: unknown) => void) | null
}

export interface RunLine {
  stream: 'stdout' | 'stderr'
  text: string
}

export type RunOutcome = 'ok' | 'error' | 'stopped' | 'timeout' | 'unavailable'

export interface RunResult {
  outcome: RunOutcome
  lines: RunLine[]
  /** The Python error, or why the runtime is unavailable. */
  error?: string
}

export interface RunnerOptions {
  createWorker: () => WorkerLike
  init: { indexURL: string; integrity: string }
  timeLimitMs?: number
  setTimer?: (fn: () => void, ms: number) => unknown
  clearTimer?: (handle: unknown) => void
}

/** What every mounted editor is told: ready, loading, or failed to load (with why). */
export interface RunnerState {
  ready: boolean
  error?: string
}

/** One submitted run. cancel() stops this run only: a queued one never starts, an active one ends. */
export interface RunHandle {
  result: Promise<RunResult>
  cancel(): void
}

interface Request {
  cancelled: boolean
  id: number | null
}

interface ActiveRun {
  id: number
  lines: RunLine[]
  timer: unknown
  onStage?: (stage: 'packages' | 'started') => void
  resolve: (result: RunResult) => void
}

type WorkerMessage =
  | { type: 'ready' }
  | { type: 'load-error'; message: string }
  | { type: 'status'; id: number; stage: 'packages' | 'started' }
  | { type: 'line'; id: number; stream: 'stdout' | 'stderr'; text: string }
  | { type: 'done'; id: number; error?: string }

export class PythonRunner {
  private worker: WorkerLike | null = null
  private readyPromise: Promise<void> | null = null
  private settleReady: { resolve: () => void; reject: (err: Error) => void } | null = null
  private active: ActiveRun | null = null
  private nextId = 1
  private queue: Promise<unknown> = Promise.resolve()
  private failed = false
  private readonly listeners = new Set<(state: RunnerState) => void>()
  private readonly timeLimitMs: number
  private readonly setTimer: (fn: () => void, ms: number) => unknown
  private readonly clearTimer: (handle: unknown) => void

  constructor(private readonly options: RunnerOptions) {
    this.timeLimitMs = options.timeLimitMs ?? RUN_TIME_LIMIT_MS
    this.setTimer = options.setTimer ?? ((fn, ms) => setTimeout(fn, ms))
    this.clearTimer = options.clearTimer ?? ((handle) => clearTimeout(handle as ReturnType<typeof setTimeout>))
  }

  /** Resolves when a worker has Python loaded; rejects when it could not load. A later call after a
   * failure tries again with a fresh worker, so a dropped connection is not permanent. */
  ready(): Promise<void> {
    if (!this.readyPromise || this.failed) this.spawn()
    return this.readyPromise as Promise<void>
  }

  /** Every load state, including a replacement worker's failure after Stop or a timeout. */
  onStateChange(listener: (state: RunnerState) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  get running(): boolean {
    return this.active !== null
  }

  /** Runs are queued: two editors on one page never share a run's output. */
  start(code: string, packages: string[], onStage?: ActiveRun['onStage']): RunHandle {
    const request: Request = { cancelled: false, id: null }
    const result = this.queue.then(() => this.runNow(request, code, packages, onStage))
    this.queue = result.catch(() => undefined)
    return { result, cancel: () => this.cancel(request) }
  }

  run(code: string, packages: string[], onStage?: ActiveRun['onStage']): Promise<RunResult> {
    return this.start(code, packages, onStage).result
  }

  private cancel(request: Request): void {
    request.cancelled = true
    // Only the request's own run is ended; another editor's run is left alone.
    if (request.id !== null && this.active?.id === request.id) this.endActive('stopped')
  }

  private async runNow(request: Request, code: string, packages: string[], onStage?: ActiveRun['onStage']): Promise<RunResult> {
    if (request.cancelled) return { outcome: 'stopped', lines: [] }
    try {
      await this.ready()
    } catch (err) {
      return { outcome: 'unavailable', lines: [], error: (err as Error).message }
    }
    if (request.cancelled) return { outcome: 'stopped', lines: [] }
    return new Promise<RunResult>((resolve) => {
      const id = this.nextId++
      request.id = id
      this.active = { id, lines: [], timer: null, onStage, resolve }
      this.worker?.postMessage({ type: 'run', id, code, packages })
    })
  }

  private spawn(): void {
    this.readyPromise = new Promise<void>((resolve, reject) => {
      this.settleReady = { resolve, reject }
    })
    // A ready() nobody awaits must not surface as an unhandled rejection.
    this.readyPromise.catch(() => undefined)
    this.failed = false
    this.notify({ ready: false })
    const worker = this.options.createWorker()
    worker.onmessage = (event) => this.handle(worker, event.data as WorkerMessage)
    worker.onerror = () => this.handle(worker, { type: 'load-error', message: 'The Python worker failed to start' })
    this.worker = worker
    worker.postMessage({ type: 'init', ...this.options.init })
  }

  private handle(from: WorkerLike, message: WorkerMessage): void {
    if (from !== this.worker) return // a terminated worker's late message
    if (message.type === 'ready') {
      this.settleReady?.resolve()
      this.notify({ ready: true })
    } else if (message.type === 'load-error') {
      this.failed = true
      this.settleReady?.reject(new Error(message.message))
      this.notify({ ready: false, error: message.message })
      this.endActive('unavailable', message.message, false)
    } else {
      this.handleRunMessage(message)
    }
  }

  private handleRunMessage(message: Exclude<WorkerMessage, { type: 'ready' } | { type: 'load-error' }>): void {
    const run = this.active
    if (!run || message.id !== run.id) return
    if (message.type === 'line') {
      run.lines.push({ stream: message.stream, text: message.text })
    } else if (message.type === 'status') {
      if (message.stage === 'started') run.timer = this.setTimer(() => this.endActive('timeout'), this.timeLimitMs)
      run.onStage?.(message.stage)
    } else {
      this.finish(run, message.error === undefined ? { outcome: 'ok', lines: run.lines } : { outcome: 'error', lines: run.lines, error: message.error })
    }
  }

  private finish(run: ActiveRun, result: RunResult): void {
    if (run.timer !== null) this.clearTimer(run.timer)
    this.active = null
    run.resolve(result)
  }

  /** Stop and timeout: terminate the busy worker, keep what it printed, load a fresh one. */
  private endActive(outcome: 'stopped' | 'timeout' | 'unavailable', error?: string, respawn = true): void {
    const run = this.active
    if (run) this.finish(run, { outcome, lines: run.lines, error })
    if (!run || !respawn) return
    this.worker?.terminate()
    this.worker = null
    this.spawn()
  }

  private notify(state: RunnerState): void {
    for (const listener of this.listeners) listener(state)
  }
}
