// Tipos del curso Python → Data Analyst/Scientist
// Estructura pedagógica: I Do / We Do / You Do (Gradual Release of Responsibility)

export interface LearningOutcome {
  text: string
}

export interface CodeExample {
  title?: string
  language: string
  code: string
  explanation?: string
  output?: string
}

export interface Callout {
  type: 'info' | 'warning' | 'success' | 'tip' | 'danger'
  title: string
  content: string
}

/**
 * A teaching diagram rendered next to the prose it explains.
 *
 * Figures are inline SVG components, not images: they follow the theme tokens,
 * scale without loss, and are checked by the same geometry gates as the rest of
 * the page. A figure earns its place only by removing work the prose was doing
 * badly — Mayer's coherence principle — so decorative diagrams are out of scope.
 */
export interface Figure {
  /** Key into the registry in src/components/course/figures/index.ts */
  id: string
  /** Shown under the figure. Carries the teaching point; never restates the prose. */
  caption: string
  /** What a screen-reader user needs to hear instead of seeing the figure. */
  alt: string
}

export interface SectionScreenshot {
  /** Record id in src/assets/sections/shots.json, also the PNG's file name. */
  id: string
  /** What the picture follows: a paragraph by index, the block's code, or its callout. */
  after: number | 'code' | 'callout'
}

/**
 * A teaching diagram anchored to one paragraph instead of to the block's end.
 *
 * The block-level `figure` slot sits after all the prose. When a block carries
 * several distinct scenes — the S01 opening teaches reproducibility, the four
 * setup pieces and Git's history in three consecutive paragraphs — one diagram
 * at the bottom can only illustrate one of them, and the other two paragraphs
 * keep doing the work alone. Anchoring each figure to the paragraph it explains
 * is the same spatial-contiguity move the screenshot records already make with
 * `after`; a figure without a valid anchor must fail loudly, never silently
 * move (SectionView warns in dev and the adversarial anchor test ships red).
 */
export interface AnchoredFigure extends Figure {
  /** 0-based index of the paragraph this figure follows. */
  after: number
}

export interface TheoryBlock {
  heading: string
  paragraphs: string[]
  code?: CodeExample
  callout?: Callout
  /**
   * Optional diagram, rendered between the prose and the code so it sits with
   * the words it explains (spatial contiguity) rather than in a gallery.
   */
  figure?: Figure
  /**
   * Optional paragraph-anchored diagrams, rendered right after the paragraph
   * named by `after`, so each scene's picture sits with the prose it explains.
   * A block may carry `figure` (end of prose) and `figures` (inline) together.
   */
  figures?: AnchoredFigure[]
  /**
   * Real screenshots of an interface the learner will operate. Only the seven the owner
   * approved exist (decision D23; D4 still rules out any other). Each sits right after the
   * prose it illustrates; its credit, alt, caption and guide live in its record, not here.
   */
  screenshots?: SectionScreenshot[]
  /** V3 stable id, e.g. S01-T1-A */
  subtopicId?: string
  /**
   * Optional deeper dive: rendered collapsed by default, so the main thread of
   * the section stays readable and the learner opens it only if they want it.
   * Omitted (the default) keeps the existing always-expanded behaviour, so no
   * existing block is affected.
   */
  optional?: boolean
}

export interface IDoStep {
  description: string
  /**
   * Before-code framing for novices: scenario, what to watch for, and how this
   * demo connects to the section story (Gradual Release — I Do).
   */
  preamble?: string
  code: CodeExample
  why: string
  /**
   * After-demo consolidation: principle learned, common misconception, link to We Do.
   */
  retrospective?: string
  /** V3 demo id, e.g. S01-T1-A-DEMO */
  demoId?: string
  subtopicId?: string
  /** Declared runtime: local-python | browser-pyodide */
  environment?: string
}

export interface WeDoStep {
  /**
   * Short card header (preferred). When absent, the UI falls back to a
   * truncated form of `instruction`.
   */
  title?: string
  /**
   * Newbie-facing framing shown above the task: context, goal, success criteria,
   * and constraints (Markdown/RichText).
   */
  preamble?: string
  /** Concrete task steps the learner must perform (body, not only the header). */
  instruction: string
  /** Primary hint (always present for backward compatibility) */
  hint: string
  /** V3: two progressive hints; UI shows both when present */
  hints?: string[]
  starterCode: CodeExample
  solutionCode: CodeExample
  /** V3 exercise id, e.g. S01-T1-A-E1 */
  id?: string
  subtopicId?: string
  kind?: 'guided' | 'independent' | 'transfer' | 'apply' | 'analyze' | string
  edgeCases?: string[]
  /** How the exercise is verified (tests / checklist / rubric) */
  tests?: string
  /** Immediate corrective / solution-side notes */
  feedback?: string
  /**
   * Metacognitive close after solution: what stuck, misconception repaired,
   * when to reuse (shown with the solution panel).
   */
  retrospective?: string
}

export interface YouDoProject {
  title: string
  context: string
  objectives: string[]
  requirements: string[]
  starterCode?: string
  /** Reference program, shown behind a closed reveal after the starter; never the starter itself. */
  solutionCode?: CodeExample
  portfolioNote: string
  rubric: { criterion: string; weight: string }[]
  /**
   * Post-project reflection / defense prompts to cement transfer and portfolio narrative.
   */
  retrospective?: string
}

export interface QuizQuestion {
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface SelfCheck {
  questions: QuizQuestion[]
}

export interface Resources {
  docs: { label: string; url: string; note?: string }[]
  books: { label: string; note: string; url?: string }[]
  courses: { label: string; url: string; note?: string }[]
}

/** V3 topic evaluation package (optional; full set lives in course-state/topic_evaluations). */
export interface TopicEvaluationTask {
  id: string
  title: string
  authentic?: boolean
  deliverable: string
}

export interface TopicEvaluation {
  id: string
  topic_id?: string
  title: string
  subtopics_covered?: string[]
  tasks: TopicEvaluationTask[]
  rubric_0_3: {
    correctness: string
    robustness: string
    maintainability: string
    responsible_use: string
  }
}

export interface CourseSection {
  id: string
  index: number
  title: string
  shortTitle: string
  tagline: string
  estimatedHours: number
  level: string
  phase?: 0 | 1 | 2 | 3
  icon: string // lucide icon name
  accentColor: string // tailwind gradient classes
  learningOutcomes: LearningOutcome[]
  jobRelevance: string
  theory: TheoryBlock[]
  iDo: {
    intro: string
    steps: IDoStep[]
  }
  weDo: {
    intro: string
    steps: WeDoStep[]
  }
  youDo: YouDoProject
  selfCheck: SelfCheck
  resources: Resources
  /** Optional V3 formative topic evaluations (4 per section when mounted). */
  topicEvaluations?: TopicEvaluation[]
}

export interface CourseMeta {
  title: string
  subtitle: string
  description: string
  totalSections: number
  totalHours: number
  targetRole: string
}
