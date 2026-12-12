/**
 * Worker request budget (Cloudflare Workers Free: 100,000 requests a day, exceeded 2026-12-11).
 * Static pages are free; every /api/* call counts. These tests pin the two per-page-load requests
 * that a visitor who never signed in no longer sends, and fail if either comes back:
 * - GET /v1/me is sent only when the signed-in hint cookie or a cached signed-in payload says the
 *   browser may be signed in (session-hint.ts, set by workers/billing/src/http.mjs);
 * - GET /v1/experiments is shared by every page load in a tab for 15 minutes (measurement.ts).
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { SIGNED_IN_HINT_COOKIE, apiIsSameOrigin, hasSignedInHint, shouldAskForSession } from '@/lib/cloud/session-hint'
import { EXPERIMENTS_CACHE_KEY, EXPERIMENTS_CACHE_MS, Measurement, type MeasurementContext } from '@/lib/cloud/measurement'
import type { ApiClient, ApiResult } from '@/lib/cloud/api'
import { createMemoryStorage } from '@/lib/cloud/storage'

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8')
const PAGE = 'https://pyarcana.dev'
const ask = (cookieString: string, cachedSignedIn = false, apiBaseUrl = '/api') =>
  shouldAskForSession({ cookieString, cachedSignedIn, apiBaseUrl, pageOrigin: PAGE })

test('a visitor who never signed in sends no GET /v1/me', () => {
  assert.equal(ask(''), false, 'no cookies, nothing cached: the page knows the visitor is signed out')
  assert.equal(ask('pyarcana-consent=1; theme=dark'), false, 'unrelated cookies change nothing')
  assert.equal(ask(`${SIGNED_IN_HINT_COOKIE}=`), false, 'a cleared hint (empty value) is not a sign-in')
  assert.equal(ask(`x${SIGNED_IN_HINT_COOKIE}=1; ${SIGNED_IN_HINT_COOKIE}_old=1`), false, 'only the exact cookie name counts')
})

test('a browser that may be signed in still asks', () => {
  assert.equal(ask(`theme=dark; ${SIGNED_IN_HINT_COOKIE}=1`), true, 'the hint set at sign-in')
  assert.equal(ask('', true), true, 'a session from before the hint existed: the cached payload asks, and its answer sets the hint')
  assert.equal(ask('', false, 'https://api.example.test'), true, 'an API on another origin: its cookies are unreadable here, so always ask')
  assert.equal(shouldAskForSession({ cookieString: '', cachedSignedIn: false, apiBaseUrl: '/api', pageOrigin: PAGE, alwaysAsk: true }), true,
    'the account page asks with no hint and no cache, so a session from before the hint can be recovered there')
})

test('drift: the account and pricing pages always ask; the course page does not', () => {
  for (const page of ['src/components/account/AccountPage.tsx', 'src/components/account/PreciosPage.tsx']) {
    assert.match(read(page), /<CloudSync alwaysAsk \/>/, `${page} must always look the session up: it is where a signed-out-looking learner recovers it`)
  }
  assert.match(read('src/app/page.tsx'), /<CloudSync \/>/, 'the course page keeps the request saving')
})

test('apiIsSameOrigin reads relative and absolute bases', () => {
  assert.equal(apiIsSameOrigin('/api', PAGE), true)
  assert.equal(apiIsSameOrigin('https://pyarcana.dev/api', PAGE), true)
  assert.equal(apiIsSameOrigin('https://billing.pyarcana.dev', PAGE), false)
  assert.equal(apiIsSameOrigin('https://[bad', PAGE), false, 'an unparsable base asks rather than guessing')
})

test('drift: the page reads the cookie the worker writes, and the course page goes through the check', () => {
  const worker = read('workers/billing/src/http.mjs')
  assert.match(worker, new RegExp(`SIGNED_IN_HINT_COOKIE = "${SIGNED_IN_HINT_COOKIE}"`), 'worker and page must agree on the hint cookie name')
  const writer = /export function signedInHintCookie\([\s\S]*?\n}/.exec(worker)
  assert.ok(writer, 'signedInHintCookie() not found in workers/billing/src/http.mjs: update this test to the new writer')
  assert.doesNotMatch(writer[0], /HttpOnly/, 'the hint must stay readable by the page')
  const page = read('src/components/account/CloudSync.tsx')
  assert.match(page, /shouldAskForSession\(/)
  assert.doesNotMatch(page, /\)\) void refreshMe\(\)/, 'an unconditional GET /v1/me on every page load is back')
})

// --- the experiments list, shared across page loads in one tab ---------------------------------------

const EXP = { experiments: [{ key: 'ads_house_v1', arms: ['none', 'house'], weights: [1, 1], surface: 'ad_slot' }] }
const ctx = (): MeasurementContext => ({
  canMeasure: false, signals: { gpc: false, dnt: false }, webdriver: false, allowAutomation: false, qaMode: false,
  isAdmin: false, isTester: false, access: 'free',
})

function fakeApi(answer: () => ApiResult<Record<string, unknown>>) {
  const gets: string[] = []
  const api = {
    get: async (path: string) => (gets.push(path), answer()),
    post: async () => ({ ok: true, status: 200, data: {} }),
  } as unknown as ApiClient
  return { api, gets }
}

const ok = (): ApiResult<Record<string, unknown>> => ({ ok: true, status: 200, data: EXP as unknown as Record<string, unknown> })

/** One page load: a fresh Measurement over the tab's storage. */
function pageLoad(api: ApiClient, tab: ReturnType<typeof createMemoryStorage>, now: number) {
  return new Measurement({ api, storage: createMemoryStorage(), context: ctx, search: () => '', listCache: tab, now: () => now })
}

test('page loads in one tab share one GET /v1/experiments for 15 minutes, then ask again', async () => {
  const tab = createMemoryStorage()
  const { api, gets } = fakeApi(ok)
  const t0 = 1_800_000_000_000
  for (const t of [t0, t0 + 60_000, t0 + EXPERIMENTS_CACHE_MS - 1]) {
    assert.equal((await pageLoad(api, tab, t).experiments()).length, 1)
  }
  assert.equal(gets.length, 1, 'three page loads within the window, one request')
  assert.equal((await pageLoad(api, tab, t0 + EXPERIMENTS_CACHE_MS).experiments()).length, 1)
  assert.equal(gets.length, 2, 'the list is fetched again once the window ends, so a stopped experiment does stop')
})

test('a failed or clock-skewed list is not trusted from the cache', async () => {
  const tab = createMemoryStorage()
  const failing = fakeApi(() => ({ ok: false, status: 429, error: 'rate_limited' }) as unknown as ApiResult<Record<string, unknown>>)
  assert.deepEqual(await pageLoad(failing.api, tab, 1000).experiments(), [])
  assert.equal(tab.getItem(EXPERIMENTS_CACHE_KEY), null, 'a refused request leaves nothing cached, so the next load retries')
  const future = createMemoryStorage({ [EXPERIMENTS_CACHE_KEY]: JSON.stringify({ at: 10_000, data: EXP }) })
  const { api, gets } = fakeApi(ok)
  await pageLoad(api, future, 5000).experiments()
  assert.equal(gets.length, 1, 'an entry stamped in the future is ignored')
})

test('without a tab cache (storage blocked) every page load still gets the list', async () => {
  const { api, gets } = fakeApi(ok)
  const m = new Measurement({ api, storage: null, context: ctx, search: () => '' })
  assert.equal((await m.experiments()).length, 1)
  assert.equal((await m.experiments()).length, 1)
  assert.equal(gets.length, 1, 'one request per page load, as before')
})

test('robots.txt keeps every named crawler off /api/', () => {
  const blocks = read('public/robots.txt').split(/\n(?=User-agent:)/).filter((b) => b.startsWith('User-agent:'))
  assert.ok(blocks.length >= 1, 'no User-agent block found in public/robots.txt')
  for (const block of blocks) {
    const agent = block.split('\n')[0]
    assert.match(block, /^Disallow: \/api\/$/m, `${agent} may crawl /api/: each crawler obeys only its own block, so the line goes in every block`)
  }
})

test('the cookies text names the signed-in hint in every language', () => {
  // Read as text: importing the i18n module pulls in the UI store.
  const bodies = read('src/lib/i18n.ts').split('\n').filter((l) => l.trim().startsWith("'legalc.session.body':"))
  assert.equal(bodies.length, 3, 'expected one legalc.session.body per language (es-PE, es-ES, en)')
  for (const line of bodies) {
    assert.ok(line.includes(SIGNED_IN_HINT_COOKIE), `the legal page must disclose every cookie the server sets: ${line.trim().slice(0, 80)}`)
  }
})
