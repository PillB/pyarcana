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
