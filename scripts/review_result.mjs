#!/usr/bin/env node
/**
 * Parses the REVIEW-RESULT v1 block every reviewer run must end with, and combines repeated runs of
 * one role at one gate (docs/process/REVIEW_ROLES.md, section 7 "Running a reviewer").
 *
 * Fails closed: a missing, duplicated or malformed block is "not reviewed", never approval.
 *
 *   node scripts/review_result.mjs --card role=SEC,gate=G3b,artifact=8175908,prompt-version=1.0 run1.txt [run2.txt ...]
 *
 * Prints the combined outcome as JSON and exits 0 for APPROVE, 1 for anything else, 2 on bad usage.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const VERDICTS = new Set(['APPROVE', 'APPROVE WITH CHANGES', 'VETO', 'ADVICE ONLY'])
const REQUIRED = ['role', 'gate', 'artifact', 'prompt-version', 'verdict', 'findings']
const CARD = ['role', 'gate', 'artifact', 'prompt-version']
/** Least to most severe. Disagreeing runs resolve to the most severe verdict (fail safe). */
const SEVERITY = ['APPROVE', 'ADVICE ONLY', 'APPROVE WITH CHANGES', 'VETO']
const FINDING = /^- \[(in-scope|out-of-scope)\] (critical|high|medium|low) \| [^|]+ \| [^|]+ \| [^|]+$/

function fields(body) {
  const out = {}
  for (const m of body.matchAll(/^([a-z-]+): (.+)$/gm)) {
    if (m[1] in out) return { repeated: m[1] }
    out[m[1]] = m[2].trim()
  }
  return out
}

function shapeProblem(f) {
  if (f.repeated) return `repeated key "${f.repeated}"`
  const missing = REQUIRED.filter((k) => !f[k])
  if (missing.length) return `missing ${missing.join(', ')}`
  if (!VERDICTS.has(f.verdict)) return `unknown verdict "${f.verdict}"`
  if (!/^[0-9a-f]{7,40}$/.test(f.artifact)) return 'artifact is not a commit SHA'
  return null
}

function findingsProblem(f, findings) {
  if (Number(f.findings) !== findings.length) return `findings says ${f.findings}, lists ${findings.length}`
  const bad = findings.find((l) => !FINDING.test(l))
  if (bad) return `bad finding line "${bad}"`
  const vetoOk = f.scope && findings.some((l) => l.startsWith('- [in-scope]'))
  return f.verdict === 'VETO' && !vetoOk ? 'VETO needs a scope and an in-scope finding' : null
}

export function parseVerdict(text) {
  const clean = String(text).replace(/\r\n/g, '\n').trimEnd()
  const blocks = [...clean.matchAll(/^REVIEW-RESULT v1\n([\s\S]*?)\nEND-REVIEW-RESULT$/gm)]
  if (blocks.length !== 1) return { ok: false, reason: `${blocks.length} result blocks, need exactly 1` }
  // The one matched block must be what ends the output: a later malformed block (another version,
  // a planted VETO) that also ends with END-REVIEW-RESULT is not ignored (Codex on #239).
  if (blocks[0].index + blocks[0][0].length !== clean.length) return { ok: false, reason: 'text after the result block' }
  const body = blocks[0][1]
  const f = fields(body)
  const findings = body.split('\n').filter((l) => l.startsWith('- '))
  const reason = shapeProblem(f) ?? findingsProblem(f, findings)
  return reason ? { ok: false, reason } : { ok: true, ...f, findings }
}

/**
 * k runs that were all started with the same run card. Each must match the card. A valid VETO in any
 * run goes to verification even if another run broke (a majority vote would drop real defects).
 * Otherwise the most severe verdict across runs stands; an in-scope, critical or high finding is at least APPROVE WITH CHANGES.
 */
export function combineRuns(texts, card) {
  if (!card || CARD.some((k) => !card[k])) throw new Error(`card needs ${CARD.join(', ')}`)
  const runs = texts.map(parseVerdict)
  // An off-card run is one broken run: it must not hide a valid veto from another (Codex on #254).
  const onCard = (r) => CARD.every((k) => r[k] === card[k])
  const valid = runs.filter((r) => r.ok && onCard(r))
  const reasons = runs.filter((r) => !valid.includes(r)).map((r) => (r.ok ? 'a run does not match the run card' : r.reason))
  if (runs.length === 0) return { outcome: 'NOT REVIEWED', reasons: ['no runs'] }
  if (valid.some((r) => r.verdict === 'VETO')) return { outcome: 'VERIFY VETO', reasons }
  if (reasons.length) return { outcome: 'NOT REVIEWED', reasons }
  // An in-scope finding, or any critical or high finding, cannot sit under a plain APPROVE (QRE trial
  // review of fefb8713, finding 6: a critical out-of-scope finding combined to APPROVE).
  const serious = (l) => l.startsWith('- [in-scope]') || / (critical|high) \| /.test(l)
  const inScope = valid.some((r) => r.findings.some(serious))
  const agree = new Set(valid.map((r) => r.verdict)).size === 1
  const worst = SEVERITY[Math.max(...valid.map((r) => SEVERITY.indexOf(r.verdict)), inScope ? 2 : 0)]
  return { outcome: worst, reasons: agree ? [] : ['runs disagree: the most severe verdict stands'] }
}

function main(argv) {
  const at = argv.indexOf('--card')
  if (at < 0 || !argv[at + 1] || argv.length < at + 3) {
    console.error('usage: node scripts/review_result.mjs --card role=R,gate=G,artifact=SHA,prompt-version=V run1.txt [run2.txt ...]')
    process.exit(2)
  }
  const card = Object.fromEntries(argv[at + 1].split(',').map((kv) => kv.split('=')))
  const files = argv.slice(at + 2)
  const result = combineRuns(files.map((f) => readFileSync(f, 'utf8')), card)
  console.log(JSON.stringify({ card, files, ...result }, null, 1))
  process.exit(result.outcome === 'APPROVE' ? 0 : 1)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2))
