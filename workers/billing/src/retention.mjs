/**
 * Scheduled work (wrangler.toml [triggers]).
 *
 * Daily (17 9 * * *, 04:17 in Lima) — retention sweep, in chunks of SWEEP_CHUNK rows per
 * statement, all tables in one batch per round, within SWEEP_ROWS_WRITTEN_MAX rows written (each
 * round's chunks are sized to what is left, at each table's cost per row including its index rows)
 * and the invocation's subrequest budget (what is left goes next run, logged):
 *   login_codes   deleted 1 day after expiry
 *   sessions      (the sign-in records: method and times; no IP is stored) deleted
 *                 2 years after expiry (SIGNIN_RECORD_DAYS)
 *   rate_limits   deleted 2 days after their window started
 *   checkouts     `open` for more than 7 days -> `expired`
 *   used_nonces   deleted once their token could no longer verify (exp + skew)
 *   report_attachments  (screenshots may hold personal data, and they are
 *                 the bulk of the database) deleted 90 days after their report
 *                 was closed (fixed, wontfix or duplicate; updated_at), or 180
 *                 days after it was filed, whichever comes first.
 *   reports       (the text, context and alias) deleted 1 year after the
 *                 report was closed, or 2 years after it was filed, whichever
 *                 comes first (owner decision 2026-10-04)
 *   report_verifications  deleted with their report, in the same statement window
 *   audit_log     deleted 2 years after it was written (AUDIT_DAYS)
 *   qa_sessions   deleted 1 year after the session's last activity (QA_SESSION_DAYS)
 * Daily, after it — measurement sweep (DESIGN-v3 §F/§G), chunked the same way:
 *   events, experiment_arms, experiment_bindings  deleted 180 days after
 *                 they were received / first seen / bound
 *   survey_responses  deleted 2 years (730 days) after they were given
 *   consents are kept while the account lives (deleted with it).
 * Never swept: webhook_events (Creem replay protection), trial_claims
 * (anti-abuse, stated on the privacy page), billing rows. No payment runs yet,
 * so none exist; their rule must be set before payments open (README).
 * Accounts are not deleted for inactivity: the privacy page says they MAY be
 * after 2 years without a sign-in, at the owner's discretion.
 *
 * Hourly (7 * * * *) — provider reconciliation of RECENT rows (open
 * checkouts and pending subscriptions younger than 7 days); the daily run
 * reconciles every live subscription after the sweep (reconcile.mjs).
 */

import { budgetedDb, budgetedFetch, createBudget, subrequestLimit } from "./budget.mjs";
import { pepperBytes } from "./crypto.mjs";
import { DEFAULT_PROVIDERS } from "./providers.mjs";
import { hasDb } from "./public.mjs";
import { KEEP_DAYS, utcDay } from "./usage.mjs";
import { reconcile } from "./reconcile.mjs";
import { migrate } from "./schema.mjs";

/** The daily retention cron. */
export const DAILY_CRON = "17 9 * * *";

/** The hourly reconciliation cron. */
export const HOURLY_CRON = "7 * * * *";

const DAY = 86400;

/** Screenshots of a closed report are kept this many days after it closed. */
export const CLOSED_REPORT_SCREENSHOT_DAYS = 90;

/** No screenshot is kept longer than this many days after its report was filed. */
export const REPORT_SCREENSHOT_MAX_DAYS = 180;

/** A closed report (its text) is kept this many days after it closed. */
export const CLOSED_REPORT_DAYS = 365;

/** No report is kept longer than this many days after it was filed. */
export const REPORT_MAX_DAYS = 730;

/** Sign-in records (sessions) are kept this many days after they expired. */
export const SIGNIN_RECORD_DAYS = 730;

/** Audit rows are kept this many days. */
export const AUDIT_DAYS = 730;

/** QA session summaries are kept this many days after their last activity. */
export const QA_SESSION_DAYS = 365;

const CLOSED = "status IN ('fixed', 'wontfix', 'duplicate')";

/** Rows one statement of a sweep deletes (or updates) at most. */
export const SWEEP_CHUNK = 1000;

/** Screenshots are up to 1 MB each, so they go in smaller chunks. */
export const SCREENSHOT_CHUNK = 100;

/**
 * Rows a daily run's sweeps may write (D1 counts each deleted row and each index entry it
 * removes): a fifth of the Free plan's 100,000 daily writes, so a backlog cannot spend the day's
 * budget the site needs. What is left goes next run, and the log says so.
 */
export const SWEEP_ROWS_WRITTEN_MAX = 20000;

/** Subrequests kept for reconciliation after the sweeps: its selection, one row and its stamp. */
export const RECONCILE_RESERVE = 22;

/** Rounds (batches) one sweep may run, whatever the budget. */
export const SWEEP_MAX_ROUNDS = 20;

/**
 * One chunked statement: at most `chunk` rows matching `where`, by key (rowid, or the primary
 * key of a WITHOUT ROWID table). LIMIT is a whole number the code computes, never input.
 * @param {Object} db D1 binding.
 * @param {{table: string, where: string, args: unknown[], key?: string, set?: string}} spec Spec.
 * @param {number} chunk Rows at most.
 * @returns {Object} Bound statement.
 */
function chunkStatement(db, spec, chunk) {
  const key = spec.key || "rowid";
  const pick = `(${key}) IN (SELECT ${key} FROM ${spec.table} WHERE ${spec.where} LIMIT ${chunk})`;
  const sql = spec.set ? `UPDATE ${spec.table} SET ${spec.set} WHERE ${pick}` : `DELETE FROM ${spec.table} WHERE ${pick}`;
  return db.prepare(sql).bind(...spec.args);
}

/**
 * Why a sweep stops before its next round, or "" to go on.
 * @param {Object} ctx Context (budget and the run's write tally are optional).
 * @param {number} rounds Rounds so far.
 * @returns {string} Stop reason.
 */
function sweepStop(ctx, rounds) {
  if (ctx.written && ctx.written.rows >= SWEEP_ROWS_WRITTEN_MAX) {
    return "write_budget";
  }
  if (ctx.budget && ctx.budget.left() <= RECONCILE_RESERVE) {
    return "subrequest_budget";
  }
  return rounds >= SWEEP_MAX_ROUNDS ? "round_cap" : "";
}

/** Rows written per changed row assumed for a table when its indexes cannot be read. */
export const UNKNOWN_ROW_COST = 6;

/**
 * Rows D1 writes per row a sweep changes, per table: the row itself and one per index (D1 counts
 * index writes in rows_written). Read once per run from sqlite_master, so a new index can never
 * make the estimate stale; an upper bound for an UPDATE, which only touches indexes on its column.
 * @param {{db: Object, log?: function, written: Object}} ctx Context; the result is cached on `written`.
 * @returns {Promise<Object<string, number>>} Cost per table name.
 */
async function rowCosts(ctx) {
  if (!ctx.written.costs) {
    try {
      const { results } = await ctx.db
        .prepare("SELECT tbl_name AS t, COUNT(*) AS n FROM sqlite_master WHERE type = 'index' GROUP BY tbl_name")
        .all();
      ctx.written.costs = Object.fromEntries((results || []).map((row) => [row.t, 1 + Number(row.n)]));
    } catch (error) {
      ctx.written.costs = {};
      if (ctx.log) {
        ctx.log(`sweep could not read index counts (${error && error.message}); assuming ${UNKNOWN_ROW_COST} rows written per row`);
      }
    }
  }
  return ctx.written.costs;
}

/**
 * Rows each active spec may change this round so that, at the cost each is known to have, the run
 * cannot pass SWEEP_ROWS_WRITTEN_MAX: what is left is shared equally (Codex review on PR 229, the
 * cap was checked only between rounds, so one round of several tables could overshoot it).
 * @param {Object[]} active Specs still to run.
 * @param {number} left Rows the run may still write.
 * @param {Object<string, number>} cost Rows written per row, per spec name.
 * @returns {number[]} Chunk per spec, 0 to sit this round out.
 */
function chunkSizes(active, left, cost) {
  const share = Math.floor(left / active.length);
  return active.map((spec) => Math.max(0, Math.min(spec.chunk || SWEEP_CHUNK, Math.floor(share / cost[spec.name]))));
}

/**
 * Run specs in chunked rounds, one batch per round (batch order is kept, so a child table's spec
 * listed first is cleared before its parent's in the same round). A spec is finished when a round
 * changes fewer rows than its chunk and every spec named in its `after` is finished too (a parent
 * row can only go once its children have).
 * @param {{db: Object, log?: function, budget?: Object, written?: {rows: number}}} ctx Context.
 * @param {string} label Name for the log.
 * @param {Object[]} specs Specs with `name`.
 * @returns {Promise<Object<string, number>>} Rows changed per spec name.
 */
async function sweepChunked(ctx, label, specs) {
  const counts = Object.fromEntries(specs.map((spec) => [spec.name, 0]));
  const tables = ctx.written ? await rowCosts(ctx) : {};
  // Until a round shows what a row really costs, assume the schema's upper bound.
  const cost = Object.fromEntries(specs.map((spec) => [spec.name, tables[spec.table] || UNKNOWN_ROW_COST]));
  let active = specs;
  let rounds = 0;
  let stop = "";
  while (active.length && !(stop = sweepStop(ctx, rounds))) {
    const sizes = ctx.written
      ? chunkSizes(active, SWEEP_ROWS_WRITTEN_MAX - ctx.written.rows, cost)
      : active.map((spec) => spec.chunk || SWEEP_CHUNK);
    const runs = active.map((spec, i) => ({ spec, chunk: sizes[i] })).filter((run) => run.chunk > 0);
    if (!runs.length) {
      stop = "write_budget";
      break;
    }
    const results = await ctx.db.batch(runs.map((run) => chunkStatement(ctx.db, run.spec, run.chunk)));
    rounds += 1;
    const full = new Set();
    results.forEach((result, i) => {
      const { spec, chunk } = runs[i];
      const changes = Number(result.meta.changes) || 0;
      const written = Number(result.meta.rows_written ?? changes) || 0;
      counts[spec.name] += changes;
      if (ctx.written) {
        ctx.written.rows += written;
      }
      if (changes > 0) {
        cost[spec.name] = Math.max(1, Math.ceil(written / changes));
      }
      if (changes >= chunk) {
        full.add(spec.name);
      }
    });
    // A spec that sat this round out still has rows; it stays, as does one whose children do.
    const ran = new Set(runs.map((run) => run.spec.name));
    active = active.filter((spec) => !ran.has(spec.name) || full.has(spec.name) || (spec.after || []).some((name) => full.has(name)));
  }
  if (active.length && ctx.log) {
    ctx.log(`${label} stopped by ${stop} after ${rounds} rounds with rows left in ${active.map((spec) => spec.name).join(", ")}; the next run continues`);
  }
  return counts;
}

/**
 * Delete what the retention policy says, in chunks (Workers/D1 audit 2026-12-08, P1: one
 * unbounded DELETE could spend a day's free writes, or run past D1's statement limits).
 * @param {{db: Object, now: number, log?: function, budget?: Object, written?: {rows: number}}} ctx Context.
 * @returns {Promise<{loginCodes: number, sessions: number, rateLimits: number, checkoutsExpired: number,
 *   usedNonces: number, reportAttachments: number, usageDays: number, reportVerifications: number, reports: number, auditRows: number,
 *   qaSessions: number}>} Counts.
 */
export async function sweepRetention(ctx) {
  const reportDue = `(${CLOSED} AND updated_at < ?1) OR created_at < ?2`;
  const reportArgs = [ctx.now - CLOSED_REPORT_DAYS * DAY, ctx.now - REPORT_MAX_DAYS * DAY];
  return sweepChunked(ctx, "retention sweep", [
    { name: "loginCodes", table: "login_codes", where: "expires_at < ?1", args: [ctx.now - DAY] },
    { name: "sessions", table: "sessions", where: "expires_at < ?1", args: [ctx.now - SIGNIN_RECORD_DAYS * DAY] },
    { name: "rateLimits", table: "rate_limits", where: "window_start < ?1", args: [ctx.now - 2 * DAY] },
    { name: "checkoutsExpired", table: "checkouts", set: "status = 'expired'", where: "status = 'open' AND created_at < ?1", args: [ctx.now - 7 * DAY] },
    { name: "usedNonces", table: "used_nonces", where: "expires_at < ?1", args: [ctx.now] },
    {
      name: "reportAttachments",
      table: "report_attachments",
      chunk: SCREENSHOT_CHUNK,
      where: `report_id IN (SELECT id FROM reports WHERE (${CLOSED} AND updated_at < ?1) OR created_at < ?2)`,
      args: [ctx.now - CLOSED_REPORT_SCREENSHOT_DAYS * DAY, ctx.now - REPORT_SCREENSHOT_MAX_DAYS * DAY]
    },
    { name: "usageDays", table: "usage_daily", key: "day, source", where: "day < ?1", args: [utcDay(ctx.now - KEEP_DAYS * DAY)] },
    // Before the reports below: a verification references its report (foreign key).
    { name: "reportVerifications", table: "report_verifications", key: "report_id, account_id", where: `report_id IN (SELECT id FROM reports WHERE ${reportDue})`, args: reportArgs },
    // Only reports nothing references any more: a chunk boundary can leave a due report's
    // screenshots or verifications for the next round, and deleting it then would break the
    // foreign key and roll the whole batch back.
    {
      name: "reports",
      table: "reports",
      after: ["reportAttachments", "reportVerifications"],
      where: `(${reportDue}) AND NOT EXISTS (SELECT 1 FROM report_attachments a WHERE a.report_id = reports.id)
        AND NOT EXISTS (SELECT 1 FROM report_verifications v WHERE v.report_id = reports.id)`,
      args: reportArgs
    },
    { name: "auditRows", table: "audit_log", where: "created_at < ?1", args: [ctx.now - AUDIT_DAYS * DAY] },
    { name: "qaSessions", table: "qa_sessions", key: "account_id, session_id", where: "last_active_at < ?1", args: [ctx.now - QA_SESSION_DAYS * DAY] }
  ]);
}

/** Measurement rows (events, arms, bindings) are kept this many days. */
export const MEASUREMENT_DAYS = 180;

/** Survey answers are kept this many days (2 years). */
export const SURVEY_DAYS = 730;

/**
 * Delete measurement and survey rows past their retention, in chunks.
 * @param {{db: Object, now: number, log?: function, budget?: Object, written?: {rows: number}}} ctx Context.
 * @returns {Promise<{events: number, arms: number, bindings: number, surveys: number}>} Counts.
 */
export async function sweepMeasurement(ctx) {
  const cutoff = ctx.now - MEASUREMENT_DAYS * DAY;
  return sweepChunked(ctx, "measurement sweep", [
    { name: "events", table: "events", where: "received_at < ?1", args: [cutoff] },
    { name: "arms", table: "experiment_arms", where: "first_at < ?1", args: [cutoff] },
    { name: "bindings", table: "experiment_bindings", where: "created_at < ?1", args: [cutoff] },
    { name: "surveys", table: "survey_responses", where: "created_at < ?1", args: [ctx.now - SURVEY_DAYS * DAY] }
  ]);
}

/**
 * Run the job for a cron expression.
 * @param {Object} env Worker env.
 * @param {{cron: string, now: number, log: function, fetchImpl?: function, providers?: Object, limit?: number}} opts
 *   Cron, clock, logger, and the injectables reconciliation uses.
 * @returns {Promise<{ran: string[], skipped?: string, reconciled?: Object}>} What ran.
 */
export async function runScheduled(env, opts) {
  if (!hasDb(env)) {
    opts.log("scheduled skipped: db_not_configured");
    return { ran: [], skipped: "db_not_configured" };
  }
  if (opts.cron !== DAILY_CRON && opts.cron !== HOURLY_CRON) {
    return { ran: [] };
  }
  // One budget for the whole invocation: every D1 call and fetch below spends from it (budget.mjs).
  const budget = createBudget(subrequestLimit(env));
  const db = budgetedDb(env.DB, budget);
  await migrate(db);
  const ran = [];
  if (opts.cron === DAILY_CRON) {
    const sweepCtx = { db, now: opts.now, log: opts.log, budget, written: { rows: 0 } };
    const counts = await sweepRetention(sweepCtx);
    opts.log(`retention sweep ${JSON.stringify(counts)}`);
    opts.log(`measurement sweep ${JSON.stringify(await sweepMeasurement(sweepCtx))}`);
    ran.push("retention");
  }
  const fetchImpl = budgetedFetch(opts.fetchImpl || fetch, budget);
  const ctx = { env, db, now: opts.now, log: opts.log, fetchImpl, pepper: pepperBytes(env), providers: opts.providers || DEFAULT_PROVIDERS };
  const reconciled = await reconcile(ctx, { scope: opts.cron === DAILY_CRON ? "all" : "recent", limit: opts.limit, budget });
  ran.push("reconcile");
  return { ran, reconciled };
}
