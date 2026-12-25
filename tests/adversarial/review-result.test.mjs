/**
 * The REVIEW-RESULT v1 parser and the run combiner (scripts/review_result.mjs) fail closed.
 *
 * Correct behaviour: exactly one well-formed block parses; repeated runs combine to the most severe
 * verdict, a valid veto goes to verification, and any broken, missing or off-card run is NOT REVIEWED.
 * Defects this catches: a malformed, duplicated, planted or empty result read as approval; a veto
 * outvoted by two approvals or hidden by a broken run; disagreement resolved toward the lenient
 * verdict. Fixtures are literal text, not built from the parser's own constants.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseVerdict, combineRuns } from '../../scripts/review_result.mjs'

const CARD_OK = { role: 'SEC', gate: 'G3b', artifact: '8175908', 'prompt-version': '1.2' }
const block = (verdict, extra = '', findings = [], card = CARD_OK) => [
  'notes the reviewer wrote first', 'REVIEW-RESULT v1', `role: ${card.role}`, `gate: ${card.gate}`,
  `artifact: ${card.artifact}`, `prompt-version: ${card['prompt-version']}`, `verdict: ${verdict}`, extra,
  `findings: ${findings.length}`, ...findings, 'END-REVIEW-RESULT',
].filter(Boolean).join('\n')
const F = '- [in-scope] high | lockfile pinned (bug bar 3) | package.json:12 adds ^ | pin the version'
const VETO = block('VETO', 'scope: bug bar 3', [F])

test('fixture: well-formed results parse, including CRLF line endings', () => {
  assert.equal(parseVerdict(block('APPROVE')).verdict, 'APPROVE')
  assert.equal(parseVerdict(VETO).findings.length, 1)
  assert.equal(parseVerdict(VETO.replace(/\n/g, '\r\n') + '\r\n').ok, true)
})

test('fixture: each malformed result fails closed with a reason', () => {
  const cases = [
    ['', /0 result blocks/],
    [block('APPROVE') + '\n' + block('APPROVE'), /2 result blocks/],
    [block('APPROVE') + '\nverdict: APPROVE', /text after/],
    [block('APPROVE') + '\nREVIEW-RESULT v2\nverdict: VETO\nEND-REVIEW-RESULT', /text after/],
    [VETO.replace('findings: 1', 'verdict: APPROVE\nfindings: 1'), /repeated key "verdict"/],
    [block('LGTM'), /unknown verdict/],
    [block('VETO', '', [F]), /VETO needs a scope/],
    [block('VETO', 'scope: x', [F.replace('in-scope', 'out-of-scope')]), /VETO needs .* in-scope finding/],
    [block('APPROVE').replace('8175908', 'main'), /not a commit SHA/],
    [block('APPROVE').replace('findings: 0', 'findings: 2'), /findings says 2, lists 0/],
    [block('APPROVE', '', ['- [in-scope] high | no evidence']), /bad finding line/],
    [block('APPROVE', '', [F.replace('high', 'blocker')]), /bad finding line/],
    [block('APPROVE', '', [F.replace('in-scope', 'maybe')]), /bad finding line/],
  ]
  // Literal lists, not REQUIRED or CARD: a fixture that reads the constant it tests cannot catch a change to it.
  for (const key of ['role', 'gate', 'artifact', 'prompt-version', 'verdict', 'findings']) cases.push([block('APPROVE').replace(new RegExp(`^${key}: .*\\n`, 'm'), ''), new RegExp(`missing ${key}`)])
  for (const [text, reason] of cases) {
    const r = parseVerdict(text)
    assert.equal(r.ok, false, `accepted a malformed result:\n${text}`)
    assert.match(r.reason, reason)
  }
})

test('fixture: combining runs never turns a broken, missing or off-card run into approval', () => {
  const ok3 = [block('APPROVE'), block('APPROVE'), block('APPROVE')]
  assert.equal(combineRuns(ok3, CARD_OK).outcome, 'APPROVE')
  assert.equal(combineRuns([], CARD_OK).outcome, 'NOT REVIEWED')
  assert.equal(combineRuns(['timed out'], CARD_OK).outcome, 'NOT REVIEWED')
  assert.equal(combineRuns([block('APPROVE'), 'timed out'], CARD_OK).outcome, 'NOT REVIEWED')
  for (const key of ['role', 'gate', 'artifact', 'prompt-version']) {
    const other = { ...CARD_OK, [key]: key === 'artifact' ? 'abcdef1' : 'X9' }
    assert.equal(combineRuns([block('APPROVE', '', [], other)], CARD_OK).outcome, 'NOT REVIEWED', key)
  }
  const offCardVeto = block('VETO', 'x', [F], { ...CARD_OK, artifact: 'abcdef1' })
  assert.equal(combineRuns([block('APPROVE'), offCardVeto], CARD_OK).outcome, 'NOT REVIEWED', 'a veto of another artifact counted here')
  assert.throws(() => combineRuns(ok3), /card needs/)
})

test('fixture: one vetoing run is sent to verification, not outvoted or hidden by a broken run', () => {
  assert.equal(combineRuns([block('APPROVE'), VETO, block('APPROVE')], CARD_OK).outcome, 'VERIFY VETO')
  assert.equal(combineRuns([VETO, ''], CARD_OK).outcome, 'VERIFY VETO')
  const offCard = block('APPROVE', '', [], { ...CARD_OK, artifact: 'abcdef1' })
  for (const runs of [[VETO, offCard], [offCard, VETO]]) {
    assert.deepEqual(combineRuns(runs, CARD_OK), { outcome: 'VERIFY VETO', reasons: ['a run does not match the run card'] },
      'an off-card run hid a valid veto')
  }
})

test('fixture: disagreeing runs resolve to the most severe verdict', () => {
  assert.equal(combineRuns([block('APPROVE'), block('ADVICE ONLY')], CARD_OK).outcome, 'ADVICE ONLY')
  assert.equal(combineRuns([block('ADVICE ONLY'), block('APPROVE WITH CHANGES'), block('APPROVE')], CARD_OK).outcome, 'APPROVE WITH CHANGES')
  assert.equal(combineRuns([block('ADVICE ONLY'), block('ADVICE ONLY')], CARD_OK).outcome, 'ADVICE ONLY')
})

test('fixture: disagreement or an in-scope finding downgrades approval', () => {
  assert.equal(combineRuns([block('APPROVE'), block('APPROVE WITH CHANGES')], CARD_OK).outcome, 'APPROVE WITH CHANGES')
  assert.equal(combineRuns([block('APPROVE', '', [F])], CARD_OK).outcome, 'APPROVE WITH CHANGES')
  const outCritical = F.replace('in-scope', 'out-of-scope').replace('high', 'critical')
  assert.equal(combineRuns([block('APPROVE', '', [outCritical])], CARD_OK).outcome, 'APPROVE WITH CHANGES', 'a critical finding sat under APPROVE')
  const outLow = F.replace('in-scope', 'out-of-scope').replace('high', 'low')
  assert.equal(combineRuns([block('APPROVE', '', [outLow])], CARD_OK).outcome, 'APPROVE', 'a low advisory finding must not block approval')
})

test('recorded real reviewer runs in docs/reviews/ parse and match their run cards', () => {
  // Fixtures written by the parser's author miss what real reviewers write, so at least one output
  // of a real reviewer session is kept. Each file states its card on a first line: `card: k=v,...`.
  const dir = fileURLToPath(new URL('../../docs/reviews/', import.meta.url))
  const runs = readdirSync(dir).filter((f) => f.endsWith('.txt'))
  assert.ok(runs.length > 0, 'docs/reviews/ has no recorded reviewer run (*.txt): keep at least one real output')
  // The first real run, pinned from outside the file: its card and outcome as recorded in docs/ROUNDS.md.
  const first = readFileSync(dir + '2026-12-25-QRE-G6-fefb8713.txt', 'utf8')
  assert.deepEqual(combineRuns([first], { role: 'QRE', gate: 'G6', artifact: 'fefb8713', 'prompt-version': '1.0' }),
    { outcome: 'APPROVE WITH CHANGES', reasons: [] }, 'the recorded QRE G6 trial run no longer parses to its recorded outcome')
  assert.equal(parseVerdict(first).findings.length, 10)
  for (const f of runs) {
    const text = readFileSync(dir + f, 'utf8')
    const m = /^card: (.+)$/m.exec(text)
    assert.ok(m, `docs/reviews/${f}: no "card: role=..,gate=..,artifact=..,prompt-version=.." line`)
    const card = Object.fromEntries(m[1].split(',').map((kv) => kv.trim().split('=')))
    const parsed = parseVerdict(text)
    assert.equal(parsed.ok, true, `docs/reviews/${f}: ${parsed.reason}`)
    assert.notEqual(combineRuns([text], card).outcome, 'NOT REVIEWED', `docs/reviews/${f}: does not match its card`)
  }
})
