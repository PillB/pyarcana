/**
 * Provider reconciliation (DESIGN-v2 §4 "Scheduled"): re-read the provider
 * for rows a lost or delayed webhook could have left behind, and apply what
 * it says through the same adapters as refresh (providers.mjs).
 *
 *   recent (hourly): open checkouts younger than 7 days, and pending
 *                    subscriptions younger than 7 days;
 *   all (daily):     the same checkouts, and every pending, active or
 *                    past_due subscription (so a cancel made in the
 *                    provider's own portal reaches the ledger).
 *
 * Each set is capped at `limit` rows per run (default RECONCILE_LIMIT), and
 * the run as a whole by the invocation's subrequest budget (budget.mjs: a
 * fetch and a D1 call each cost one; Free allows 50). A row starts only when
 * the budget still holds ROW_COST_CAP, and the closing stamp is set aside
 * before any row starts, so the platform's cap is never hit and outcomes are
 * always written; rows the run could not reach are counted as `skipped` and
 * the stop reason is logged. A row that needs more than the budget left (a
 * Mercado Pago subscription costs about 10 + 7 per charge it lists, so one
 * with five or more charges cannot finish within Free's 50) is cut short and
 * recorded as a failure, so it takes its turn and, after
 * RECONCILE_POISON_AFTER runs, goes to the back instead of blocking the queue.
 *
 * Outcomes are written once, in ONE batch at the end (Workers/D1 audit
 * 2026-12-08, P0):
 *   success  reconciled_at = reconcile_attempted_at = now, failures = 0
 *   failure  reconcile_attempted_at = now, failures + 1 (reconciled_at kept:
 *            it means "the provider last answered", and a failure is not that)
 * The queue is least recently ATTEMPTED first, so a failing row still takes
 * turns with the others rather than starving them; a row that has failed
 * RECONCILE_POISON_AFTER times in a row goes to the back and is counted in
 * the log until it succeeds again. A row a budget stop cut short counts
 * as a failure (see above). A Mercado Pago checkout whose preapproval is also in the
 * subscription set is read once, with its subscription, and shares that
 * subscription's outcome. Logs carry counts and provider names only.
 */

import { budgetedDb, budgetedFetch, createBudget, subrequestLimit } from "./budget.mjs";
import { syncRow } from "./subscription.mjs";

/** Rows per set per run. */
export const RECONCILE_LIMIT = 50;

/** Failed attempts in a row after which a row goes to the back of the queue. */
export const RECONCILE_POISON_AFTER = 5;

/**
 * Subrequests that must be left before a row starts: what a Mercado Pago
 * subscription with one or two charges costs (17 and 24 measured on the fakes;
 * tests/reconcile.test.mjs checks it, so an adapter that grows fails a test
 * rather than a production run). A dearer row is cut short and logged.
 */
export const ROW_COST_CAP = 20;

/** The closing stamp is one batch. */
const STAMP_COST = 1;

const WEEK = 7 * 86400;

/**
 * The rows a run reconciles.
 * @param {Object} ctx Context.
 * @param {"recent"|"all"} scope Scope.
 * @param {number} limit Cap per set.
 * @returns {Promise<{checkouts: Object[], subscriptions: Object[]}>} Rows.
 */
async function selectRows(ctx, scope, limit) {
  const subWhere = scope === "all" ? "status IN ('pending', 'active', 'past_due') AND ?1 = ?1" : "status = 'pending' AND created_at > ?1";
  const order = "ORDER BY (reconcile_failures >= ?3), COALESCE(reconcile_attempted_at, reconciled_at, 0), created_at, id LIMIT ?2";
  const [checkouts, subscriptions] = await ctx.db.batch([
    ctx.db
      .prepare(`SELECT * FROM checkouts WHERE status = 'open' AND provider_ref IS NOT NULL AND created_at > ?1 ${order}`)
      .bind(ctx.now - WEEK, limit, RECONCILE_POISON_AFTER),
    ctx.db.prepare(`SELECT * FROM subscriptions WHERE ${subWhere} ${order}`).bind(ctx.now - WEEK, limit, RECONCILE_POISON_AFTER)
  ]);
  return { checkouts: checkouts.results, subscriptions: subscriptions.results };
}

/**
 * The work list: subscriptions first, so a covered checkout can take its subscription's outcome.
 * @param {{checkouts: Object[], subscriptions: Object[]}} rows Rows.
 * @returns {Object[]} Items {table, method, row, coveredBy}.
 */
function workItems(rows) {
  const subKey = (s) => `${s.provider}:${s.provider_ref}`;
  const subs = new Map(rows.subscriptions.map((s) => [subKey(s), s.id]));
  const coverFor = (c) => (c.provider === "mercadopago" ? subs.get(subKey(c)) || null : null);
  const items = rows.subscriptions
    .map((row) => ({ table: "subscriptions", method: "sync", row, coveredBy: null }))
    .concat(rows.checkouts.map((row) => ({ table: "checkouts", method: "syncCheckout", row, coveredBy: coverFor(row) })));
  return items.sort(queueOrder);
}

/**
 * One queue across both sets, in the order selectRows uses within each: rows past the poison
 * threshold last, then least recently attempted, then oldest. So a dear subscription cannot keep
 * the checkouts waiting by always going first.
 * @param {Object} a Item.
 * @param {Object} b Item.
 * @returns {number} Sort order.
 */
function queueOrder(a, b) {
  const key = (i) => [
    Number(i.row.reconcile_failures || 0) >= RECONCILE_POISON_AFTER ? 1 : 0,
    Number(i.row.reconcile_attempted_at ?? i.row.reconciled_at ?? 0),
    Number(i.row.created_at || 0)
  ];
  const [ka, kb] = [key(a), key(b)];
  const diff = ka.findIndex((v, n) => v !== kb[n]);
  return diff === -1 ? String(a.row.id).localeCompare(String(b.row.id)) : ka[diff] - kb[diff];
}

/**
 * Re-read one row within the budget.
 * @param {Object} ctx Budgeted context.
 * @param {Object} budget Budget.
 * @param {Object} item Work item.
 * @returns {Promise<{ok: boolean, cut: boolean}>} Outcome; `cut` when the budget ran out inside the row.
 */
async function attempt(ctx, budget, item) {
  const before = budget.spent;
  const refusedBefore = budget.refused;
  const ok = await syncRow(ctx, item.method, item.row, "reconcile");
  const cost = budget.spent - before;
  if (cost > ROW_COST_CAP) {
    ctx.log(`reconcile ${item.row.provider} ${item.table} cost ${cost} subrequests, over ROW_COST_CAP ${ROW_COST_CAP}: raise the cap`);
  }
  if (budget.refused > refusedBefore) {
    ctx.log(`reconcile ${item.row.provider} ${item.table} cut short after ${cost} subrequests: it needs more than this run had left; recorded as a failure`);
    return { ok: false, cut: true };
  }
  if (!ok) {
    ctx.log(`reconcile ${item.row.provider} ${item.table} failed`);
  }
  return { ok, cut: false };
}

/**
 * Write every outcome in one batch.
 * @param {Object} ctx Budgeted context.
 * @param {Map<string, boolean>} outcomes "table:id" -> succeeded.
 * @returns {Promise<void>} Resolves when written.
 */
async function stampOutcomes(ctx, outcomes) {
  const ids = { checkouts: { ok: [], failed: [] }, subscriptions: { ok: [], failed: [] } };
  for (const [key, ok] of outcomes) {
    const [table, id] = key.split(":");
    ids[table][ok ? "ok" : "failed"].push(id);
  }
  const statements = [];
  for (const table of ["checkouts", "subscriptions"]) {
    if (ids[table].ok.length) {
      statements.push(
        ctx.db
          .prepare(`UPDATE ${table} SET reconciled_at = ?1, reconcile_attempted_at = ?1, reconcile_failures = 0 WHERE id IN (SELECT value FROM json_each(?2))`)
          .bind(ctx.now, JSON.stringify(ids[table].ok))
      );
    }
    if (ids[table].failed.length) {
      statements.push(
        ctx.db
          .prepare(`UPDATE ${table} SET reconcile_attempted_at = ?1, reconcile_failures = reconcile_failures + 1 WHERE id IN (SELECT value FROM json_each(?2))`)
          .bind(ctx.now, JSON.stringify(ids[table].failed))
      );
    }
  }
  if (statements.length) {
    await ctx.db.batch(statements);
  }
}

/**
 * Count rows at or past the poison threshold after this run, by provider.
 * @param {Object[]} items Work items.
 * @param {Map<string, boolean>} outcomes Outcomes.
 * @returns {Object<string, number>} provider -> rows.
 */
function poisoned(items, outcomes) {
  const out = {};
  for (const item of items) {
    const ok = outcomes.get(`${item.table}:${item.row.id}`);
    const failures = ok === false ? Number(item.row.reconcile_failures || 0) + 1 : ok ? 0 : Number(item.row.reconcile_failures || 0);
    if (failures >= RECONCILE_POISON_AFTER) {
      out[item.row.provider] = (out[item.row.provider] || 0) + 1;
    }
  }
  return out;
}

/**
 * Wrap a context so its D1 calls and fetches spend from a budget.
 * @param {Object} ctx Context.
 * @param {Object} [budget] Budget already counting this invocation (runScheduled passes it).
 * @returns {{ctx: Object, budget: Object}} Budgeted context and its budget.
 */
function budgeted(ctx, budget) {
  if (budget) {
    return { ctx, budget };
  }
  const fresh = createBudget(subrequestLimit(ctx.env));
  return { ctx: { ...ctx, db: budgetedDb(ctx.db, fresh), fetchImpl: budgetedFetch(ctx.fetchImpl || fetch, fresh) }, budget: fresh };
}

/**
 * Run a reconciliation pass.
 * @param {{db: Object, env: Object, now: number, log: function, providers: Object, fetchImpl?: function}} ctx Context;
 *   when opts.budget is given, ctx.db and ctx.fetchImpl must already spend from it.
 * @param {{scope: "recent"|"all", limit?: number, budget?: Object}} opts Scope, cap and the invocation's budget.
 * @returns {Promise<{checkouts: number, subscriptions: number, failed: number, skipped: number, stop: string}>} Counts.
 */
export async function reconcile(ctx, opts) {
  const run = budgeted(ctx, opts.budget);
  const limit = Number.isSafeInteger(opts.limit) && opts.limit > 0 ? opts.limit : RECONCILE_LIMIT;
  if (run.budget.left() < 1 + ROW_COST_CAP + STAMP_COST) {
    const counts = { checkouts: 0, subscriptions: 0, failed: 0, skipped: 0, stop: "budget" };
    ctx.log(`reconcile ${opts.scope} ${JSON.stringify(counts)} (no budget left to start: ${run.budget.left()} subrequests)`);
    return counts;
  }
  const rows = await selectRows(run.ctx, opts.scope, limit);
  const items = workItems(rows);
  const outcomes = new Map();
  let stop = "done";
  const release = run.budget.hold(STAMP_COST);
  for (const item of items) {
    if (item.coveredBy) {
      continue;
    }
    if (run.budget.left() < ROW_COST_CAP) {
      stop = "budget";
      break;
    }
    const outcome = await attempt(run.ctx, run.budget, item);
    outcomes.set(`${item.table}:${item.row.id}`, outcome.ok);
    if (outcome.cut) {
      stop = "budget";
      break;
    }
  }
  release();
  for (const item of items.filter((i) => i.coveredBy && outcomes.has(`subscriptions:${i.coveredBy}`))) {
    outcomes.set(`checkouts:${item.row.id}`, outcomes.get(`subscriptions:${item.coveredBy}`));
  }
  const reads = items.filter((i) => !i.coveredBy && outcomes.has(`${i.table}:${i.row.id}`));
  await stampOutcomes(run.ctx, outcomes);
  const counts = {
    checkouts: rows.checkouts.length,
    subscriptions: rows.subscriptions.length,
    failed: reads.filter((i) => outcomes.get(`${i.table}:${i.row.id}`) === false).length,
    skipped: items.length - outcomes.size,
    stop
  };
  const poison = poisoned(items, outcomes);
  ctx.log(`reconcile ${opts.scope} ${JSON.stringify(counts)} spent ${run.budget.spent}/${run.budget.total} subrequests`);
  if (Object.keys(poison).length) {
    ctx.log(`reconcile rows failing ${RECONCILE_POISON_AFTER}+ times in a row (sent to the back): ${JSON.stringify(poison)}`);
  }
  return counts;
}
