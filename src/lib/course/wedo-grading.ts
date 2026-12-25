/**
 * Which We Do steps the in-page editor can grade (UX report 25 Dec: the We Do had no autograder;
 * a learner could only read the solution). The editor compares the learner's printed output with the
 * solution's pinned output, so a step is graded only where that output reproduces in the browser.
 *
 * Measured 2026-12-25 by running every We Do solution in Pyodide 0.26.2 through the app's worker,
 * stdout only, as the editor grades: 1,202 of 1,227 reproduce. The 25 that don't fall into two kinds,
 * both listed here so the rule is checkable without a browser:
 * - the solution imports a package Pyodide does not ship (openpyxl, python-docx, pypdf, PyMuPDF):
 *   the editor is not offered, because the code cannot run;
 * - the output depends on the learner's machine (Python version, today's date, the filesystem's
 *   timestamp precision, the pinned pandas 3 dtype names): the editor runs, but does not grade.
 */

/** Import names Pyodide 0.26.2 cannot load. */
export const NOT_IN_BROWSER = ['openpyxl', 'docx', 'pypdf', 'fitz', 'pymupdf'] as const

/** Step id → why its output differs in the browser. */
export const MACHINE_DEPENDENT: Record<string, string> = {
  'S01-T1-A-E1': 'imprime la versión de Python de tu máquina',
  'S01-T1-A-E2': 'imprime la versión de Python de tu máquina',
  'S01-T4-A-E2': 'imprime la fecha de hoy',
  'S08-T4-A-E2': 'el sistema de archivos del navegador no guarda la fecha en nanosegundos',
  'S15-T4-A-E3': 'el navegador trae pandas 2, que llama object al tipo que pandas 3 llama str',
}

export type WeDoGrading =
  | { mode: 'graded'; expectedOutput: string }
  | { mode: 'ungraded'; reason: string }
  | { mode: 'unavailable'; module: string }

const importsModule = (code: string, name: string) =>
  new RegExp(`^\\s*(?:from\\s+${name}(?:\\.|\\s)|import\\s+${name}(?:\\.|\\s|,|$))`, 'm').test(code)

export function weDoGrading(step: {
  id?: string
  starterCode: { code: string; language: string }
  solutionCode: { code: string; output?: string }
}): WeDoGrading | null {
  if (step.starterCode.language !== 'python') return null
  const missing = NOT_IN_BROWSER.find((m) => importsModule(step.solutionCode.code, m) || importsModule(step.starterCode.code, m))
  if (missing) return { mode: 'unavailable', module: missing }
  const reason = step.id ? MACHINE_DEPENDENT[step.id] : undefined
  if (reason || !step.solutionCode.output) return { mode: 'ungraded', reason: reason ?? 'esta solución no fija una salida' }
  return { mode: 'graded', expectedOutput: step.solutionCode.output }
}
