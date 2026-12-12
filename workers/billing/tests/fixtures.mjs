/**
 * Shared test fixtures: an env builder with a real pepper and origins, a
 * migrated D1 fake, locally generated RSA signers with a fake JWKS served
 * through an injectable fetch, and an email-capturing fake provider.
 * No network, no Workers runtime, no dependencies.
 */

import { createHash, randomBytes, webcrypto } from "node:crypto";

import { pepperBytes } from "../src/crypto.mjs";
import { migrate, resetSchemaMemo } from "../src/schema.mjs";
import { createD1 } from "./d1-fake.mjs";

/** The canonical app origin used by tests. */
export const APP_ORIGIN = "https://app.pyarcana.test";

/** API base the fake requests are addressed to. */
export const API_BASE = "https://api.pyarcana.test";

/** A fixed clock: 2027-01-15T08:00:00Z. */
export const NOW = 1800000000;

/** Test Google client id. */
export const GOOGLE_CLIENT_ID = "pyarcana-test.apps.googleusercontent.com";

/** Test Microsoft client id (a GUID, as Entra issues them). */
export const MICROSOFT_CLIENT_ID = "11111111-2222-3333-4444-555555555555";

/** The terms version sign-in must echo. */
export const TERMS_VERSION = "2026-09-28";

/** A 32-byte pepper, base64. */
export const TEST_PEPPER = Buffer.alloc(32, 0x5a).toString("base64");

/**
 * Worker env with every stage-1a var set and a fresh D1 fake.
 * @param {Object} [overrides] Fields to override (undefined deletes).
 * @returns {Object} Env bindings.
 */
export function createEnv(overrides) {
  const env = {
    DB: createD1(),
    SERVER_PEPPER: TEST_PEPPER,
    ALLOWED_ORIGINS: APP_ORIGIN,
    CANONICAL_ORIGIN: APP_ORIGIN,
    SITE_PATH: "",
    TERMS_VERSION,
    TRIAL_DAYS: "7",
    GRACE_DAYS: "7",
    SESSION_MAX_DAYS: "180",
    GOOGLE_CLIENT_ID,
    MICROSOFT_CLIENT_ID,
    EMAIL_PROVIDER: "resend",
    RESEND_API_KEY: "re_unit_test",
    EMAIL_FROM: "acceso@pyarcana.test",
    EMAIL_FROM_NAME: "PyArcana",
    EMAIL_DAILY_CAP: "90",
    ADMIN_EMAILS: "owner@gmail.com",
    // A named holder opens sign-up (config.signupOpen); tests of the closed state delete it.
    CONTROLLER_NAME: "PyArcana Test E.I.R.L."
  };
  for (const [key, value] of Object.entries(overrides || {})) {
    if (value === undefined) {
      delete env[key];
    } else {
      env[key] = value;
    }
  }
  return env;
}

/**
 * A request context over a migrated database, as the router builds it.
 * @param {Object} [overrides] Env overrides.
 * @param {number} [now] Clock.
 * @returns {Promise<Object>} `{env, db, pepper, now}`.
 */
export async function createCtx(overrides, now = NOW) {
  resetSchemaMemo();
  const env = createEnv(overrides);
  await migrate(env.DB);
  return { env, db: env.DB, pepper: pepperBytes(env), now, log: () => {} };
}

/**
 * Call the worker the way the browser does: JSON body, the app Origin and
 * X-PyArcana: 1 on state-changing requests, and the session cookie if given.
 * @param {Object} env Worker env.
 * @param {string} method HTTP method.
 * @param {string} path Path and query.
 * @param {{body?: unknown, rawBody?: BodyInit, cookie?: string, origin?: string|null, csrf?: boolean,
 *          headers?: Object, hint?: boolean, now?: number, fetchImpl?: function, log?: function, routes?: Object[],
 *          providers?: Object}} [opts] Options (`routes` replaces the table; `providers` the cancel registry).
 * @returns {Promise<{status: number, body: any, headers: Headers, cookies: string[], setCookie: string|null, hintCookie: string|null, token: string|null}>} Result.
 */
export async function api(env, method, path, opts = {}) {
  const { handleRequest } = await import("../src/index.mjs");
  const { headers, body } = buildRequestParts(method, opts);
  const request = new Request(`${API_BASE}${path}`, { method, headers, body, duplex: "half" });
  const response = await handleRequest(request, env, {
    now: opts.now === undefined ? NOW : opts.now,
    fetchImpl: opts.fetchImpl,
    log: opts.log || (() => {}),
    ...(opts.routes ? { routes: opts.routes } : {}),
    ...(opts.providers ? { providers: opts.providers } : {})
  });
  return readResponse(response);
}

/**
 * Headers and body for a browser-like request.
 * @param {string} method HTTP method.
 * @param {Object} opts See api().
 * @returns {{headers: Headers, body: BodyInit|undefined}} Parts.
 */
function buildRequestParts(method, opts) {
  const headers = new Headers(opts.headers || {});
  const origin = opts.origin === undefined ? APP_ORIGIN : opts.origin;
  if (origin) {
    headers.set("Origin", origin);
  }
  if (!["GET", "HEAD", "OPTIONS"].includes(method) && opts.csrf !== false) {
    headers.set("X-PyArcana", "1");
  }
  const cookies = [];
  if (opts.cookie) {
    cookies.push(`__Host-pa_session=${opts.cookie}`);
  }
  if (opts.hint) {
    cookies.push("__Host-pa_signed_in=1");
  }
  if (cookies.length) {
    headers.set("Cookie", cookies.join("; "));
  }
  if (opts.body === undefined) {
    return { headers, body: opts.rawBody };
  }
  headers.set("content-type", "application/json");
  return { headers, body: JSON.stringify(opts.body) };
}

/**
 * Decode a worker response for assertions.
 * @param {Response} response Response.
 * @returns {Promise<{status: number, body: any, headers: Headers, cookies: string[], setCookie: string|null, hintCookie: string|null, token: string|null}>} Result.
 */
async function readResponse(response) {
  const text = await response.text();
  // Each Set-Cookie value on its own: `setCookie` is the session cookie, `hintCookie` the
  // signed-in hint, so a test about one is not confused by the other being added.
  const cookies = response.headers.getSetCookie();
  const setCookie = cookies.find((c) => c.startsWith("__Host-pa_session=")) || null;
  const hintCookie = cookies.find((c) => c.startsWith("__Host-pa_signed_in=")) || null;
  const match = setCookie ? /^__Host-pa_session=([^;]*)/.exec(setCookie) : null;
  return {
    status: response.status,
    body: text ? JSON.parse(text) : null,
    headers: response.headers,
    cookies,
    setCookie,
    hintCookie,
    token: match && match[1] ? match[1] : null
  };
}

/**
 * Encode bytes or text as unpadded base64url.
 * @param {Uint8Array|string} input Value.
 * @returns {string} base64url.
 */
export function b64url(input) {
  const buf = typeof input === "string" ? Buffer.from(input, "utf8") : Buffer.from(input);
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * An RS256 signer and the public JWK that verifies it.
 * @param {string} kid Key id.
 * @param {Object} [jwkExtra] Extra JWK members (e.g. Microsoft's `issuer`).
 * @returns {Promise<{kid: string, jwk: Object, sign: function(Object, Object=): Promise<string>}>} Signer.
 */
export async function makeSigner(kid, jwkExtra) {
  const pair = await webcrypto.subtle.generateKey(
    { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true,
    ["sign", "verify"]
  );
  const exported = await webcrypto.subtle.exportKey("jwk", pair.publicKey);
  const jwk = { kty: "RSA", n: exported.n, e: exported.e, alg: "RS256", use: "sig", kid, ...(jwkExtra || {}) };
  const sign = async (claims, headerPatch) => {
    const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT", kid, ...(headerPatch || {}) }));
    const body = b64url(JSON.stringify(claims));
    const signature = await webcrypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, Buffer.from(`${header}.${body}`));
    return `${header}.${body}.${b64url(new Uint8Array(signature))}`;
  };
  return { kid, jwk, sign };
}

/** Google's JWKS URL (as google.mjs fetches it). */
export const GOOGLE_JWKS = "https://www.googleapis.com/oauth2/v3/certs";

/** Microsoft's common-endpoint JWKS URL (as microsoft.mjs fetches it). */
export const MICROSOFT_JWKS = "https://login.microsoftonline.com/common/discovery/v2.0/keys";

/**
 * The provider nonce for a client preimage, as the browser computes it
 * (DESIGN-v3 §B): base64url(SHA-256(UTF-8 preimage)), unpadded.
 * @param {string} preimage Preimage.
 * @returns {string} Nonce.
 */
export function nonceFor(preimage) {
  return b64url(createHash("sha256").update(preimage, "utf8").digest());
}

/** A fixed 32-byte preimage (43 base64url chars) and its nonce, for verifier-level tests. */
export const NONCE_PREIMAGE = b64url(Buffer.alloc(32, 0x42));
export const NONCE = nonceFor(NONCE_PREIMAGE);

/**
 * A fresh preimage and nonce, as the client makes one per sign-in attempt.
 * @returns {{preimage: string, nonce: string}} Pair.
 */
export function freshNonce() {
  const preimage = b64url(randomBytes(32));
  return { preimage, nonce: nonceFor(preimage) };
}

/** A tenant id (GUID) for Microsoft tokens. */
export const TENANT = "72f988bf-86f1-41af-91ab-2d7cd011db47";

/**
 * A plausible Google ID token claim set.
 * @param {Object} [patch] Overrides (undefined deletes).
 * @returns {Object} Claims.
 */
export function googleClaims(patch) {
  return strip({
    iss: "https://accounts.google.com",
    aud: GOOGLE_CLIENT_ID,
    sub: "110000000000000000001",
    email: "ana.perez@gmail.com",
    email_verified: true,
    name: "Ana Pérez",
    nonce: NONCE,
    iat: NOW - 30,
    exp: NOW + 3570,
    ...(patch || {})
  });
}

/**
 * A plausible Microsoft v2 ID token claim set.
 * @param {Object} [patch] Overrides (undefined deletes).
 * @returns {Object} Claims.
 */
export function microsoftClaims(patch) {
  return strip({
    iss: `https://login.microsoftonline.com/${TENANT}/v2.0`,
    aud: MICROSOFT_CLIENT_ID,
    tid: TENANT,
    oid: "00000000-0000-0000-66f3-3332eca7ea81",
    sub: "AAAAAAAAAAAAAAAAAAAAAIkzqFVrSaSaFHy782bbtaQ",
    preferred_username: "ana@contoso.test",
    email: "ana@contoso.test",
    name: "Ana",
    ver: "2.0",
    nonce: NONCE,
    iat: NOW - 30,
    nbf: NOW - 30,
    exp: NOW + 3570,
    ...(patch || {})
  });
}

/**
 * Remove keys whose value is undefined.
 * @param {Object} object Object.
 * @returns {Object} Copy.
 */
function strip(object) {
  return Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined));
}

/**
 * Signers for Google and Microsoft plus a fake fetch serving both JWKS.
 * @returns {Promise<{google: Object, microsoft: Object, fake: Object}>} Harness.
 */
export async function createIdentityProviders() {
  const google = await makeSigner("g-k1");
  const microsoft = await makeSigner("m-k1", { issuer: "https://login.microsoftonline.com/{tenantid}/v2.0" });
  const fake = createFakeFetch({
    jwks: { [GOOGLE_JWKS]: { keys: [google.jwk] }, [MICROSOFT_JWKS]: { keys: [microsoft.jwk] } }
  });
  return { google, microsoft, fake };
}

/**
 * A fetch stand-in: serves JWKS documents by URL and records email sends.
 * @param {Object} [options] `{jwks: {url: {keys}}, emailStatus: number, emailThrows: boolean}`.
 * @returns {{fetchImpl: function, calls: Object[], emails: Object[], jwks: Object, setEmailStatus: function}} Fake.
 */
export function createFakeFetch(options) {
  const state = { emailStatus: 200, emailThrows: false, ...(options || {}) };
  const jwks = { ...(state.jwks || {}) };
  const calls = [];
  const emails = [];
  const fetchImpl = async (url, init) => {
    const href = String(url);
    calls.push({ url: href, init });
    if (jwks[href]) {
      return new Response(JSON.stringify(jwks[href]), { status: 200, headers: { "content-type": "application/json" } });
    }
    if (/api\.(resend|brevo|mailersend)\.com/.test(href)) {
      if (state.emailThrows) {
        throw new TypeError("network down");
      }
      emails.push({ url: href, init, body: JSON.parse(init.body) });
      return new Response("{}", { status: state.emailStatus });
    }
    return new Response("not found", { status: 404 });
  };
  return {
    fetchImpl,
    calls,
    emails,
    jwks,
    setEmailStatus(status) {
      state.emailStatus = status;
    },
    setEmailThrows(value) {
      state.emailThrows = value;
    }
  };
}

/**
 * A fresh, migrated env for HTTP-level tests.
 * @param {Object} [overrides] Env overrides.
 * @returns {Promise<{env: Object, ctx: Object}>} Env plus a direct-DB context at NOW.
 */
export async function createHarness(overrides) {
  resetSchemaMemo();
  const env = createEnv(overrides);
  if (env.DB) {
    await migrate(env.DB);
  }
  return { env, ctx: { env, db: env.DB, pepper: pepperBytes(env), now: NOW, log: () => {} } };
}

/**
 * The identities a seeded account gets: the caller's, else an email identity
 * for a verified address; plus, for a google/microsoft session with no
 * identity of that provider, one seeded identity (subject "seed-<method>:<email>")
 * so the session is recorded as that identity's, as a real sign-in is.
 * @param {Object} spec Caller's spec.
 * @param {string|null} email Email.
 * @param {boolean} verified Verified.
 * @param {string} method Session method.
 * @returns {Array<Array<string|null|boolean>>} [provider, subject, emailAtLink?, authoritative?] tuples.
 */
function seededIdentities(spec, email, verified, method) {
  const base = spec.identities || (verified ? [["email", email.toLowerCase()]] : []);
  if (method === "email" || base.some(([provider]) => provider === method)) {
    return base;
  }
  return base.concat([[method, `seed-${method}:${email || "none"}`]]);
}

/**
 * Defaults for seedAccount.
 * @param {Object} spec Caller's spec.
 * @returns {{now: number, email: string|null, verified: boolean, identities: Array<Array<string|null|boolean>>,
 *            signedIn: boolean, sessionAt: number, method: string}} Full spec.
 */
function accountSpec(spec) {
  const now = spec.now === undefined ? NOW : spec.now;
  const email = spec.email === undefined ? "learner@example.test" : spec.email;
  const verified = spec.verified !== false && Boolean(email);
  const method = spec.method || "email";
  return {
    now,
    email,
    verified,
    identities: seededIdentities(spec, email, verified, method),
    signedIn: spec.signedIn !== false,
    sessionAt: spec.sessionAt === undefined ? now : spec.sessionAt,
    method
  };
}

/**
 * Whether a seeded identity's provider is authoritative for its address,
 * as the worker records it (Google identities for @gmail.com; others 0).
 * @param {string} provider Provider.
 * @param {string|null} emailAtLink Address.
 * @param {boolean|undefined} override Explicit 4th tuple value.
 * @returns {boolean} Authoritative.
 */
function seededAuthority(provider, emailAtLink, override) {
  if (override !== undefined) {
    return override;
  }
  return provider === "google" && /@gmail\.com$/i.test(String(emailAtLink || ""));
}

/**
 * Seed a signed-in account straight into D1 (no provider round trip).
 * @param {Object} env Worker env (migrated).
 * @param {{email?: string|null, verified?: boolean, identities?: Array<Array<string|null|boolean>>, method?: string,
 *          signedIn?: boolean, now?: number, sessionAt?: number}} [spec] Account spec. An identity tuple is
 *          [provider, subject, emailAtLink (default: the account email), authoritative (default: as the worker)].
 * @returns {Promise<{account: Object, token: string, session: Object, identitySubject: string|null}>} Account,
 *   cookie token, and the identity subject the session was recorded under.
 */
export async function seedAccount(env, spec = {}) {
  const { createAccount, linkIdentity } = await import("../src/accounts.mjs");
  const { createSession } = await import("../src/sessions.mjs");
  const s = accountSpec(spec);
  const ctx = { env, db: env.DB, now: s.now };
  const normalized = s.verified ? s.email.toLowerCase() : null;
  const account = await createAccount(ctx, { email: s.email, emailNormalized: normalized, emailVerified: s.verified });
  for (const [provider, subject, emailAtLink, authoritative] of s.identities) {
    const address = emailAtLink === undefined ? s.email : emailAtLink;
    const emailAuthoritative = seededAuthority(provider, address, authoritative);
    await linkIdentity(ctx, { provider, subject, accountId: account.id, emailAtLink: address, emailAuthoritative });
  }
  if (s.signedIn) {
    await env.DB.prepare("UPDATE accounts SET first_signin_at = ?2 WHERE id = ?1").bind(account.id, s.now).run();
  }
  const own = s.identities.find(([provider]) => provider === s.method);
  const identitySubject = own ? own[1] : null;
  const { token, session } = await createSession({ env, db: env.DB, now: s.sessionAt }, account.id, s.method, identitySubject);
  const fresh = await env.DB.prepare("SELECT * FROM accounts WHERE id = ?1").bind(account.id).first();
  return { account: fresh, token, session, identitySubject };
}

/**
 * Run one SQL statement with bound values (test setup).
 * @param {Object} env Worker env.
 * @param {string} sqlText SQL.
 * @param {...unknown} values Bound values.
 * @returns {Promise<Object>} D1 result.
 */
export function sql(env, sqlText, ...values) {
  return env.DB.prepare(sqlText).bind(...values).run();
}

/**
 * Count rows (test assertions).
 * @param {Object} env Worker env.
 * @param {string} where `FROM ... WHERE ...` clause.
 * @param {...unknown} values Bound values.
 * @returns {Promise<number>} Count.
 */
export async function count(env, where, ...values) {
  return Number(await env.DB.prepare(`SELECT COUNT(*) AS c ${where}`).bind(...values).first("c"));
}

/** Per-table queries for accountSnapshot; each binds ?1 = account id. */
const SNAPSHOT_QUERIES = {
  account: "SELECT * FROM accounts WHERE id = ?1",
  identities: "SELECT * FROM identities WHERE account_id = ?1 ORDER BY provider, subject",
  sessions: "SELECT * FROM sessions WHERE account_id = ?1 ORDER BY id",
  roles: "SELECT * FROM account_roles WHERE account_id = ?1 ORDER BY created_at, role",
  grants: "SELECT * FROM grants WHERE account_id = ?1 ORDER BY id",
  progress: "SELECT * FROM progress WHERE account_id = ?1",
  loginCodes: "SELECT * FROM login_codes WHERE email_normalized = (SELECT email_normalized FROM accounts WHERE id = ?1) ORDER BY id",
  checkouts: "SELECT * FROM checkouts WHERE account_id = ?1 ORDER BY id",
  subscriptions: "SELECT * FROM subscriptions WHERE account_id = ?1 ORDER BY id",
  charges: "SELECT * FROM charges WHERE account_id = ?1 ORDER BY id",
  reports: "SELECT * FROM reports WHERE account_id = ?1 ORDER BY id",
  attachments: "SELECT id, report_id, mime, length(bytes) AS size FROM report_attachments WHERE report_id IN (SELECT id FROM reports WHERE account_id = ?1) ORDER BY id",
  audit: "SELECT * FROM audit_log WHERE target_account_id = ?1 ORDER BY id"
};

/**
 * Every row that belongs to one account, table by table (bystander checks:
 * a write for account A must leave account B's snapshot identical).
 * @param {Object} env Worker env.
 * @param {string} accountId Account id.
 * @returns {Promise<Object>} Rows by table.
 */
export async function accountSnapshot(env, accountId) {
  const out = {};
  for (const [name, sqlText] of Object.entries(SNAPSHOT_QUERIES)) {
    out[name] = (await env.DB.prepare(sqlText).bind(accountId).all()).results;
  }
  return out;
}

/**
 * Seed a second learner with a row in every table an account touches, so a
 * write or read scoped to someone else can be checked against it.
 * @param {Object} env Worker env (migrated).
 * @param {{issuer?: string, email?: string}} [opts] Grant issuer account id, email.
 * @returns {Promise<Object>} Seeded account plus the ids of its rows.
 */
export async function seedBystander(env, opts = {}) {
  const email = opts.email || "luis.bystander@example.test";
  const who = await seedAccount(env, { email, identities: [["email", email], ["google", "220000000000000000077", "luis.bystander@gmail.com"]] });
  const id = who.account.id;
  const ids = { report: "rep_bystander", attachment: "att_bystander", grant: "grant_bystander", checkout: "chk_bystander", subscription: "sub_bystander", charge: "ch_bystander" };
  const rows = [
    ["INSERT INTO account_roles (account_id, role, created_at, note) VALUES (?1, 'tester', ?2, 'bystander role')", id, NOW - 40],
    ["INSERT INTO progress (account_id, rev, doc, size_bytes, updated_at) VALUES (?1, 9, '{\"v\":1,\"who\":\"luis\"}', 20, ?2)", id, NOW - 9],
    ["INSERT INTO login_codes (id, email_normalized, code_hmac, created_at, expires_at) VALUES ('code_bystander', ?1, 'bystander-code-hmac', ?2, ?3)", email, NOW - 4, NOW + 800],
    ["INSERT INTO grants (id, account_id, kind, days, created_at, note, issued_by) VALUES (?1, ?2, 'gift', 10, ?3, 'regalo de Luis', ?4)", ids.grant, id, NOW - 60, opts.issuer || null],
    ["INSERT INTO checkouts (id, account_id, provider, plan, amount_minor, currency, created_at, status) VALUES (?1, ?2, 'mercadopago', 'pro_yearly', 11990, 'PEN', ?3, 'open')", ids.checkout, id, NOW - 15],
    [`INSERT INTO subscriptions (id, account_id, provider, provider_ref, plan, amount_minor, currency, status, created_at, updated_at)
      VALUES (?1, ?2, 'mercadopago', 'ref_bystander', 'pro_yearly', 11990, 'PEN', 'active', ?3, ?3)`, ids.subscription, id, NOW - 2000],
    [`INSERT INTO charges (id, provider, provider_charge_id, subscription_id, account_id, amount_minor, currency, status, approved_at, period_start, period_end, created_at, updated_at)
      VALUES (?1, 'mercadopago', ?1, ?2, ?3, 11990, 'PEN', 'approved', ?4, ?4, ?5, ?4, ?4)`, ids.charge, ids.subscription, id, NOW - 2000, NOW + 300000],
    [`INSERT INTO reports (id, created_at, updated_at, account_id, reporter_alias, source, category, status, title, client_issue_id)
      VALUES (?1, ?2, ?2, ?3, 'Luis', 'feedback', 'content', 'new', 'Informe de Luis', 'issue-bystander')`, ids.report, NOW - 25, id],
    ["INSERT INTO audit_log (actor_account_id, action, target_account_id, target_id, created_at) VALUES (NULL, 'bystander.event', ?1, 'bystander-target', ?2)", id, NOW - 70]
  ];
  for (const [sqlText, ...values] of rows) {
    await env.DB.prepare(sqlText).bind(...values).run();
  }
  const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 7, 7, 7]);
  await env.DB.prepare("INSERT INTO report_attachments (id, report_id, mime, bytes, created_at) VALUES (?1, ?2, 'image/png', ?3, ?4)").bind(ids.attachment, ids.report, png.buffer, NOW - 25).run();
  return { ...who, id, email, ids };
}
