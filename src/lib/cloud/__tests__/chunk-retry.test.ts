/**
 * The chunk-retry runtime, run against a fake loader.
 *
 * Correct: a failed chunk is retried at the same URL, offline it waits for `online` without
 * spending retries, and only after every retry fails online does it reload. The defect this
 * replaces retried with a query Next.js encodes into the file name (every retry a 404) and then
 * reloaded even offline.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { chunkRetryRuntime } from '@/lib/build/chunk-retry-plugin'

function harness(results: Array<'ok' | 'fail'>, onLine = true) {
  const calls: string[] = []
  const listeners: Array<() => void> = []
  let reloads = 0
  const env = {
    rt: {
      e: (id: string) => {
        calls.push(id)
        return results.shift() === 'ok' ? Promise.resolve(id) : Promise.reject(new Error('Loading chunk ' + id + ' failed'))
      },
    },
    navigator: { onLine },
    window: {
      location: { reload: () => { reloads += 1 } },
      addEventListener: (type: string, fn: () => void) => { if (type === 'online') listeners.push(fn) },
    },
  }
  const code = chunkRetryRuntime({ maxRetries: 3, baseDelayMs: 1, ensureChunk: 'rt.e' })
  new Function('rt', 'navigator', 'window', code)(env.rt, env.navigator, env.window)
  return {
    load: (id: string) => env.rt.e(id) as Promise<string>,
    calls, listeners, env,
    reloads: () => reloads,
  }
}

test('one dropped request is retried at the same chunk id and resolves', async () => {
  const h = harness(['fail', 'ok'])
  assert.equal(await h.load('2915'), '2915')
  assert.deepEqual(h.calls, ['2915', '2915'])
  assert.equal(h.reloads(), 0)
})

test('after the retries fail online it reloads once and rejects', async () => {
  const h = harness(['fail', 'fail', 'fail', 'fail'])
  await assert.rejects(h.load('2915'), /Loading chunk 2915/)
  assert.equal(h.calls.length, 4, 'one load plus 3 retries')
  assert.equal(h.reloads(), 1)
})

test('offline it waits for the connection instead of retrying or reloading', async () => {
  const h = harness(['fail', 'ok'], false)
  const pending = h.load('2915')
  await new Promise((r) => setTimeout(r, 30))
  assert.equal(h.calls.length, 1, 'retried while offline')
  assert.equal(h.reloads(), 0, 'reloaded while offline')
  h.env.navigator.onLine = true
  h.listeners.forEach((fn) => fn())
  assert.equal(await pending, '2915')
  assert.equal(h.reloads(), 0)
})

/**
 * The inline chunk guard in layout.tsx is the second path that reloads on a chunk error. Offline
 * it must wait for the connection, or a stray chunk error still swaps the course for the
 * browser's offline page. The guard is read from layout.tsx itself, so this runs the shipped code.
 */
async function runGuard(onLine: boolean) {
  const { readFileSync } = await import('node:fs')
  const src = readFileSync('src/app/layout.tsx', 'utf8')
  const match = src.match(/__html: `(\(function\(\)\{if\(typeof window==='undefined'\)return;try\{var P=\['ChunkLoadError'[\s\S]*?\}\)\(\);)`/)
  assert.ok(match, 'could not find the inline chunk guard in src/app/layout.tsx; update this test if it moved')
  const handlers: Record<string, Array<(e: unknown) => void>> = {}
  let reloads = 0
  const store = new Map<string, string>()
  const win = {
    navigator: { onLine },
    sessionStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v) } },
    location: { reload: () => { reloads += 1 } },
    addEventListener: (type: string, fn: (e: unknown) => void) => { (handlers[type] ??= []).push(fn) },
  }
  new Function('window', match[1])(win)
  const fire = (type: string, e: unknown) => (handlers[type] ?? []).splice(0).forEach((fn) => fn(e))
  return { win, fire, reloads: () => reloads }
}

test('the inline guard reloads on a chunk error online', async () => {
  const g = await runGuard(true)
  g.fire('error', { message: 'ChunkLoadError: Loading chunk 2915 failed', preventDefault() {} })
  assert.equal(g.reloads(), 1)
})

test('the inline guard waits for the connection before reloading offline', async () => {
  const g = await runGuard(false)
  g.fire('error', { message: 'ChunkLoadError: Loading chunk 2915 failed', preventDefault() {} })
  assert.equal(g.reloads(), 0, 'reloaded while offline')
  g.win.navigator.onLine = true
  g.fire('online', {})
  assert.equal(g.reloads(), 1, 'did not reload when the connection returned')
})
