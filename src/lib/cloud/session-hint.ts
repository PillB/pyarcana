/**
 * Whether a page load should ask the worker who is signed in (GET /v1/me).
 *
 * Every Worker request counts toward Cloudflare's daily request allowance (100,000 on the Free
 * plan, exceeded on 2026-12-11), while the static pages themselves are free. Before this check,
 * every visitor's every page load sent GET /v1/me, although most visitors never signed in.
 *
 * The worker now sets a second cookie, `__Host-pa_signed_in=1`, next to the HttpOnly session
 * cookie, with the same lifetime, and clears both together (workers/billing/src/http.mjs). It holds
 * no secret: it only tells the page that asking is worth a request. The page asks when:
 * - the hint is present (signed in on this browser), or
 * - a signed-in payload is cached from an earlier load (a session from before the hint existed;
 *   the answer to that request sets the hint), or
 * - the API is on another origin, where the page cannot read the worker's cookies at all.
 *
 * The account and pricing pages always ask (`alwaysAsk`): they are where a learner goes to see or
 * change their account, and their answer sets the hint for the course pages.
 *
 * Trade-off, stated: a session started before the hint existed, on a browser whose site storage was
 * cleared while its cookies were kept, shows as signed out on course pages until the account or
 * pricing page, or a new sign-in, sets the hint.
 */
export const SIGNED_IN_HINT_COOKIE = '__Host-pa_signed_in'

/** True when `cookieString` (document.cookie) carries a live signed-in hint. */
export function hasSignedInHint(cookieString: string): boolean {
  return cookieString.split(';').some((part) => {
    const [name, ...rest] = part.trim().split('=')
    return name === SIGNED_IN_HINT_COOKIE && rest.join('=') !== ''
  })
}

/** True when the API is served from the page's own origin, so its cookies are readable here. */
export function apiIsSameOrigin(apiBaseUrl: string, pageOrigin: string): boolean {
  if (!/^https?:\/\//i.test(apiBaseUrl)) return true
  try {
    return new URL(apiBaseUrl).origin === new URL(pageOrigin).origin
  } catch {
    return false
  }
}

export interface SessionHintInputs {
  cookieString: string
  cachedSignedIn: boolean
  apiBaseUrl: string
  pageOrigin: string
  /** Pages that must always know the session (account, pricing). */
  alwaysAsk?: boolean
}

/** Whether this page load should send GET /v1/me. */
export function shouldAskForSession(inputs: SessionHintInputs): boolean {
  if (inputs.alwaysAsk) return true
  if (!apiIsSameOrigin(inputs.apiBaseUrl, inputs.pageOrigin)) return true
  return inputs.cachedSignedIn || hasSignedInHint(inputs.cookieString)
}
