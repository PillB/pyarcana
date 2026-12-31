/**
 * Provider reconciliation in the scheduled handler (DESIGN-v2 §4
 * "Scheduled"): a missed or lost webhook must not strand a payment, and a
 * cancel done in the provider's own portal must reach the ledger.
 *
 * Hourly (7 * * * *): RECENT rows: open checkouts younger than 7 days and
 * pending subscriptions. Daily (17 9 * * *): the retention sweep, then every
 * pending / active / past_due subscription. Each run reads at most
 * RECONCILE_LIMIT rows, least recently reconciled first; one row's failure
 * never stops the others, and nothing secret is logged.
 */

import assert from "node:assert/strict";
import test from "node:test";

import { DAILY_CRON, HOURLY_CRON, runScheduled } from "../src/retention.mjs";
import { NOW, count, seedAccount, sql } from "./fixtures.mjs";
import { MP_TOKEN, call, createPaymentsHarness, iso } from "./payments-fake.mjs";

const DAY = 86400;
const TERMS = { acceptTerms: true, adultOrAuthorized: true };

/**
 * A learner who opened an MP checkout and then paid at MP (no webhook came).
 * @returns {Promise<Object>} Harness.
 */
async function paidWithoutWebhook() {
  const h = await createPaymentsHarness();
  const who = await seedAccount(h.env, { email: "ana@example.test" });
  const res = await call(h.env, "POST", "/api/v1/checkout", { body: { provider: "mercadopago", plan: "pro_monthly", ...TERMS }, cookie: who.token, cf: { country: "PE" }, fake: h.fake });
  assert.equal(res.status, 200);
  const preId = Object.keys(h.fake.mp.preapprovals)[0];
  Object.assign(h.fake.mp.preapprovals[preId], { status: "authorized", last_modified: iso(NOW + 5) });
  h.fake.mp.authorized["80"] = { id: 80, preapproval_id: preId, transaction_amount: 19.9, currency_id: "PEN", debit_date: iso(NOW), payment: { id: 9080, status: "approved" } };
  return { ...h, who, preId, chk: res.body.checkoutId };
}

/**
 * Run a cron with the fake provider.
 * @param {Object} h Harness.
 * @param {string} cron Cron.
 * @param {Object} [opts] {now, limit, log}.
 * @returns {Promise<Object>} Result.
 */
function run(h, cron, opts = {}) {
  return runScheduled(h.env, { cron, now: opts.now === undefined ? NOW + 3600 : opts.now, log: opts.log || (() => {}), fetchImpl: h.fake.fetchImpl, limit: opts.limit });
}

test("hourly: a payment whose webhook never came is found by re-reading the recent checkout", async () => {
  const h = await paidWithoutWebhook();
  const result = await run(h, HOURLY_CRON);
  assert.deepEqual(result.ran, ["reconcile"]);
  assert.deepEqual(result.reconciled, { checkouts: 1, subscriptions: 1, failed: 0, skipped: 0, stop: "done" });
  assert.equal((await h.env.DB.prepare("SELECT status FROM subscriptions").first()).status, "active");
  assert.equal(await count(h.env, "FROM charges WHERE status = 'approved'"), 1);
  assert.equal(await count(h.env, "FROM login_codes"), 0, "(the hourly run sweeps nothing)");
});

test("hourly leaves old rows to the daily run: a checkout older than 7 days and an active subscription are not read", async () => {
  const h = await paidWithoutWebhook();
  await sql(h.env, "UPDATE checkouts SET created_at = ?1", NOW - 8 * DAY);
  await sql(h.env, "UPDATE subscriptions SET status = 'active'");
  const result = await run(h, HOURLY_CRON);
  assert.deepEqual(result.reconciled, { checkouts: 0, subscriptions: 0, failed: 0, skipped: 0, stop: "done" });
  assert.equal(h.fake.calls.filter((c) => c.method === "GET").length, 0);
});

test("daily: every live subscription is re-read, so a cancel made in Mercado Pago's own portal reaches the ledger", async () => {
  const h = await paidWithoutWebhook();
  await run(h, HOURLY_CRON);
  h.fake.mp.preapprovals[h.preId].status = "cancelled";
  h.fake.mp.preapprovals[h.preId].last_modified = iso(NOW + 40 * DAY);
  const result = await run(h, DAILY_CRON, { now: NOW + 40 * DAY });
  assert.deepEqual(result.ran, ["retention", "reconcile"]);
  assert.equal((await h.env.DB.prepare("SELECT status FROM subscriptions").first()).status, "canceled");
});

test("one row failing does not stop the others; the log names the provider only", async () => {
  const h = await paidWithoutWebhook();
  const other = await seedAccount(h.env, { email: "luis@example.test" });
  await sql(
    h.env,
    `INSERT INTO subscriptions (id, account_id, provider, provider_ref, plan, amount_minor, currency, status, created_at, updated_at)
     VALUES ('sub_broken', ?1, 'mercadopago', 'missing000000000000000000000000', 'pro_monthly', 1990, 'PEN', 'pending', ?2, ?2)`,
    other.account.id,
    NOW - 10
  );
  const lines = [];
  const result = await run(h, HOURLY_CRON, { log: (l) => lines.push(l) });
  assert.equal(result.reconciled.failed, 1);
  assert.equal((await h.env.DB.prepare("SELECT status FROM subscriptions WHERE id <> 'sub_broken'").first()).status, "active");
  const text = lines.join("\n");
  assert.ok(!text.includes(MP_TOKEN) && !text.includes("@"), text);
  assert.match(text, /reconcile/);
});

test("each run reads at most `limit` rows, least recently reconciled first, so every row gets its turn", async () => {
  const h = await paidWithoutWebhook();
  for (let i = 0; i < 3; i += 1) {
    await sql(h.env, "INSERT INTO checkouts (id, account_id, provider, plan, amount_minor, currency, provider_ref, created_at, status) VALUES (?1, ?2, 'creem', 'pro_monthly', 799, 'USD', ?3, ?4, 'open')", `chk_x${i}`, h.who.account.id, `ch_x${i}`, NOW - 100 + i);
  }
  const first = await run(h, HOURLY_CRON, { limit: 2 });
  const second = await run(h, HOURLY_CRON, { limit: 2, now: NOW + 7200 });
  const read = (from) => h.fake.calls.slice(from).filter((c) => c.method === "GET").map((c) => c.url);
  assert.equal(first.reconciled.checkouts, 2);
  assert.equal(second.reconciled.checkouts, 2);
  const all = read(0).join(" ");
  for (const id of ["ch_x0", "ch_x1", "ch_x2"]) {
    assert.ok(all.includes(id), `${id} was read within two runs`);
  }
});

test("without payment configuration the rows are skipped as failures and the run still completes", async () => {
  const h = await paidWithoutWebhook();
  h.env.MP_ACCESS_TOKEN = "";
  const result = await run(h, HOURLY_CRON);
  assert.deepEqual(result.ran, ["reconcile"]);
  // The checkout's preapproval is the pending subscription's, so it is read once: one failure.
  assert.deepEqual(result.reconciled, { checkouts: 1, subscriptions: 1, failed: 1, skipped: 0, stop: "done" });
  assert.equal((await h.env.DB.prepare("SELECT status FROM subscriptions").first()).status, "pending");
});

// --- Workers/D1 audit 2026-12-08: outcomes, budget and poison rows -------------------------

import { createBudget, budgetedDb, budgetedFetch } from "../src/budget.mjs";
import { RECONCILE_POISON_AFTER, ROW_COST_CAP, reconcile } from "../src/reconcile.mjs";
import { DEFAULT_PROVIDERS } from "../src/providers.mjs";

/**
 * Seed `n` open Creem checkouts; `known` ones exist at the fake (a pending checkout: success),
 * the rest answer 404 (failure).
 * @param {Object} h Harness.
 * @param {number} n Rows.
 * @param {function(number): boolean} known Which exist at Creem.
 * @returns {Promise<void>} Resolves when seeded.
 */
async function creemCheckouts(h, n, known) {
  for (let i = 0; i < n; i += 1) {
    const ref = `ch_b${String(i).padStart(3, "0")}`;
    await sql(h.env, "INSERT INTO checkouts (id, account_id, provider, plan, amount_minor, currency, provider_ref, created_at, status) VALUES (?1, ?2, 'creem', 'pro_monthly', 799, 'USD', ?3, ?4, 'open')", `chk_b${String(i).padStart(3, "0")}`, h.who.account.id, ref, NOW - 1000 + i);
    if (known(i)) {
      h.fake.creem.checkouts[ref] = { id: ref, status: "pending", request_id: "someone-else" };
    }
  }
}

const row = (h, id) => h.env.DB.prepare("SELECT reconciled_at, reconcile_attempted_at, reconcile_failures FROM checkouts WHERE id = ?1").bind(id).first();

test("a failed re-read records the attempt and the failure, never a reconciled_at; a success resets the count", async () => {
  const h = await paidWithoutWebhook();
  await creemCheckouts(h, 2, (i) => i === 0);
  await run(h, HOURLY_CRON);
  assert.deepEqual(await row(h, "chk_b000"), { reconciled_at: NOW + 3600, reconcile_attempted_at: NOW + 3600, reconcile_failures: 0 });
  assert.deepEqual(await row(h, "chk_b001"), { reconciled_at: null, reconcile_attempted_at: NOW + 3600, reconcile_failures: 1 });
  await run(h, HOURLY_CRON, { now: NOW + 7200 });
  assert.equal((await row(h, "chk_b001")).reconcile_failures, 2, "failures count up run after run");
  h.fake.creem.checkouts.ch_b001 = { id: "ch_b001", status: "pending", request_id: "x" };
  await run(h, HOURLY_CRON, { now: NOW + 10800 });
  assert.deepEqual(await row(h, "chk_b001"), { reconciled_at: NOW + 10800, reconcile_attempted_at: NOW + 10800, reconcile_failures: 0 });
});

test("outcomes are written in one batch, whatever the number of rows", async () => {
  const h = await paidWithoutWebhook();
  await creemCheckouts(h, 20, (i) => i % 2 === 0);
  const stamps = [];
  h.env.DB.observe((text) => /^UPDATE (checkouts|subscriptions) SET (reconciled_at|reconcile_attempted_at)/.test(text.trim()) && stamps.push(text));
  const result = await run(h, HOURLY_CRON);
  assert.equal(result.reconciled.skipped, 0);
  assert.ok(stamps.length <= 4, `at most one success and one failure UPDATE per table, got ${stamps.length}`);
});

test("on the Free plan a run never passes 45 of its 50 subrequests, stops cleanly and the next run carries on", async () => {
  const h = await paidWithoutWebhook();
  await creemCheckouts(h, 50, (i) => i % 3 !== 0);
  const lines = [];
  const first = await run(h, HOURLY_CRON, { log: (l) => lines.push(l) });
  const spent = Number(/spent (\d+)\/45 subrequests/.exec(lines.join("\n"))[1]);
  assert.ok(spent <= 45, `spent ${spent}`);
  assert.equal(first.reconciled.stop, "budget");
  assert.ok(first.reconciled.skipped > 0);
  assert.ok(!lines.some((l) => /cut short|over ROW_COST_CAP|exhausted/.test(l)), lines.join("\n"));
  const untouched = await count(h.env, "FROM checkouts WHERE reconcile_attempted_at IS NULL");
  assert.ok(untouched > 0);
  await run(h, HOURLY_CRON, { now: NOW + 7200 });
  assert.ok((await count(h.env, "FROM checkouts WHERE reconcile_attempted_at IS NULL")) < untouched, "the second run reaches rows the first could not");
});

test("SUBREQUEST_LIMIT raises the budget on a Paid plan; a bad value keeps the Free one", async () => {
  const paid = await paidWithoutWebhook();
  paid.env.SUBREQUEST_LIMIT = "1000";
  await creemCheckouts(paid, 50, () => true);
  assert.equal((await run(paid, HOURLY_CRON)).reconciled.stop, "done");
  const bad = await paidWithoutWebhook();
  bad.env.SUBREQUEST_LIMIT = "lots";
  await creemCheckouts(bad, 50, () => true);
  assert.equal((await run(bad, HOURLY_CRON)).reconciled.stop, "budget");
});

test("an MP subscription with one charge, re-read, stays within ROW_COST_CAP", async () => {
  const h = await paidWithoutWebhook();
  const budget = createBudget(1000);
  const lines = [];
  const ctx = { env: h.env, db: budgetedDb(h.env.DB, budget), now: NOW + 3600, log: (l) => lines.push(l), fetchImpl: budgetedFetch(h.fake.fetchImpl, budget), providers: DEFAULT_PROVIDERS, pepper: new Uint8Array(32) };
  const result = await reconcile(ctx, { scope: "recent", budget });
  assert.equal(result.failed, 0);
  const perRow = budget.spent - 2; // the selection batch and the stamp batch
  assert.ok(perRow <= ROW_COST_CAP, `one MP subscription re-read cost ${perRow} subrequests; ROW_COST_CAP is ${ROW_COST_CAP}`);
  assert.ok(!lines.some((l) => /over ROW_COST_CAP/.test(l)));
});

test("a row that keeps failing goes to the back after RECONCILE_POISON_AFTER failures and is named in the log", async () => {
  const h = await paidWithoutWebhook();
  await creemCheckouts(h, 2, (i) => i === 1);
  await sql(h.env, "UPDATE checkouts SET reconcile_failures = ?1, reconcile_attempted_at = 1 WHERE id = 'chk_b000'", RECONCILE_POISON_AFTER - 1);
  await sql(h.env, "UPDATE checkouts SET reconcile_attempted_at = 2 WHERE id = 'chk_b001'");
  const lines = [];
  await run(h, HOURLY_CRON, { log: (l) => lines.push(l) });
  assert.match(lines.join("\n"), /failing 5\+ times in a row \(sent to the back\): \{"creem":1\}/);
  assert.equal((await row(h, "chk_b000")).reconcile_failures, RECONCILE_POISON_AFTER);
  // With room for one checkout, the healthy row is chosen even though the poisoned one waited longer.
  await sql(h.env, "UPDATE checkouts SET reconcile_attempted_at = 1 WHERE id = 'chk_b000'");
  await sql(h.env, "UPDATE checkouts SET reconcile_attempted_at = 5 WHERE id = 'chk_b001'");
  await sql(h.env, "UPDATE checkouts SET status = 'expired' WHERE provider = 'mercadopago'");
  await run(h, HOURLY_CRON, { limit: 1, now: NOW + 7200 });
  assert.equal((await row(h, "chk_b001")).reconcile_attempted_at, NOW + 7200);
  assert.equal((await row(h, "chk_b000")).reconcile_attempted_at, 1);
});

test("a Mercado Pago checkout covered by its subscription shares the subscription's outcome", async () => {
  const h = await paidWithoutWebhook();
  await run(h, HOURLY_CRON);
  const chk = await row(h, h.chk);
  assert.equal(chk.reconciled_at, NOW + 3600);
  assert.equal(h.fake.calls.filter((c) => c.method === "GET" && c.path.startsWith("/preapproval/")).length, 1, "the preapproval is read once");
});

test("a subscription too dear for the Free budget is cut short, recorded as a failure, and does not block the queue", async () => {
  const h = await paidWithoutWebhook();
  for (let i = 1; i < 6; i += 1) {
    h.fake.mp.authorized[String(80 + i)] = { id: 80 + i, preapproval_id: h.preId, transaction_amount: 19.9, currency_id: "PEN", debit_date: iso(NOW - i * 30 * DAY), payment: { id: 9080 + i, status: "approved" } };
  }
  await creemCheckouts(h, 3, () => true);
  await sql(h.env, "UPDATE checkouts SET status = 'expired' WHERE provider = 'mercadopago'");
  await sql(h.env, "UPDATE checkouts SET created_at = ?1 WHERE provider = 'creem'", NOW);
  const lines = [];
  const first = await run(h, HOURLY_CRON, { log: (l) => lines.push(l) });
  assert.equal(first.reconciled.stop, "budget");
  assert.match(lines.join("\n"), /mercadopago subscriptions cut short after \d+ subrequests/);
  const sub = await h.env.DB.prepare("SELECT reconciled_at, reconcile_attempted_at, reconcile_failures FROM subscriptions").first();
  assert.deepEqual(sub, { reconciled_at: null, reconcile_attempted_at: NOW + 3600, reconcile_failures: 1 }, "the stamp was still written");
  // The partial re-read applied the preapproval (now active), so the daily run is the one that lists it again.
  const second = await run(h, DAILY_CRON, { now: NOW + 7200 });
  assert.equal(second.reconciled.subscriptions, 1);
  assert.equal(await count(h.env, "FROM checkouts WHERE provider = 'creem' AND reconciled_at = ?1", NOW + 7200), 3, "the checkouts went ahead of the dear subscription");
  assert.equal((await h.env.DB.prepare("SELECT reconcile_failures FROM subscriptions").first()).reconcile_failures, 2, "and it took its turn after them");
});

test("the budget wrappers count each fetch, query, batch and exec once, and refuse past the total", async () => {
  const h = await paidWithoutWebhook();
  const budget = createBudget(9);
  const db = budgetedDb(h.env.DB, budget);
  const f = budgetedFetch(async () => new Response("{}"), budget);
  await db.prepare("SELECT 1 AS x").first("x");
  await db.prepare("SELECT ?1 AS x").bind(2).all();
  await db.prepare("UPDATE checkouts SET status = status WHERE 0").run();
  await db.batch([db.prepare("SELECT 1"), db.prepare("SELECT 2")]);
  assert.equal(budget.spent, 4);
  await assert.rejects(f("https://x.test"), /exhausted before a fetch: spent 4 of 4/);
  assert.equal(budget.refused, 1);
  const release = createBudget(15).hold(3);
  assert.equal(typeof release, "function");
});
