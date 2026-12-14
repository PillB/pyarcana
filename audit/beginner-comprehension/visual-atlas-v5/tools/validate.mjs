#!/usr/bin/env node
// Gate for visual-alternative JSON files. Usage: node validate.mjs options/*.json
// Exit 0 = all PASS; 1 = at least one FAIL (each finding: where / expected / actual / next step); 2 = REFUSED.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const { chromium } = createRequire(import.meta.url)('../../../../node_modules/playwright/index.js')

const THEME = fs.readFileSync(path.join(__dirname, 'theme.css'), 'utf8')
const ALLOWED_VARS = new Set(['--foreground', '--muted-foreground', '--card', '--muted', '--border', '--background', '--primary', '--fig-1', '--fig-2', '--fig-3', '--fig-4', '--fig-5', '--font-mono'])
const TEXT_SAFE = ['--foreground', '--muted-foreground', '--fig-1', '--fig-2', '--fig-3', '--fig-4', '--fig-5']
const REQ = ['id', 'section', 'anchor', 'objective', 'misconception', 'options', 'recommended', 'recommendation_reason']
const OPT_REQ = ['key', 'name', 'format', 'caption', 'alt', 'rationale', 'expert_objection', 'mitigation', 'scores']
const SCORE_KEYS = ['correctness', 'novice_comprehension', 'cognitive_load', 'accessibility', 'mobile', 'maintenance']
const fails = []
let checked = 0
let current = ''
const F = (where, expected, actual, next) => fails.push({ file: current, where, expected, actual, next })

function svgsOf(o) {
  const out = o.svg ? [['svg', o.svg]] : []
  ;(o.steps || []).forEach((s, i) => out.push([`steps[${i}]`, s.svg && s.text ? s.svg : null]))
  return out
}

function checkViz(v) {
  const W = `${v.id || '?'}`
  for (const k of REQ) if (v[k] === undefined || v[k] === '') F(W, `field ${k}`, 'missing', 'add it')
  if (typeof v.anchor?.quote !== 'string' || v.anchor.quote.length < 20) F(W, 'anchor.quote = verbatim paragraph excerpt ≥20 chars', 'missing/short', 'copy the exact text from the inventory')
  if (!['A', 'B', 'C'].includes(v.recommended)) F(W, 'recommended ∈ A|B|C', v.recommended, 'pick one')
  if (!Array.isArray(v.options) || v.options.length !== 3) { F(W, 'exactly 3 options', String(v.options?.length), 'design 3'); return [] }
  const fmts = new Set(v.options.map((o) => o.format))
  if (fmts.size < 3) F(W, '3 distinct representation formats', v.options.map((o) => o.format).join(','), 'make the alternatives genuinely different')
  return v.options.flatMap((o) => checkOption(`${W}/${o.key}`, o))
}

function checkOption(OW, o) {
  for (const k of OPT_REQ) if (o[k] === undefined || o[k] === '') F(OW, `field ${k}`, 'missing', 'add it')
  for (const k of SCORE_KEYS) if (![1, 2, 3].includes(o.scores?.[k])) F(OW, `scores.${k} ∈ {1,2,3}`, String(o.scores?.[k]), 'score with the rubric')
  if (o.alt && o.alt.length < 60) F(OW, 'alt ≥ 60 chars (a real text equivalent)', o.alt.length, 'write a full description')
  const svgs = svgsOf(o)
  if (!svgs.length) F(OW, 'svg or steps[]', 'none', 'add a rendering')
  return svgs.map(([where, svg]) => [`${OW}/${where}`, svg])
}

function checkStatic(SW, svg) {
  if (!svg) { F(SW, 'step with svg and text', 'missing', 'add both'); return false }
  const hard = svg.match(/(fill|stroke|color|stop-color)\s*[=:]\s*["']?\s*(#[0-9a-fA-F]{3,8}|rgb|hsl|oklch|black|white|red|green|blue|gray|grey)/)
  if (hard) F(SW, 'colours only via var(--token) (dark mode)', hard[0], 'use var(--fig-N) / var(--foreground)…')
  for (const m of svg.matchAll(/var\((--[a-z0-9-]+)\)/g)) if (!ALLOWED_VARS.has(m[1])) F(SW, 'known token', m[1], `use one of ${[...ALLOWED_VARS].join(' ')}`)
  if (/<script|\son[a-z]+=|<foreignObject|<image/i.test(svg)) F(SW, 'no script/handlers/foreignObject/image', 'found', 'pure SVG only')
  const vb = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/)
  if (!vb || +vb[1] !== 560) F(SW, 'viewBox="0 0 560 H"', vb ? vb[0] : 'none', 'use the 560-wide canvas')
  return true
}

// Runs in the page: measures every <text> of the one SVG on screen.
function measure(textSafe) {
  const s = document.querySelector('#w svg')
  if (!s || document.querySelector('parsererror')) return { err: s ? 'parse error' : 'no <svg> root' }
  const sb = s.getBoundingClientRect()
  const scale = sb.width / s.viewBox.baseVal.width
  const boxes = [...s.querySelectorAll('text')].map((t) => ({ el: t, t: (t.textContent || '').trim().slice(0, 40), r: t.getBoundingClientRect(), px: parseFloat(getComputedStyle(t).fontSize) * scale }))
  const named = boxes.filter((x) => x.t)
  const outside = (r) => r.left < sb.left - 1 || r.right > sb.right + 1 || r.top < sb.top - 1 || r.bottom > sb.bottom + 1
  const clipped = named.filter((x) => outside(x.r)).map((x) => x.t)
  const small = named.filter((x) => x.px < 10.95).map((x) => `${x.t} (${x.px.toFixed(1)}px)`)
  const overlaps = []
  named.forEach((a, i) => named.slice(i + 1).forEach((c) => {
    const w = Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left)
    const h = Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top)
    const area = Math.min(a.r.width * a.r.height, c.r.width * c.r.height)
    if (w > 1 && h > 2 && area > 0 && (w * h) / area > 0.15) overlaps.push(`"${a.t}" ~ "${c.t}"`)
  }))
  const badFill = boxes.map((x) => [x.t, (x.el.getAttribute('fill') || x.el.closest('[fill]')?.getAttribute('fill') || '').match(/var\((--[a-z0-9-]+)\)/)])
    .filter(([, m]) => m && !textSafe.includes(m[1])).map(([t, m]) => `${t.slice(0, 30)} fill=${m[1]}`)
  return { clipped, overlaps, small, badFill }
}

async function renderCheck(page, SW, svg, theme, width) {
  await page.setContent(`<!doctype html><html class="${theme === 'dark' ? 'dark' : ''}"><head><style>${THEME} body{margin:0;background:var(--card);color:var(--foreground);font-family:Inter,"DejaVu Sans",Arial,sans-serif} #w{width:${width}px} #w svg{width:100%;height:auto;display:block}</style></head><body><div id="w">${svg}</div></body></html>`)
  const r = await page.evaluate(measure, TEXT_SAFE)
  const where = `${SW} @${width}px ${theme}`
  if (r.err) { F(where, 'renderable SVG', r.err, 'fix the markup'); return false }
  if (r.clipped.length) F(where, 'all text inside the canvas', `clipped: ${r.clipped.slice(0, 4).join(' | ')}`, 'move/shorten labels or enlarge the viewBox height')
  if (r.overlaps.length) F(where, 'no overlapping labels', r.overlaps.slice(0, 4).join(' | '), 're-space labels')
  if (r.small.length && width === 460) F(where, 'rendered text ≥ 11px at 460px (font-size ≥ 14 in viewBox units)', r.small.slice(0, 4).join(' | '), 'use font-size 14+')
  if (r.badFill.length && theme === 'light' && width === 560) F(where, 'text fill is a text-safe token', r.badFill.slice(0, 3).join(' | '), 'text uses --foreground/--muted-foreground/--fig-N')
  return true
}

async function checkFile(page, file) {
  current = path.basename(file)
  let d
  try { d = JSON.parse(fs.readFileSync(file, 'utf8')) } catch (e) { F('file', 'valid JSON', e.message, 'fix the JSON syntax'); return }
  for (const v of Array.isArray(d) ? d : [d]) {
    for (const [SW, svg] of checkViz(v)) {
      checked++
      if (!checkStatic(SW, svg)) continue
      for (const theme of ['light', 'dark']) for (const width of [460, 560]) if (!(await renderCheck(page, SW, svg, theme, width))) break
    }
  }
}

const files = process.argv.slice(2)
if (!files.length) { console.error('REFUSED: no files given. Usage: node validate.mjs options/*.json'); process.exit(2) }
try {
  const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {})
  const page = await b.newPage({ viewport: { width: 1000, height: 800 } })
  for (const file of files) await checkFile(page, file)
  await b.close()
} catch (e) { console.error('REFUSED: validator could not run:', e.stack); process.exit(2) }
if (fails.length) {
  for (const f of fails) console.log(`FAIL ${f.file} :: ${f.where}\n   expected: ${f.expected}\n   actual:   ${f.actual}\n   next:     ${f.next}`)
  console.log(`\n${fails.length} finding(s) across ${checked} rendering(s).`)
  process.exit(1)
}
console.log(`PASS — ${checked} rendering(s) in ${files.length} file(s): schema, tokens, clipping, overlap, ≥11px at 460px, light+dark.`)
