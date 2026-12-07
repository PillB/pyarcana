#!/usr/bin/env node
// Validator for visual-alternative JSON files. Usage: node validate.cjs file1.json [file2.json ...]
// Exit 0 = all PASS; exit 1 = at least one FAIL (each finding printed with where/expected/actual/next step).
const fs = require('fs'); const path = require('path')
const { chromium } = require(require('path').resolve(__dirname,'../../../../node_modules/playwright'))
const THEME = fs.readFileSync(path.join(__dirname, 'theme.css'), 'utf8')
const ALLOWED_VARS = new Set(['--foreground','--muted-foreground','--card','--muted','--border','--background','--primary','--fig-1','--fig-2','--fig-3','--fig-4','--fig-5','--font-mono'])
const TEXT_FILL_OK = new Set(['--foreground','--muted-foreground','--fig-1','--fig-2','--fig-3','--fig-4','--fig-5'])
const REQ = ['id','section','anchor','objective','misconception','options','recommended','recommendation_reason']
const OPT_REQ = ['key','name','format','caption','alt','rationale','expert_objection','mitigation','scores']
const SCORE_KEYS = ['correctness','novice_comprehension','cognitive_load','accessibility','mobile','maintenance']
const fails = []; let checked = 0
const F = (file, where, expected, actual, next) => fails.push({ file: path.basename(file), where, expected, actual, next })
function svgsOf(o){ const out=[]; if (o.svg) out.push(['svg', o.svg]); (o.steps||[]).forEach((s,i)=>{ if(!s.svg||!s.text) out.push(['steps['+i+']', null]); else out.push(['steps['+i+']', s.svg]) }); return out }
;(async () => {
  const files = process.argv.slice(2); if (!files.length) { console.error('REFUSED: no files given. Usage: node validate.cjs out/*.json'); process.exit(2) }
  const b = await chromium.launch({ ...(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{}) })
  const page = await b.newPage({ viewport: { width: 1000, height: 800 } })
  for (const file of files) {
    let d; try { d = JSON.parse(fs.readFileSync(file,'utf8')) } catch (e) { F(file,'file','valid JSON',e.message,'fix JSON syntax'); continue }
    const viz = Array.isArray(d) ? d : [d]
    for (const v of viz) {
      const W = `${v.id||'?'}`
      for (const k of REQ) if (v[k]===undefined||v[k]==='') F(file,W,`field ${k}`,'missing','add it')
      if (!v.anchor || typeof v.anchor.quote !== 'string' || v.anchor.quote.length < 20) F(file,W,'anchor.quote = verbatim paragraph excerpt ≥20 chars','missing/short','copy the exact text from inventory')
      if (!Array.isArray(v.options) || v.options.length !== 3) { F(file,W,'exactly 3 options',String(v.options?.length),'design 3'); continue }
      const fmts = new Set(v.options.map(o=>o.format)); if (fmts.size < 3) F(file,W,'3 distinct representation formats',[...v.options.map(o=>o.format)].join(','),'make alternatives genuinely different representations')
      if (!['A','B','C'].includes(v.recommended)) F(file,W,'recommended ∈ A|B|C',v.recommended,'pick one')
      for (const o of v.options) {
        const OW = `${W}/${o.key}`
        for (const k of OPT_REQ) if (o[k]===undefined||o[k]==='') F(file,OW,`field ${k}`,'missing','add it')
        for (const k of SCORE_KEYS) { const s=o.scores?.[k]; if(![1,2,3].includes(s)) F(file,OW,`scores.${k} ∈ {1,2,3}`,String(s),'score with the rubric') }
        if (o.alt && o.alt.length < 60) F(file,OW,'alt ≥ 60 chars (a real text equivalent)',o.alt.length,'write a full description')
        const svgs = svgsOf(o); if (!svgs.length) F(file,OW,'svg or steps[]','none','add a rendering')
        for (const [where, svg] of svgs) {
          checked++
          const SW = `${OW}/${where}`
          if (!svg) { F(file,SW,'step with svg and text','missing','add both'); continue }
          const hex = svg.match(/(fill|stroke|color|stop-color)\s*[=:]\s*["']?\s*(#[0-9a-fA-F]{3,8}|rgb|hsl|oklch|black|white|red|green|blue|gray|grey)/); if (hex) F(file,SW,'colors only via var(--token) (dark mode)',hex[0],'replace with var(--fig-N)/var(--foreground)…')
          for (const m of svg.matchAll(/var\((--[a-z0-9-]+)\)/g)) if (!ALLOWED_VARS.has(m[1])) F(file,SW,'known token',m[1],'use '+[...ALLOWED_VARS].join(' '))
          if (/<script|on[a-z]+=|<foreignObject|<image/i.test(svg)) F(file,SW,'no script/handlers/foreignObject/image','found','pure SVG only')
          const vb = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/); if (!vb || +vb[1] !== 560) F(file,SW,'viewBox="0 0 560 H"',vb?vb[0]:'none','use the 560-wide canvas')
          for (const theme of ['light','dark']) for (const width of [460, 560]) {
            const html = `<!doctype html><html class="${theme==='dark'?'dark':''}"><head><style>${THEME} body{margin:0;background:var(--card);color:var(--foreground);font-family:Inter,"DejaVu Sans",Arial,sans-serif} #w{width:${width}px} #w svg{width:100%;height:auto;display:block}</style></head><body><div id="w">${svg}</div></body></html>`
            await page.setContent(html)
            const r = await page.evaluate(() => {
              const s = document.querySelector('#w svg'); if (!s) return { err: 'no <svg> root' }
              const pe = document.querySelector('parsererror'); if (pe) return { err: 'parse error' }
              const sb = s.getBoundingClientRect(); const texts=[...s.querySelectorAll('text')]
              const out = { clipped: [], overlaps: [], small: [], badFill: [], n: texts.length }
              const boxes = texts.map(t => { const r = t.getBoundingClientRect(); return { t: (t.textContent||'').trim().slice(0,40), r, fs: parseFloat(getComputedStyle(t).fontSize) * (sb.width / s.viewBox.baseVal.width) } })
              for (const x of boxes) {
                if (!x.t) continue
                if (x.r.left < sb.left - 1 || x.r.right > sb.right + 1 || x.r.top < sb.top - 1 || x.r.bottom > sb.bottom + 1) out.clipped.push(x.t)
                if (x.fs < 11 - 0.05) out.small.push(`${x.t} (${x.fs.toFixed(1)}px)`)
              }
              for (let i=0;i<boxes.length;i++) for (let j=i+1;j<boxes.length;j++) { const a=boxes[i].r,c=boxes[j].r; const w=Math.min(a.right,c.right)-Math.max(a.left,c.left), h=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top); if (w>1&&h>2) { const ar=Math.min(a.width*a.height,c.width*c.height); if (ar>0 && (w*h)/ar>0.15) out.overlaps.push(`"${boxes[i].t}" ~ "${boxes[j].t}"`) } }
              for (const t of texts) { const f = t.getAttribute('fill') || t.closest('[fill]')?.getAttribute('fill'); const m = f && f.match(/var\((--[a-z0-9-]+)\)/); if (f && m && !['--foreground','--muted-foreground','--fig-1','--fig-2','--fig-3','--fig-4','--fig-5'].includes(m[1])) out.badFill.push(`${(t.textContent||'').slice(0,30)} fill=${m[1]}`) }
              return out
            })
            const where = `${SW} @${width}px ${theme}`
            if (r.err) { F(file,where,'renderable SVG',r.err,'fix markup'); break }
            if (r.clipped.length) F(file,where,'all text inside the canvas',`clipped: ${r.clipped.slice(0,4).join(' | ')}`,'move/shorten labels or enlarge viewBox height')
            if (r.overlaps.length) F(file,where,'no overlapping labels',r.overlaps.slice(0,4).join(' | '),'re-space labels')
            if (r.small.length && width===460) F(file,where,'rendered text ≥ 11px at 460px (font-size ≥ 14 in viewBox units)',r.small.slice(0,4).join(' | '),'use font-size 14+')
            if (r.badFill.length && theme==='light' && width===560) F(file,where,'text fill is a text-safe token',r.badFill.slice(0,3).join(' | '),'text uses --foreground/--muted-foreground/--fig-N')
          }
        }
      }
    }
  }
  await b.close()
  if (fails.length) { for (const f of fails) console.log(`FAIL ${f.file} :: ${f.where}\n   expected: ${f.expected}\n   actual:   ${f.actual}\n   next:     ${f.next}`); console.log(`\n${fails.length} finding(s) across ${checked} rendering(s).`); process.exit(1) }
  console.log(`PASS — ${checked} rendering(s) in ${files.length} file(s): schema, tokens, clipping, overlap, ≥11px at 460px, light+dark.`)
})().catch(e => { console.error('REFUSED: validator crashed:', e.stack); process.exit(2) })
