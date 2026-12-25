/**
 * The agent policy stays in force (owner request, 19 Nov 2026).
 *
 * Correct behaviour: AGENTS.md carries every binding rule the owner asked for, CLAUDE.md points
 * to it, and the complexity gate really refuses a function one branch over its ceiling.
 * Defects this catches: a rule edited out of AGENTS.md in a broad rewrite; CLAUDE.md losing its
 * pointer; the gate's ceiling raised, or its ESLint override silently not applied, so that
 * `complexity_gate.mjs` keeps printing a pass while measuring nothing.
 *
 * Each failure names the missing rule and the file, so the fix needs no re-run to diagnose.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ESLint } from 'eslint'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8')

/** Rule, and a pattern that only matches while the rule is stated. */
const AGENTS_RULES = [
  ['expert standard: name the expert and the benchmark', /name the expert and the published benchmark/i],
  ['expert standard: a nameable objection means change the choice', /reject your choice, it is already wrong/i],
  ['every trade-off is stated', /State every trade-off/],
  ['tests must be able to fail, proven by breaking the guarded code', /A test must be able to fail\. Prove it/],
  ['tests model the correct behaviour and the defect', /Model both behaviours/],
  ['tautological tests are harmful', /Tautological tests are considered harmful/],
  ['a test for every task and every round', /Every task and every round ships with such a test/],
  ['chore(lint) complexity ceiling in the done list', /node scripts\/complexity_gate\.mjs\s+#\s*cyclomatic ceiling 10/],
  ['review roles: triggered roles listed at R1, no self-review, vetoes only in scope', /## Review roles[\s\S]{0,1500}docs\/process\/REVIEW_ROLES\.md[\s\S]{0,1500}never reviews its own change[\s\S]{0,600}only inside its written scope/],
  ['the R0 to R8 loop, a test per round', /R0 Retrospect[\s\S]*R8 Report/],
  ['trade-off ledger', /docs\/TRADEOFFS\.md/],
  ['one failed hypothesis, then research', /One failed hypothesis, then research/],
  ['pre-execution round comparing routes', /Pre-execution round\.\*\* Before building, name at least two\s+routes/],
  ['red-team before shipping', /Red-team before shipping/],
  ['production-readiness question with researched authoritative sources', /Ask of every feature: is it correct and production-ready\?\*\* Research it online/],
  ['a retrospective and plan for every round', /Retrospective and plan for every round\./],
  ['simulate drift for code that reads lesson content', /Simulate drift\.\*\* Code that reads lesson content/],
  ['static journeys in the done list', /npm run test:static-journeys/],
  ['fail loudly with a diagnosis', /## Fail loudly[\s\S]*expected against actual[\s\S]*REFUSED/],
  ['reconsider the approach after 3 failed rounds', /Reconsider the approach after 3 failed rounds\.\*\*/],
  ['flag similar bugs together', /Flag similar bugs together\.\*\* When a defect is found, search for every other place/],
  ['focus subsequent reviews on newly modified code', /Focus subsequent reviews on newly modified code\.\*\*/],
  ['simulate the platform budgets (subrequests, queries, rows written)', /Simulate the platform's budgets\.\*\*[\s\S]{0,200}subrequests, D1 queries and rows written/],
  ['every learner-facing string follows the writing rules, checked for machine-prose giveaways', /The same rules cover every learner-facing string[\s\S]{0,400}staccato[\s\S]{0,80}«no es X, sino Y»/],
]

test('AGENTS.md states every binding rule', () => {
  const agents = read('AGENTS.md')
  const missing = AGENTS_RULES.filter(([, re]) => !re.test(agents)).map(([name]) => name)
  assert.deepEqual(missing, [], `AGENTS.md no longer states: ${missing.join('; ')}`)
})

test('CLAUDE.md sends the reader to AGENTS.md by link and by path', () => {
  const claude = read('CLAUDE.md')
  assert.match(claude, /\[`AGENTS\.md`\]\(\.\/AGENTS\.md\)/, 'CLAUDE.md lost its link to ./AGENTS.md')
  assert.match(claude, /\/pyarcana\/AGENTS\.md`/, 'CLAUDE.md lost the absolute path of AGENTS.md')
  assert.match(claude, /complexity_gate\.mjs/, 'CLAUDE.md lost the chore(lint) complexity gate')
  assert.match(claude, /Reconsider the approach after 3 failed rounds/, 'CLAUDE.md lost the 3-failed-rounds rule')
  assert.match(claude, /flag similar bugs together/, 'CLAUDE.md lost the flag-similar-bugs rule')
  assert.ok(existsSync(join(ROOT, 'AGENTS.md')), 'CLAUDE.md points to an AGENTS.md that does not exist')
})

/** A function whose cyclomatic complexity is exactly `n` (1 + n - 1 if-branches). */
function functionOfComplexity(n) {
  const branches = Array.from({ length: n - 1 }, (_, i) => `  if (x === ${i}) return ${i}`).join('\n')
  return `export function f(x) {\n${branches}\n  return -1\n}\n`
}

test('the complexity gate refuses one branch over its ceiling and accepts the ceiling', async () => {
  const gate = read('scripts/complexity_gate.mjs')
  const { COMPLEXITY_CEILING: ceiling } = await import(new URL('../../eslint.config.mjs', import.meta.url).href)
  assert.equal(typeof ceiling, 'number', 'eslint.config.mjs no longer exports COMPLEXITY_CEILING')
  // At most 10 (McCabe 1976; NIST SP 500-235 s2.5). Raising it needs the owner's written approval.
  assert.ok(ceiling <= 10, `complexity ceiling is ${ceiling}; AGENTS.md sets 10 and raising it needs the owner's approval`)
  assert.match(gate, /import \{ COMPLEXITY_CEILING \} from '\.\.\/eslint\.config\.mjs'/, 'the gate no longer reads the ceiling from eslint.config.mjs')
  assert.match(gate, /complexity: \['error', CEILING\]/, 'the gate no longer applies CEILING to ESLint')

  // The same override the gate uses, so a config change that disables it shows up here.
  const eslint = new ESLint({
    cwd: ROOT,
    overrideConfig: { rules: { complexity: ['error', ceiling] } },
    overrideConfigFile: join(ROOT, 'eslint.config.mjs'),
  })
  const hits = async (code) => {
    const [r] = await eslint.lintText(code, { filePath: join(ROOT, 'src/lib/__complexity_probe__.ts') })
    return r.messages.filter((x) => x.ruleId === 'complexity').map((x) => x.message)
  }
  assert.deepEqual(await hits(functionOfComplexity(ceiling)), [], `a function AT the ceiling (${ceiling}) was refused`)
  const over = await hits(functionOfComplexity(ceiling + 1))
  assert.equal(over.length, 1, `a function at ${ceiling + 1} passed the gate's ESLint config: the gate measures nothing`)
  assert.match(over[0], new RegExp(`complexity of ${ceiling + 1}`))
})

test('local lint skips the folders only a local checkout has, and still lints the source', async () => {
  // 25 Nov 2026: `bun run lint` on the owner's computer reported 88 errors from .claude/worktrees
  // (agent copies of the repository) and .ci-static (a build), which CI never has, and hid any real one.
  const eslint = new ESLint({ cwd: ROOT, overrideConfigFile: join(ROOT, 'eslint.config.mjs') })
  const localOnly = ['.claude/worktrees/x/src/app/page.tsx', '.ci-static/pyarcana/_next/static/chunks/a.js', 'workers/billing/e2e/node_modules/playwright/index.js']
  for (const path of localOnly) {
    assert.equal(await eslint.isPathIgnored(join(ROOT, path)), true, `eslint.config.mjs lints ${path}, a local-only folder CI never has: add it to ignores`)
  }
  // The other half: the ignore must not swallow the code CI lints.
  for (const path of ['src/app/page.tsx', 'src/lib/cloud/headers.ts', 'workers/billing/src/index.mjs']) {
    assert.equal(await eslint.isPathIgnored(join(ROOT, path)), false, `eslint.config.mjs ignores ${path}, which CI must lint: an ignore pattern is too broad`)
  }
})

test('the static-journeys command AGENTS.md names exists and refuses instead of guessing', () => {
  const pkg = JSON.parse(read('package.json'))
  assert.equal(pkg.scripts['test:static-journeys'], 'bash scripts/run_static_journeys.sh', 'package.json: test:static-journeys is gone or points elsewhere')
  const script = read('scripts/run_static_journeys.sh')
  for (const spec of ['static_public.spec.ts', 'safe_agent_journeys.spec.ts', 'static_first_paint.spec.ts']) {
    assert.ok(script.includes(spec), `run_static_journeys.sh no longer runs ${spec}, which CI does`)
    assert.ok(read('.github/workflows/tests.yml').includes(spec), `CI no longer runs ${spec}; align the script with tests.yml`)
  }
  assert.ok((script.match(/REFUSED:/g) ?? []).length >= 3, 'run_static_journeys.sh lost its REFUSED preconditions (missing build, wrong base path, busy port)')
  assert.match(read('playwright.config.ts'), /PW_CHROMIUM_PATH/, 'playwright.config.ts no longer honours PW_CHROMIUM_PATH')
})
