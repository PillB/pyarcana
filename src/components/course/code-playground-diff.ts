/**
 * Where a learner's output first differs from the expected output (UX report 21 Dec, M3). The
 * editor used to say only «Output diferente al esperado», so a learner with 40 printed lines had
 * to find the difference by eye; now it names the first line that differs and shows both sides.
 * Lines are compared after trimming trailing spaces, the same tolerance the pass check has for the
 * whole text (it trims both ends).
 */
export interface FirstDifference {
  /** 1-based line number. */
  line: number
  /** The expected line, or null when the learner printed more lines than expected. */
  expected: string | null
  /** The learner's line, or null when the output stops early. */
  actual: string | null
}

export function firstDifference(expected: string, actual: string): FirstDifference | null {
  const want = expected.trim().split('\n').map((l) => l.trimEnd())
  const got = actual.trim().split('\n').map((l) => l.trimEnd())
  const n = Math.max(want.length, got.length)
  for (let i = 0; i < n; i++) {
    const e = i < want.length ? want[i] : null
    const a = i < got.length ? got[i] : null
    if (e !== a) return { line: i + 1, expected: e, actual: a }
  }
  return null
}

/** The sentence under «Output diferente al esperado». */
export function describeDifference(d: FirstDifference): string {
  if (d.actual === null) return `Tu salida termina en la línea ${d.line - 1}; se esperaba una línea ${d.line}: «${d.expected}».`
  if (d.expected === null) return `Tu salida tiene una línea de más (${d.line}): «${d.actual}».`
  return `Primera diferencia en la línea ${d.line}. Se esperaba «${d.expected}» y tu código imprimió «${d.actual}».`
}
