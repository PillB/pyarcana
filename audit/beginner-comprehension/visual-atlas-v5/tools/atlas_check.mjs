import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('../../../../node_modules/playwright/index.js')
const ATLAS = process.argv[2] || '/tmp/pyarcana-atlas-v5/index.html'
const EXPECTED = (await import('node:fs')).readdirSync(new URL('../options/', import.meta.url)).filter((f) => f.endsWith('.json')).length
import { readFileSync } from 'node:fs'
const b = await chromium.launch({ ...(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{}) })
let fails = 0
for (const [w,h] of [[320,800],[390,844],[1280,900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, permissions: ['clipboard-read','clipboard-write'] })
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()) })
  await p.goto('file://'+ATLAS)
  await p.evaluate(()=>document.querySelectorAll("details").forEach(d=>d.open=true))
  const r = await p.evaluate(() => {
    const ids=[...document.querySelectorAll('[id]')].map(e=>e.id); const dup=ids.filter((x,i)=>ids.indexOf(x)!==i)
    const dangling=[]; for (const s of document.querySelectorAll('svg')) { const html=s.outerHTML; for (const m of html.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)) { const id=m[1]||m[2]; if(!s.querySelector('#'+CSS.escape(id))) dangling.push(id) } }
    const over = document.documentElement.scrollWidth - innerWidth
    const wide=[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1&&!e.closest('.intro table')&&!e.closest('svg')}).slice(0,5).map(e=>e.tagName+'.'+e.className+':'+(e.textContent||'').slice(0,30))
    return { slots: document.querySelectorAll('section.slot[id]').length, dup: [...new Set(dup)].slice(0,10), dangling: dangling.slice(0,10), over, wide, svgs: document.querySelectorAll('svg').length }
  })
  const st = p.locator('.stepper').first(); await st.locator('.next').click(); const c = await st.locator('.count').innerText()
  await p.locator('.choice input[type=radio]').first().check()
  await p.selectOption('#fsec','S02'); const vis = await p.locator('main section.slot[id]:not(.hide)').count(); await p.selectOption('#fsec','')
  await p.fill('#fq','zzzqqq'); const none = await p.locator('main section.slot[id]:not(.hide)').count(); await p.fill('#fq','')
  await p.click('#exp'); const txt = await p.locator('#expbox').inputValue()
  const ok = r.slots===EXPECTED && !r.dup.length && !r.dangling.length && r.over<=1 && !r.wide.length && c==='Paso 2 de '+(await st.locator('.frame').count()) && vis>0 && vis<EXPECTED && none===0 && JSON.parse(txt).choices && !errs.length
  if(!ok) fails++
  console.log(`${ok?'PASS':'FAIL'} ${w}px slots=${r.slots} svgs=${r.svgs} dupIds=${JSON.stringify(r.dup)} dangling=${JSON.stringify(r.dangling)} overflow=${r.over} wide=${JSON.stringify(r.wide)} stepper="${c}" S02=${vis} emptySearch=${none} export=${Object.keys(JSON.parse(txt).choices).length} errs=${errs.slice(0,3)}`)
  if (w===390) { await p.locator('#S01-repro-two-machines').screenshot({path:'/tmp/pyarcana-atlas-v5-390-s01a.png'}) }
  if (w===1280) { await p.locator('#S01-terminal-shell-venv').screenshot({path:'/tmp/pyarcana-atlas-v5-1280-s01b.png'}); await p.evaluate(()=>document.documentElement.dataset.theme='dark'); await p.locator('#S01-commit-push-clone').screenshot({path:'/tmp/pyarcana-atlas-v5-1280-s01c-dark.png'}) }
  await ctx.close()
}
await b.close(); process.exit(fails?1:0)
