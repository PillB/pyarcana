#!/usr/bin/env node
// Render every option (and step) of the given JSON files to PNG at 560px light (and 460px dark for the recommended).
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const { chromium } = createRequire(import.meta.url)('../../../../node_modules/playwright/index.js')
const THEME=fs.readFileSync(path.join(__dirname,'theme.css'),'utf8')
;(async()=>{ const b=await chromium.launch({...(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{})}); const p=await b.newPage({viewport:{width:600,height:800},deviceScaleFactor:1.5})
for (const f of process.argv.slice(2)) { const v=JSON.parse(fs.readFileSync(f,'utf8')); const dir=path.resolve(__dirname,'../preview/'+v.id); fs.mkdirSync(dir,{recursive:true})
  for (const o of v.options) { const list=o.svg?[['',o.svg]]:(o.steps||[]).map((s,i)=>[`-step${i+1}`,s.svg])
    for (const [suf,svg] of list) for (const [theme,w] of [['light',560],['dark',460]]) { if(theme==='dark'&&o.key!==v.recommended) continue
      await p.setContent(`<!doctype html><html class="${theme==='dark'?'dark':''}"><head><style>${THEME} body{margin:0;padding:8px;background:var(--card);color:var(--foreground);font-family:Inter,"DejaVu Sans",Arial,sans-serif;width:${w}px}svg{width:100%;height:auto;display:block}</style></head><body>${svg}</body></html>`)
      const out=`${dir}/${o.key}${suf}-${theme}.png`; await (await p.$('body')).screenshot({path:out}); console.log(out) } } }
await b.close() })().catch(e=>{console.error('REFUSED',e.message);process.exit(2)})
