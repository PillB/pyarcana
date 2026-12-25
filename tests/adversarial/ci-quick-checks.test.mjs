/**
 * The six short CI jobs became one, quick-checks (11 Dec 2026), to cut the time pushes spent in
 * GitHub's queue. Two things could quietly undo what the separate jobs gave:
 *
 * 1. A failed check hiding the next one. Separate jobs each reported; steps in one job stop at
 *    the first failure unless each later check runs when the job was not cancelled.
 * 2. A check dropped in a later edit. The list below names every check the six jobs ran.
 *
 * Each failure names the step and what to do.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = join(import.meta.dirname, '..', '..')
const WORKFLOW = readFileSync(join(ROOT, '.github/workflows/tests.yml'), 'utf8')

/** The quick-checks job's steps as { name, if, body } from the YAML text (no YAML dependency). */
export function jobSteps(workflow, jobId) {
  const start = workflow.indexOf(`\n  ${jobId}:\n`)
  if (start < 0) return null
  const rest = workflow.slice(start + 1)
  const next = rest.slice(1).search(/\n {2}[a-z0-9-]+:\n/)
  const job = next < 0 ? rest : rest.slice(0, next + 1)
  return job.split(/\n {6}- /).slice(1).map((body) => ({
    name: /(?:^|\n {8})name: (.+)/.exec(body)?.[1] ?? /uses: (\S+)/.exec(body)?.[1] ?? '(unnamed)',
    if: /(?:^|\n {8})if: (.+)/.exec(body)?.[1] ?? null,
    body,
  }))
}

/** Steps after the first check that would not run once an earlier step failed. */
export function stepsHiddenByAFailure(steps) {
  const first = steps.findIndex((s) => /run: node scripts\/preservation_sentinel\.mjs/.test(s.body))
  return steps.slice(first + 1)
    .filter((s) => !(s.if && /always\(\)|!cancelled\(\)|failure\(\)/.test(s.if)))
    .map((s) => s.name)
}

// Every command the six old jobs ran (lint, typecheck, preservation-sentinel, capstone-pytest,
// regression-content, and the dynamic leg of platform-builds).
const CHECKS = [
  'node scripts/preservation_sentinel.mjs',
  'node scripts/preservation/renumber_meaning_guard.mjs',
  'node scripts/preservation/curriculum55_freeze_guard.mjs',
  'bun run lint',
  'node scripts/complexity_gate.mjs --base-ref FETCH_HEAD',
  'git diff --exit-code audit/fixer/complexity_baseline.json',
  'python3 scripts/complexity_gate_py.py',
  'git diff --exit-code audit/fixer/complexity_baseline_py.json',
  'npx tsc --noEmit',
  'npx playwright test scripts/regression.spec.ts --grep "Section registry|CodePlayground|Roadmap"',
  'bun run build\n',
  'tests/test_demo.py',
  'tests/test_otel_export.py',
  'tests/test_integration_deep.py',
  'integration/contract_tests.py integration/e2e_test.py',
]

test('every check the six short jobs ran is still in quick-checks', () => {
  const steps = jobSteps(WORKFLOW, 'quick-checks')
  assert.ok(steps, 'tests.yml has no quick-checks job: if it was split or renamed, update this test to match')
  const body = steps.map((s) => s.body).join('\n')
  for (const check of CHECKS) {
    assert.ok(body.includes(check), `quick-checks no longer runs «${check.trim()}». Restore the step, or move it to another job and update CHECKS`)
  }
  for (const capstone of ['CP-N1-A', 'CP-N1-B', 'CP-N1-C', 'CP-N2-A', 'CP-N2-B', 'CP-N2-C', 'CP-N4-C', 'CP-FINAL']) {
    assert.ok(body.includes(`course-state/capstones/${capstone}`), `quick-checks no longer runs the ${capstone} suite`)
  }
})

test('a failed check in quick-checks does not stop the checks after it', () => {
  const hidden = stepsHiddenByAFailure(jobSteps(WORKFLOW, 'quick-checks'))
  assert.deepEqual(hidden, [], `these steps would be skipped after any earlier failure, hiding their result: ${hidden.join('; ')}. Give each "if: \${{ !cancelled() && ... }}"`)
})

test('the failure-hiding check catches a step with no condition, and passes the guarded forms', () => {
  const wf = [
    'jobs:', '  quick-checks:', '    steps:',
    '      - uses: actions/checkout@v4',
    '      - name: Sentinel', '        run: node scripts/preservation_sentinel.mjs',
    '      - name: Guarded', "        if: ${{ !cancelled() && steps.deps.outcome == 'success' }}", '        run: a',
    '      - name: Upload', '        if: always()', '        uses: actions/upload-artifact@v4',
    '      - name: Unguarded', '        run: b',
    '  next-job:', '    steps:', '      - name: Elsewhere', '        run: c', '',
  ].join('\n')
  assert.deepEqual(stepsHiddenByAFailure(jobSteps(wf, 'quick-checks')), ['Unguarded'])
})
