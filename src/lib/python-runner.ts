/**
 * Runs learner Python in a Web Worker (public/python-worker.js), so a run that never ends cannot
 * freeze the page. A run ends one of four ways: it finishes, it raises, the learner presses Stop,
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
  private readonly listeners = new Set<(ready: boolean) => void>()
  private readonly timeLimitMs: number
  private readonly setTimer: (fn: () => void, ms: number) => unknown
  private readonly clearTimer: (handle: unknown) => void

  constructor(private readonly options: RunnerOptions) {
    this.timeLimitMs = options.timeLimitMs ?? RUN_TIME_LIMIT_MS
    this.setTimer = options.setTimer ?? ((fn, ms) => setTimeout(fn, ms))
    this.clearTimer = options.clearTimer ?? ((handle) => clearTimeout(handle as ReturnType<typeof setTimeout>))
  }

  /** Resolves when a worker has Python loaded; rejects when it could not load. */
  ready(): Promise<void> {
    if (!this.readyPromise) this.spawn()
    return this.readyPromise as Promise<void>
  }

  /** Called with true when Python is ready and with false while a fresh worker loads. */
  onReadyChange(listener: (ready: boolean) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  get running(): boolean {
    return this.active !== null
  }

  /** Runs are queued: two editors on one page never share a run's output. */
  run(code: string, packages: string[], onStage?: ActiveRun['onStage']): Promise<RunResult> {
    const next = this.queue.then(() => this.runNow(code, packages, onStage))
    this.queue = next.catch(() => undefined)
    return next
  }

  /** Ends the current run and starts loading a fresh worker. Does nothing when no run is active. */
  stop(): void {
    this.endActive('stopped')
  }

  private async runNow(code: string, packages: string[], onStage?: ActiveRun['onStage']): Promise<RunResult> {
    try {
      await this.ready()
    } catch (err) {
      return { outcome: 'unavailable', lines: [], error: (err as Error).message }
    }
    return new Promise<RunResult>((resolve) => {
      const id = this.nextId++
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
    this.notify(false)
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
      this.notify(true)
    } else if (message.type === 'load-error') {
      this.settleReady?.reject(new Error(message.message))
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

  private notify(ready: boolean): void {
    for (const listener of this.listeners) listener(ready)
  }
}
