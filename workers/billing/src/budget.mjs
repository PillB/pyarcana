/**
 * Per-invocation subrequest budget for scheduled work (Workers/D1 audit 2026-12-08).
 *
 * Cloudflare counts every fetch() AND every D1 call (prepare(...).first/all/run, a whole
 * db.batch(), db.exec) as one subrequest, and caps them per invocation: 50 on the Free plan,
 * 10,000 on Paid; D1 separately caps queries per invocation at 50 / 1,000, with a batch counting
 * once (developers.cloudflare.com/workers/platform/limits, /d1/platform/limits, read
 * 2026-12-11). Past the cap the platform throws mid-run ("Too many API requests by single Worker
 * invocation"), which used to leave a reconcile pass half applied with no word in the log about
 * why. So the scheduled handler counts its own calls through these wrappers, refuses the one that
 * would cross the line with a named error, and lets each job stop cleanly before it starts work
 * it cannot finish.
 *
 * The count is exact for calls made through the wrapped binding and fetch, which is every call
 * the scheduled code makes (tests/reconcile.test.mjs proves the wrappers count each kind once).
 */

/** Free plan subrequests per invocation; also the D1 queries-per-invocation cap on Free. */
export const FREE_SUBREQUESTS = 50;

/** Kept back from the cap for anything this code cannot see (platform or library calls). */
export const SUBREQUEST_MARGIN = 5;

/** The error a budgeted call throws instead of making the call. */
export class BudgetExhausted extends Error {
  constructor(what, budget) {
    super(`subrequest budget exhausted before ${what}: spent ${budget.spent} of ${budget.total}`);
    this.name = "BudgetExhausted";
  }
}

/**
 * The cap for this deployment: SUBREQUEST_LIMIT when it is a whole number in 10..10000 (set it on
 * a Paid plan), else the Free plan's 50. Anything else falls back to Free, the safe side.
 * @param {Object} env Worker env.
 * @returns {number} Subrequests this invocation may make.
 */
export function subrequestLimit(env) {
  const raw = String((env && env.SUBREQUEST_LIMIT) || "").trim();
  const n = /^\d+$/.test(raw) ? Number(raw) : NaN;
  return n >= 10 && n <= 10000 ? n : FREE_SUBREQUESTS;
}

/**
 * A fresh budget: the cap less the margin.
 * @param {number} limit Cap for the invocation.
 * @returns {{total: number, spent: number, refused: number, left: function(): number, hold: function(number): function(): void, take: function(string): void}} Budget;
 *   `refused` counts calls it turned down, so a caller can tell a budget stop from a failure;
 *   `hold(n)` sets n aside (e.g. for a closing write) and returns the function that gives it back.
 */
export function createBudget(limit) {
  const budget = {
    total: Math.max(0, limit - SUBREQUEST_MARGIN),
    spent: 0,
    refused: 0,
    left: () => budget.total - budget.spent,
    hold: (n) => {
      const kept = Math.min(n, Math.max(0, budget.left()));
      budget.total -= kept;
      return () => {
        budget.total += kept;
      };
    },
    take: (what) => {
      if (budget.spent >= budget.total) {
        budget.refused += 1;
        throw new BudgetExhausted(what, budget);
      }
      budget.spent += 1;
    }
  };
  return budget;
}

/**
 * A prepared statement that spends one subrequest per first/all/run.
 * @param {Object} inner Statement.
 * @param {Object} budget Budget.
 * @returns {Object} Statement with the same API; `inner` is the raw statement for batch().
 */
function budgetedStatement(inner, budget) {
  return {
    inner,
    bind: (...values) => budgetedStatement(inner.bind(...values), budget),
    first: async (column) => (budget.take("a D1 query"), inner.first(column)),
    all: async () => (budget.take("a D1 query"), inner.all()),
    run: async () => (budget.take("a D1 query"), inner.run()),
    raw: async (...args) => (budget.take("a D1 query"), inner.raw(...args))
  };
}

/**
 * A D1 binding whose calls spend from `budget`; a batch costs one.
 * @param {Object} db D1 binding (raw or metered).
 * @param {Object} budget Budget.
 * @returns {Object} Binding with prepare / batch / exec.
 */
export function budgetedDb(db, budget) {
  return {
    prepare: (sql) => budgetedStatement(db.prepare(sql), budget),
    batch: async (statements) => (budget.take("a D1 batch"), db.batch(statements.map((s) => s.inner || s))),
    exec: async (sql) => (budget.take("a D1 exec"), db.exec(sql))
  };
}

/**
 * A fetch that spends one subrequest per call.
 * @param {function} fetchImpl Underlying fetch.
 * @param {Object} budget Budget.
 * @returns {function} Budgeted fetch.
 */
export function budgetedFetch(fetchImpl, budget) {
  return async (url, init) => {
    budget.take("a fetch");
    return fetchImpl(url, init);
  };
}
