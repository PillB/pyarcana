import type { TheoryBlock } from '@/lib/types'

/**
 * Which theory example the «Pruébalo tú mismo» editor opens with, for the sections whose own demo
 * (the `demos` dictionary in SectionView.tsx) still came from the retired curriculum. In 37 of 52
 * sections that demo was on another topic: S10 Módulos y CLI opened on scikit-learn, S14 NumPy on
 * password hashing (which also crashed in Pyodide: hashlib.pbkdf2_hmac is missing), S41 FastAPI on
 * QLoRA. Live test 2026-12-25.
 *
 * Each entry names a theory block by its code title (the file name the learner reads above the
 * code), not by position, so a theory block added or moved later keeps the pick. The block is the
 * section's first technique example (map-contract overviews skipped) whose code ran in Pyodide
 * 0.26.2 and printed exactly its pinned `output` (all 37 checked in a browser on 2026-12-25).
 * tests/adversarial/theory-playground.test.ts fails when a named block disappears or loses its
 * pinned output.
 */
export const THEORY_PLAYGROUND: Record<string, string> = {
  'modules-packaging-cli': 'main_guard.py',
  'oop-domain': 'dunder_dataclass.py',
  'apis-sql-geo': 'mock_http_status.py',
  'evidence-dashboard': 'er_rules.py',
  'security': 'vectorizacion_shape_dtype.py',
  'stdlib-deep': 'loc_assign.py',
  'packaging': 'join_card.py',
  'data-engineering': 'center_spread.py',
  'databases-orm': 'chart_choice.py',
  'rag': 'reconcile.py',
  'fastapi': 'jinja_basic.py',
  'rapidfuzz-entity': 'mime_build.py',
  'computer-vision': 'locators.py',
  'rpa-advanced': 'preprocess.py',
  'streamlit-dashboards': 'choose_stack.py',
  'integrator-phase1': 'dag_states.py',
  'async-concurrency': 'risk_pyramid.py',
  'llm-agents': 'invariants_gen.py',
  'mlops': 'keys_constraints.py',
  'streaming-data': 'graph_model.py',
  'microservices': 'catalog.py',
  'advanced-models': 'framing.py',
  'cv-ai-integration': 'roc_auc_paso_a_paso.py',
  'ai-apis-advanced': 'kmeans1d_assign_update.py',
  'dbt-bigquery': 'wall_cpu_mem_cprofile.py',
  'integrator-phase2': 'pipeline.py',
  'architecture-ddd-decisions': 'functional_quality_attrs.py',
  'llm-finetuning': 'resources_methods_status.py',
  'llmops': 'dockerfile_layers_cache.py',
  'multimodal': 'lint_types_tests_matrix.py',
  'iac': 'object_relational_cache.py',
  'gpu-computing': 'windows_event_time_watermarks.py',
  'opensource': 'tracking_reproducibility.py',
  'ai-governance': 'embeddings_similarity.py',
  'tech-leadership': 'task_dataset_rubric.py',
  'integrator-final': 'traces_prompts_retrieval_tools.py',
  'career-strategy': 'stakeholders_jobs_success_cf1.py',
}

export interface PlaygroundDemo {
  title: string
  code: string
  expectedOutput?: string
  hint?: string
}

/** The theory example named for this section, as a playground demo, or null when none is named. */
export function theoryPlayground(sectionId: string, theory: TheoryBlock[]): PlaygroundDemo | null {
  const title = THEORY_PLAYGROUND[sectionId]
  if (!title) return null
  const block = theory.find((b) => b.code?.title === title)
  if (!block?.code) return null
  return { title, code: block.code.code, expectedOutput: block.code.output }
}
