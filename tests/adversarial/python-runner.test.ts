/**
 * Contract: a learner's run that never ends cannot freeze the page, and Stop always works.
 *
 * Live test 2026-12-25, attack A1: `while True: pass` in any editor froze the whole tab, because
 * CodePlayground ran Pyodide on the main thread. The fix (src/lib/python-runner.ts) runs Python in
 * a worker and terminates it on Stop or after RUN_TIME_LIMIT_MS. A busy worker sends nothing, so
 * the fake worker below models the infinite loop exactly: it answers `init`, then never answers
 * `run`. The source checks pin that CodePlayground no longer calls Pyodide itself, which is the
 * defect; they fail if `runPythonAsync` comes back to the component.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

import { PythonRunner, RUN_TIME_LIMIT_MS, type WorkerLike } from '../../src/lib/python-runner'

type Script = (worker: FakeWorker, message: { type: string; id?: number; code?: string }) => void

class FakeWorker implements WorkerLike {
  onmessage: ((event: { data: unknown }) => void) | null = null
  onerror: ((event: unknown) => void) | null = null
  terminated = false
  received: Array<{ type: string }> = []
  constructor(private readonly script: Script) {}
  postMessage(message: unknown): void {
    const m = message as { type: string }
    this.received.push(m)
    queueMicrotask(() => this.script(this, m))
  }
  emit(data: unknown): void {
    if (!this.terminated) this.onmessage?.({ data })
  }
  terminate(): void {
    this.terminated = true
  }
}

/** `print` lines echo; `loop` starts and then never answers, as a busy worker does. */
const python: Script = (worker, message) => {
  if (message.type === 'init') return worker.emit({ type: 'ready' })
  if (message.type !== 'run') return
  const id = message.id
  worker.emit({ type: 'status', id, stage: 'started' })
  if (message.code === 'loop') {
    worker.emit({ type: 'line', id, stream: 'stdout', text: 'before the loop' })
    return
  }
  if (message.code === 'raise') return worker.emit({ type: 'done', id, error: 'ZeroDivisionError: division by zero' })
  worker.emit({ type: 'line', id, stream: 'stdout', text: message.code })
  worker.emit({ type: 'done', id })
}

function harness(script: Script = python) {
  const workers: FakeWorker[] = []
  const timers: Array<{ fn: () => void; ms: number; cleared: boolean }> = []
  const runner = new PythonRunner({
    createWorker: () => {
      const w = new FakeWorker(script)
      workers.push(w)
      return w
    },
    init: { indexURL: 'https://cdn.example/pyodide/', integrity: 'sha384-x' },
    setTimer: (fn, ms) => {
      const t = { fn, ms, cleared: false }
      timers.push(t)
      return t
    },
    clearTimer: (t) => {
      ;(t as { cleared: boolean }).cleared = true
    },
  })
  const fireTimers = () => timers.filter((t) => !t.cleared).forEach((t) => t.fn())
  return { runner, workers, timers, fireTimers }
}

const tick = () => new Promise((r) => setTimeout(r, 0))

test('a normal run returns its output and arms no lasting timer', async () => {
  const { runner, timers } = harness()
  const result = await runner.run('print(42)', [])
  assert.deepEqual(result, { outcome: 'ok', lines: [{ stream: 'stdout', text: 'print(42)' }] })
  assert.equal(timers.length, 1)
  assert.equal(timers[0].ms, RUN_TIME_LIMIT_MS)
  assert.ok(timers[0].cleared, 'the time limit of a finished run is cleared')
})

test('a Python error comes back as an error, with the message', async () => {
  const { runner } = harness()
  const result = await runner.run('raise', [])
  assert.equal(result.outcome, 'error')
  assert.match(result.error ?? '', /ZeroDivisionError/)
})

test('Stop ends a run that never finishes, keeps what it printed, and loads a fresh worker', async () => {
  const { runner, workers } = harness()
  const handle = runner.start('loop', [])
  await tick()
  assert.equal(runner.running, true)
  handle.cancel()
  const result = await handle.result
  assert.equal(result.outcome, 'stopped')
  assert.deepEqual(result.lines, [{ stream: 'stdout', text: 'before the loop' }])
  assert.equal(workers[0].terminated, true, 'the busy worker is terminated: nothing else can stop it')
  assert.equal(workers.length, 2, 'a fresh worker is started')
  const after = await runner.run('print(1)', [])
  assert.equal(after.outcome, 'ok', 'the next run works on the fresh worker')
})

test('the time limit ends a run that never finishes, without anyone pressing Stop', async () => {
  const { runner, workers, fireTimers } = harness()
  const pending = runner.run('loop', [])
  await tick()
  fireTimers()
  const result = await pending
  assert.equal(result.outcome, 'timeout')
  assert.equal(workers[0].terminated, true)
})

test('the time limit starts after packages load, so a slow numpy download is not a timeout', async () => {
  const stages: string[] = []
  const slowPackages: Script = (worker, message) => {
    if (message.type === 'init') return worker.emit({ type: 'ready' })
    worker.emit({ type: 'status', id: message.id, stage: 'packages' })
  }
  const { runner, timers } = harness(slowPackages)
  runner.run('import numpy', ['numpy'], (stage) => stages.push(stage))
  await tick()
  assert.deepEqual(stages, ['packages'])
  assert.equal(timers.length, 0, 'no clock runs while packages load')
})

test('a stopped worker that answers late cannot write into the next run', async () => {
  const { runner, workers } = harness()
  const first = runner.start('loop', [])
  await tick()
  first.cancel()
  await first.result
  workers[0].terminated = false // as if a message was already in flight
  const next = runner.start('loop', [])
  await tick()
  assert.equal(runner.running, true)
  workers[0].emit({ type: 'line', id: 2, stream: 'stdout', text: 'stale' })
  next.cancel()
  const result = await next.result
  assert.deepEqual(result.lines, [{ stream: 'stdout', text: 'before the loop' }])
})

test('Stop on a finished run does not restart Python', async () => {
  const { runner, workers } = harness()
  const done = runner.start('print(1)', [])
  await done.result
  done.cancel()
  assert.equal(workers.length, 1)
  assert.equal(workers[0].terminated, false)
})

test('two editors running at once get their own output, in order', async () => {
  const { runner } = harness()
  const [a, b] = await Promise.all([runner.run('A', []), runner.run('B', [])])
  assert.deepEqual(a.lines.map((l) => l.text), ['A'])
  assert.deepEqual(b.lines.map((l) => l.text), ['B'])
})

test('a runtime that cannot load says so instead of hanging', async () => {
  const broken: Script = (worker, message) => {
    if (message.type === 'init') worker.emit({ type: 'load-error', message: 'pyodide.js integrity mismatch' })
  }
  const { runner } = harness(broken)
  const result = await runner.run('print(1)', [])
  assert.equal(result.outcome, 'unavailable')
  assert.match(result.error ?? '', /integrity/)
})

// Codex review on PR 237, finding 1: Stop pressed in a queued editor ended another editor's run.
test("Stop in a queued editor cancels only its own run, never the one that is running", async () => {
  const { runner, workers } = harness()
  const a = runner.start('loop', [])
  const b = runner.start('print(2)', [])
  await tick()
  b.cancel()
  assert.equal(runner.running, true, "A is still running")
  assert.equal(workers[0].terminated, false, "A's worker was not terminated")
  a.cancel()
  assert.equal((await a.result).outcome, 'stopped')
  const bResult = await b.result
  assert.equal(bResult.outcome, 'stopped')
  assert.deepEqual(bResult.lines, [], "B's cancelled code never ran")
})

// Codex review on PR 237, finding 2: a replacement worker that failed to load left every editor
// waiting forever, because only the first load's failure was reported.
test('a replacement worker that fails to load is reported to every editor, and Run retries', async () => {
  let spawns = 0
  const flaky: Script = (worker, message) => {
    if (message.type === 'init') {
      spawns += 1
      return worker.emit(spawns === 2 ? { type: 'load-error', message: 'network lost' } : { type: 'ready' })
    }
    python(worker, message)
  }
  const { runner } = harness(flaky)
  const states: Array<{ ready: boolean; error?: string }> = []
  runner.onStateChange((state) => states.push(state))
  const first = runner.start('loop', [])
  await tick()
  first.cancel()
  await first.result
  await tick()
  assert.deepEqual(states.at(-1), { ready: false, error: 'network lost' }, 'editors hear the failure')
  const retry = await runner.run('print(3)', [])
  assert.equal(retry.outcome, 'ok', 'the next Run starts a third worker instead of giving up')
  assert.equal(spawns, 3)
})

const PLAYGROUND = readFileSync(join(process.cwd(), 'src/components/course/CodePlayground.tsx'), 'utf8')
const WORKER = readFileSync(join(process.cwd(), 'public/python-worker.js'), 'utf8')

test('CodePlayground no longer runs Pyodide on the page thread', () => {
  assert.doesNotMatch(PLAYGROUND, /runPythonAsync|loadPyodide\(/, 'the defect: Python on the main thread freezes the tab')
  assert.match(PLAYGROUND, /getPythonRunner\(\)/)
  assert.match(PLAYGROUND, /runHandleRef\.current\?\.cancel\(\)/, "Stop cancels the editor's own run")
  assert.match(PLAYGROUND, /onStateChange\(/, 'every load state reaches the editor')
})

test('the worker checks pyodide.js integrity before importing it', () => {
  const fetchAt = WORKER.indexOf('integrity: message.integrity')
  const importAt = WORKER.indexOf('importScripts(url)')
  assert.ok(fetchAt > 0 && importAt > fetchAt, 'fetch with integrity must come before importScripts')
})

test('a stopped or timed-out run gets no right/wrong verdict; a finished one is compared', async () => {
  const { verdict } = await import('../../src/components/course/CodePlayground')
  const out = [{ type: 'stdout' as const, content: '42' }]
  assert.equal(verdict({ outcome: 'ok', lines: [] }, out, '42'), true)
  assert.equal(verdict({ outcome: 'ok', lines: [] }, out, '41'), false)
  assert.equal(verdict({ outcome: 'error', lines: [] }, out, '42'), false)
  assert.equal(verdict({ outcome: 'stopped', lines: [] }, out, '42'), null)
  assert.equal(verdict({ outcome: 'timeout', lines: [] }, out, '42'), null)
  assert.equal(verdict({ outcome: 'ok', lines: [] }, out, undefined), null)
})
