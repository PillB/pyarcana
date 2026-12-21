/**
 * Asterisks in Python and in masked values must stay asterisks.
 *
 * renderInline paired any two `**` (and any two `*`) into emphasis. Prose that writes Python
 * or a masked value without backticks lost its operators (daily live test, 16 Dec 2026):
 *   S02 We Do hint  «print(-3**2) y print((-3)**2)»     → «print(-3<strong>2) y print((-3)</strong>2)»
 *   S09 We Do hint  «a***@ejemplo.pe tel=***1222»        → «a<em><strong>@ejemplo.pe tel=</strong></em>1222»
 * A learner told to print the second string saw a different one. 32 strings in 12 sections
 * rendered this way. The fix applies CommonMark's flanking rule (0.31 §6.2): a pair counts
 * only if its opening run can open and its closing run can close.
 *
 * Both behaviours are modeled: each defect case must render its asterisks literally, and each
 * intended emphasis (bold labels, «**L**ocal», bold around code) must still render. Mutation:
 * restoring the plain regex replacement for bold and italic turns the defect cases red.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { InlineText } from '../../src/components/course/RichText.tsx'

const render = (text: string) =>
  renderToStaticMarkup(createElement(InlineText, { text })).replace(/<span[^>]*>|<\/span>/g, '')

const LITERAL: Array<[string, string]> = [
  ['print(-3**2) y print((-3)**2); el assert solo pasa con (-3)**2.', 'S02 power operator'],
  ["'SAFE error en a***@ejemplo.pe tel=***1222'", 'S09 masked e-mail and phone'],
  ['{**defaults, **override} o defaults | override', 'collections dict unpacking'],
  ['Fórmula didáctica: base * 2**attempt.', 'performance-extreme backoff formula'],
  ['CONTINUE / REJECT_* / REQUEST_* (E3)', 'wildcard decision codes'],
  ['A*** Q*** R***', 'masked initials'],
]

for (const [text, label] of LITERAL) {
  test(`${label}: the asterisks render as written`, () => {
    const html = render(text)
    assert.doesNotMatch(html, /<(strong|em)>/, `${label} turned into emphasis:\n${html}`)
    assert.equal(html.replace(/&#x27;/g, "'"), text, 'the text itself changed')
  })
}

const EMPHASIS: Array<[string, RegExp]> = [
  ['- **Contexto:** un log.', /<strong>Contexto:<\/strong> un log\./],
  ['**LEGB**: orden — **L**ocal, **E**nclosing', /<strong>LEGB<\/strong>: orden — <strong>L<\/strong>ocal, <strong>E<\/strong>nclosing/],
  ['**0** = sigamos; **no-cero** = detente', /<strong>0<\/strong> = sigamos; <strong>no-cero<\/strong> = detente/],
  ['**`print()`** escribe', /<strong><code>print\(\)<\/code><\/strong> escribe/],
  ['un *énfasis* breve', /un <em>énfasis<\/em> breve/],
  ['enmascarar a `90****01` (2+****+2).\n- **Éxito:** listo', /\(2\+\*\*\*\*\+2\)\.\n- <strong>Éxito:<\/strong> listo/],
]

for (const [text, expected] of EMPHASIS) {
  test(`intended emphasis still renders: ${JSON.stringify(text).slice(0, 40)}`, () => {
    assert.match(render(text), expected)
  })
}
