/**
 * Course strings carry inline markdown (`código`, **negrita**). Where a component prints such a
 * string as a raw JSX child, the learner reads the delimiters: the 21 Dec 2026 UX report found
 * "Un `venv` crea una frontera…" in every Autocheck explanation, "usa `.env.example`" in the
 * glossary, and backticks in figure captions and code-block titles across S01–S18.
 *
 * Correct: these fields go through InlineField or InlineText (an element) or plainInline (an attribute).
 * Defect: one of them is printed as `{x.caption}` and the backticks reach the page again.
 * The render tests go red if FigureShell stops rendering the markup; the source scan goes
 * red if any listed field is printed raw anywhere under src/components.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { plainInline } from '@/lib/inline-plain'
import { FigureShell } from '@/components/course/Figure'
import { CodeBlock } from '@/components/course/CodeBlock'

/** Fields whose values are authored with inline markdown in the course data. */
const MARKDOWN_FIELDS = ['caption', 'alt', 'explanation', 'definition', 'definitionEn']
/** A JSX child that prints one of them raw: `{q.explanation}` alone on a line or between tags. */
const RAW_CHILD = new RegExp(
  String.raw`(^|>)\s*\{\s*[A-Za-z_$][\w$.?]*\.(${MARKDOWN_FIELDS.join('|')})\s*\}\s*($|<)`,
)

function rawSites(source: string): string[] {
  return source.split('\n').filter((line) => RAW_CHILD.test(line)).map((l) => l.trim())
}

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return tsxFiles(path)
    return path.endsWith('.tsx') && !path.includes('__tests__') ? [path] : []
  })
}

/** Visible text of rendered markup: tags removed, so a backtick inside it is one the reader sees. */
const visibleText = (html: string) => html.replace(/<[^>]*>/g, '')

test('plainInline drops backtick and bold delimiters and keeps the code text', () => {
  assert.equal(plainInline('Un `venv` aísla **cada** proyecto'), 'Un venv aísla cada proyecto')
})

test('plainInline keeps single asterisks: *args and masked values are text, not emphasis', () => {
  assert.equal(plainInline('usa `*args` y oculta a***@x.pe'), 'usa *args y oculta a***@x.pe')
  assert.equal(plainInline('2 ** 3'), '2 ** 3')
})

test('a figure caption renders `code` as <code>, with no backtick left for the reader', () => {
  const html = renderToStaticMarkup(
    h(FigureShell, { figure: { id: 'f-test', caption: 'Asignar `b = a` no copia', alt: 'Diagrama de `b = a`' }, children: null }),
  )
  assert.match(html, /<code>b = a<\/code>/, `expected <code>b = a</code> in the caption, got: ${html}`)
  assert.ok(!visibleText(html).includes('`'), `a backtick reached the page: ${visibleText(html)}`)
})

test('a code block title renders `code` as <code>; a block with no title still shows its language', () => {
  const titled = renderToStaticMarkup(h(CodeBlock, { code: 'x = 1', language: 'python', title: 'Verificar `.env`' }))
  assert.ok(!visibleText(titled).includes('`'), `a backtick reached the title: ${visibleText(titled)}`)
  assert.match(titled, /<code>\.env<\/code>/)
  const untitled = renderToStaticMarkup(h(CodeBlock, { code: 'x = 1', language: 'python' }))
  assert.match(visibleText(untitled), /python/)
})

test('the scanner flags a raw markdown field and passes the InlineText form (it can fail)', () => {
  const defect = ['<strong>✓</strong>', '                  {q.explanation}', '<p className="sr-only">{figure.alt}</p>'].join('\n')
  assert.equal(rawSites(defect).length, 2, 'both raw prints must be flagged')
  const fixed = ['                  <InlineText text={q.explanation} />', '<p className="sr-only"><InlineText text={figure.alt} /></p>'].join('\n')
  assert.deepEqual(rawSites(fixed), [])
})

test('no component prints a markdown-bearing course field raw', () => {
  const offenders = tsxFiles('src/components').flatMap((file) =>
    rawSites(readFileSync(file, 'utf8')).map((line) => `${file}: ${line}`),
  )
  assert.deepEqual(
    offenders,
    [],
    `These print a field that holds inline markdown as raw text, so learners see backticks.\n` +
      `Wrap the value in <InlineField text={…} /> (element) or plainInline(…) (attribute):\n${offenders.join('\n')}`,
  )
})
