/**
 * Contract: in a capstone credential, each project is its own gate (proposal 12, BADGE
 * integrated_python_ai_capstone_independent.1, and the badge notice's promise of criteria that a
 * high average cannot offset).
 *
 * engine.ts aggregateIntegrator averaged the rubric scores of CP-N2-A, CP-N2-B, CP-N2-C and the
 * synthesis. Three at 100 and one at 40 average to 85, which met the 85% integrator floor, so a
 * failed capstone was hidden by the other three. The component is now the lowest project score.
 * With one project, as in every competency badge, nothing changes.
 *
 * Run: node --import tsx --test tests/adversarial/badge-capstone-per-project-floor.test.ts
 */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { EligibilityEngine } from '../../src/lib/eligibility/engine'
import type { ActivityEvidence, BadgeSpec, LearnerProgress } from '../../src/lib/eligibility/types'
import { EDITION_DYNAMIC, STATE_AWARDED, TIER_YOU_DO } from '../../src/lib/eligibility/types'
import { loadBadgeSpecs } from '../../src/lib/eligibility/badge-specs'

const BADGE = 'integrated_python_ai_capstone_independent'
const { specs } = loadBadgeSpecs()
const spec = specs.get(BADGE) as BadgeSpec

function activity(id: string, score: number): ActivityEvidence {
  return { activity_id: id, evidence_tier: TIER_YOU_DO, score_pct: score, server_verified: true }
}

/** Every part at 100 except the project scores given. */
function progress(projects: Record<string, number>): LearnerProgress {
  const activities = spec.required_sections.flatMap((s) =>
    ['YOUDO', 'EXAM', 'SELFCHECK'].map((kind) => activity(`${s}-${kind}`, 100)))
  return {
    learner_id: 'synthetic-learner',
    awarded_badges: spec.prerequisite_badges.map((b) => ({ badge_id: b, state: STATE_AWARDED })),
    activities,
    critical_competency_scores: spec.critical_competencies.map((c) => ({ competency_id: c, rubric_score_pct: 100 })),
    project_results: {
      ...Object.fromEntries(spec.required_projects.map((p) => [p, 100])),
      [`BADGE:${BADGE}:defense`]: 100,
      ...projects,
    },
  }
}

function integrator(projects: Record<string, number>) {
  const report = new EligibilityEngine().evaluate(BADGE, progress(projects), { edition: EDITION_DYNAMIC })
  const req = report.requirements.find((r) => r.requirement_id === 'component:integrator_project')
  assert.ok(req, `no integrator requirement: ${JSON.stringify(report.requirements.map((r) => r.requirement_id))}`)
  return { report, req }
}

describe(`${BADGE}: a capstone below the floor is not offset by the others`, () => {
  it('the badge has the three level-2 capstones and a synthesis', () => {
    for (const p of ['CP-N2-A', 'CP-N2-B', 'CP-N2-C', `BADGE:${BADGE}:synthesis`]) {
      assert.ok(spec.required_projects.includes(p), p)
    }
  })

  it('one project at 40 blocks the component, although the mean of the four is 85', () => {
    const { report, req } = integrator({ 'CP-N2-A': 40 })
    assert.equal(req.passed, false)
    assert.equal(req.score, 40)
    assert.equal(report.eligible, false)
  })

  it('every project at exactly 85 passes the component (positive control)', () => {
    const { req } = integrator(Object.fromEntries(
      ['CP-N2-A', 'CP-N2-B', 'CP-N2-C', `BADGE:${BADGE}:synthesis`].map((p) => [p, 85])))
    assert.equal(req.passed, true, JSON.stringify(req))
    assert.equal(req.score, 85)
  })
})
