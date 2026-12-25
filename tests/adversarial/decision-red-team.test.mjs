/**
 * Every "Decision red team" section under docs/process/ resolves five objections per decision.
 *
 * Correct behaviour: each `### D<n>` decision has at least five numbered items, and every item
 * carries a resolution label: `Fixed:`, `Does not apply:`, `Trade-off T<n>:` or `Gap:`.
 * Defects this catches: a decision added with fewer than five objections; an objection left
 * unresolved; a bare word such as "test" standing in for a resolution; a Trade-off with no ledger
 * number; and a doc whose red-team section vanished (zero decisions found).
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const DIR = 'docs/process'
// A label followed by its resolution text (at least three words), so a bare label cannot pass.
const LABEL = /(?:^|\s)(Fixed:|Does not apply:|Trade-off T\d+:|Gap:) \S+ \S+ \S+/

function redTeam(md) {
  const m = /^## (?:\d+\. )?Decision red team\s*$/m.exec(md)
  if (!m) return null
  const rest = md.slice(m.index + m[0].length)
  const end = rest.search(/\n## /)
  return end < 0 ? rest : rest.slice(0, end)
}

function problems(md) {
  const body = redTeam(md)
  if (body === null) return ['no "Decision red team" section']
  const decisions = body.split(/\n### /).slice(1)
  if (decisions.length === 0) return ['the red-team section lists no ### D<n> decision']
  const out = []
  for (const d of decisions) {
    const name = d.split('\n')[0].trim()
    if (!/^D\d+\b/.test(name)) out.push(`"${name}": heading must start with D<n>`)
    const items = [...d.matchAll(/^(\d+)\. (.+)$/gm)]
    if (items.length < 5) out.push(`${name}: ${items.length} numbered items, need at least 5`)
    for (const [, n, text] of items) if (!LABEL.test(` ${text} `)) out.push(`${name} item ${n}: no resolution label (Fixed:, Does not apply:, Trade-off T<n>:, Gap:)`)
  }
  return out
}

const item = (n, res) => `${n}. A way it could be wrong. ${res} the reason stated here.`
const GOOD = `## 10. Decision red team\n### D1 A choice\n${['Fixed:', 'Does not apply:', 'Trade-off T1:', 'Gap:', 'Fixed:'].map((r, i) => item(i + 1, r)).join('\n')}\n`

test('fixture: a complete red team passes', () => assert.deepEqual(problems(GOOD), []))

test('fixture: each defect is caught', () => {
  assert.match(problems(GOOD.replace(/^5\. .*$/m, '')).join(), /4 numbered items, need at least 5/)
  assert.match(problems(GOOD.replace('Gap:', 'test')).join(), /item 4: no resolution label/)
  assert.match(problems(GOOD.replace('Trade-off T1:', 'Trade-off:')).join(), /item 3: no resolution label/)
  assert.match(problems(GOOD.replace('Fixed: the reason stated here.', 'Fixed:')).join(), /item 1: no resolution label/)
  assert.match(problems(GOOD.replace('## 10. Decision red team', '## 10. Other')).join(), /no "Decision red team" section/)
  assert.match(problems('## Decision red team\nnothing\n').join(), /lists no ### D<n>/)
  assert.match(problems(GOOD.replace('### D1 A choice', '### A choice')).join(), /must start with D<n>/)
})

test(`every doc in ${DIR} with a Decision red team section carries a resolution label and text on each item`, () => {
  const docs = readdirSync(join(ROOT, DIR)).filter((f) => f.endsWith('.md'))
  const withRedTeam = docs.filter((f) => redTeam(readFileSync(join(ROOT, DIR, f), 'utf8')) !== null)
  assert.ok(withRedTeam.includes('REVIEW_ROLES.md'), `${DIR}/REVIEW_ROLES.md lost its "## 10. Decision red team" section`)
  const found = withRedTeam.flatMap((f) => problems(readFileSync(join(ROOT, DIR, f), 'utf8')).map((p) => `${DIR}/${f}: ${p}`))
  assert.deepEqual(found, [], found.join('\n'))
})
