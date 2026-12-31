#!/usr/bin/env node
// Proves the gate can fail: a clean fixture must PASS, a fixture with a 9px label, a hex colour and an
// off-canvas label must FAIL, and one with two overlapping labels must FAIL on overlap specifically.
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const here = path.dirname(fileURLToPath(import.meta.url))
const cases = [['good.json', 0, 'PASS'], ['bad.json', 1, 'colours only via var'], ['bad.json', 1, '≥ 11px'], ['bad.json', 1, 'inside the canvas'], ['overlap.json', 1, 'no overlapping labels']]
let bad = 0
for (const [fx, code, needle] of cases) {
  const r = spawnSync(process.execPath, [path.join(here, 'validate.mjs'), path.join(here, 'fixtures', fx)], { encoding: 'utf8' })
  const ok = r.status === code && r.stdout.includes(needle)
  if (!ok) bad++
  console.log(`${ok ? 'PASS' : 'FAIL'} ${fx}: expected exit ${code} with "${needle}", got exit ${r.status}${ok ? '' : `\n${r.stdout.slice(0, 400)}${r.stderr.slice(0, 400)}`}`)
}
process.exit(bad ? 1 : 0)
