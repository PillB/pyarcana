/**
 * A chosen answer option tells assistive technology that it is chosen.
 *
 * The Autocheck (SectionView QuizTab) and the section exam (ExamView) draw each option as a
 * <button> and mark the learner's choice only by colour: a primary border and a filled letter
 * badge. Nothing in the accessibility tree changed, so a screen-reader user heard «botón, A …»
 * before and after choosing and could not tell which answer they had given (WCAG 2.2 SC 4.1.2,
 * Name, Role, Value; SC 1.4.1, Use of Color). Found by the daily live test on S03, 17 Dec 2026:
 * after a click on option A, aria-pressed was null. The fix adds aria-pressed={isSelected}, the
 * pattern ReportBrowser and ResourcesPage already use for toggle buttons.
 *
 * Both behaviours are modeled: each option button must carry aria-pressed bound to the same
 * isSelected that drives its colour; the defect, a button whose only selected signal is a class,
 * is the shape this check rejects (mutation: removing either attribute turns its case red).
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const read = (p) => readFileSync(fileURLToPath(new URL(`../../src/components/course/${p}`, import.meta.url)), 'utf8')

/** The opening tag of the option <button>: the one whose data-testid template contains `marker`. */
function optionButton(src, marker) {
  const at = src.indexOf(marker)
  assert.ok(at > -1, `no option button with data-testid ${marker} — the component moved; update this test`)
  const open = src.lastIndexOf('<button', at)
  const close = src.indexOf('>', src.indexOf('className={cn(', at))
  return src.slice(open, close)
}

for (const [file, prefix] of [['SectionView.tsx', '`sc-q-${qIdx}-opt-${oIdx}`'], ['ExamView.tsx', '`exam-q-${q.id}-opt-${oIdx}`']]) {
  test(`${file}: the selected option is exposed as aria-pressed, not only as a colour`, () => {
    const tag = optionButton(read(file), prefix)
    assert.match(tag, /isSelected\s*\n?\s*\?\s*'border-primary/, 'the colour no longer keys on isSelected; re-check what aria-pressed should follow')
    assert.match(tag, /aria-pressed=\{isSelected\}/, `${file}: the option button has no aria-pressed bound to isSelected`)
  })
}
