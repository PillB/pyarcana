import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const gate = process.env.TEST_GATE_SCRIPT ?? fileURLToPath(new URL('./complexity_gate.mjs', import.meta.url))
const baseline = 'audit/fixer/complexity_baseline.json'
const source = 'src/debt.ts'
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const debt = (name, score) => `function ${name}(n: number) { ${Array.from({ length: score - 1 }, (_, n) => `if (n === ${n}) return ${n};`).join(' ')} return 0; }\n`
const legacy = { ceiling: 15, over_ceiling: 2, worst: 18, worst_offenders: [] }
const report = result => `${result.stdout}\n${result.stderr}`
const succeeded = result => assert.equal(result.status, 0, report(result))
const failed = (result, detail) => {
  assert.equal(result.status, 1, 'Expected refusal from the gate. ' + report(result))
  assert.match(report(result), detail)
}

function fixture(t, extra = '', aggregate = legacy) {
  const cwd = mkdtempSync(join(tmpdir(), 'pyarcana-complexity-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  mkdirSync(join(cwd, 'audit/fixer'), { recursive: true })
  mkdirSync(join(cwd, 'src'))
  const write = (path, text) => writeFileSync(join(cwd, path), text)
  const save = data => write(baseline, JSON.stringify(data))
  const load = () => JSON.parse(readFileSync(join(cwd, baseline), 'utf8'))
  const run = (args = [], env = {}) => spawnSync(process.execPath, [gate, ...args], {
    cwd, encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '', GITHUB_EVENT_PATH: '', ...env },
  })
  const original = debt('first', 18) + debt('second', 16) + extra
  const commit = () => {
    git(cwd, 'add', '.')
    git(cwd, 'commit', '-qm', 'fixture')
    return git(cwd, 'rev-parse', 'HEAD')
  }
  const migrate = () => { succeeded(run(['--update'])); return commit() }
  write(source, original)
  write('src/example.tsx', 'export const element = <div />;\n')
  save(aggregate)
  const parser = import.meta.resolve('eslint-config-next/typescript')
  write('eslint.config.mjs', `import next from ${JSON.stringify(parser)}
export default [{files:['**/*.ts','**/*.tsx'], languageOptions:{parser: next.find(config => config.languageOptions?.parser).languageOptions.parser}}];`)
  git(cwd, 'init', '-q', '-b', 'main')
  git(cwd, 'config', 'user.email', 'fixture@example.invalid')
  git(cwd, 'config', 'user.name', 'Fixture')
  const parent = commit()
  return { cwd, write, save, load, run, commit, migrate, original, parent }
}

test('aggregate equality cannot exchange an existing offender for a new function', t => {
  const f = fixture(t)
  f.migrate()
  f.write(source, f.original.replace('function second', 'function replacement'))
  failed(f.run(), /replacement/)
})

test('aggregate equality cannot conceal growth below the maximum', t => {
  const f = fixture(t)
  f.migrate()
  f.write(source, debt('first', 18) + debt('second', 17))
  failed(f.run(), /second/)
})

test('content and order-independent positions preserve unchanged legacy debt', t => {
  const f = fixture(t)
  f.migrate()
  f.write(source, '\n// moved and commented\n' + debt('second', 16) + debt('first', 18))
  succeeded(f.run())
  assert.equal(f.load().offenders.length, 2, 'Whitespace and declaration movement must retain both allowances.')
})

test('genuine reduction tightens the allowance and blocks reinflation', t => {
  const f = fixture(t)
  f.migrate()
  f.write(source, debt('first', 17) + debt('second', 15))
  succeeded(f.run())
  assert.deepEqual(f.load().offenders.map(entry => entry.score), [17], 'Record the lower score and remove fully paid debt.')
  f.commit()
  f.write(source, f.original)
  failed(f.run(), /first/)
})

test('malformed and missing baselines refuse a verdict', t => {
  const f = fixture(t)
  f.migrate()
  const valid = f.load()
  f.save({ ...valid, offenders: [...valid.offenders, valid.offenders[0]] })
  failed(f.run(), /duplicate/i)
  rmSync(join(f.cwd, baseline))
  failed(f.run(), /baseline/i)
})

test('a legacy migration cannot grandfather same-aggregate source edits', t => {
  const f = fixture(t)
  f.write(source, f.original.replace('function second', 'function replacement'))
  failed(f.run(['--update']), /source.*changed/i)
})

test('the dedicated scanner rejects inline and application-config suppression and parse errors', t => {
  const f = fixture(t)
  f.migrate()
  const result = f.load()
  f.save({ ...result, offenders: [] })
  f.write('eslint.config.mjs', `export default [{
    files:['**/*.ts','**/*.tsx'], processor:{preprocess:()=>[], postprocess:()=>[]}
  }];`)
  f.write(source, '/* eslint-disable complexity */\n' + f.original + debt('hidden', 17))
  failed(f.run(), /hidden/)
  f.write(source, f.original + 'let malformed = ;\n')
  failed(f.run(), /parsing error/i)
})

test('Actions trusts the PR base in a shallow checkout even if the candidate forges allowances', t => {
  const f = fixture(t)
  const base = f.migrate()
  const forgedSource = debt('forged', 17)
  const donor = fixture(t, forgedSource, { ...legacy, over_ceiling: 3 })
  donor.migrate()
  const forged = donor.load().offenders.find(entry => entry.identity.includes('forged'))
  assert.ok(forged, 'Use the scanner-produced identity and digest for the actual added function.')
  const shallow = join(f.cwd, 'shallow')
  git(f.cwd, 'clone', '-q', '--depth=1', `file://${f.cwd}`, shallow)
  const event = join(f.cwd, 'event.json')
  writeFileSync(event, JSON.stringify({ pull_request: { base: { sha: base } } }))
  const run = () => spawnSync(process.execPath, [gate], {
    cwd: shallow, encoding: 'utf8',
    env: { ...process.env, GITHUB_ACTIONS: 'true', GITHUB_EVENT_PATH: event, GITHUB_EVENT_NAME: 'pull_request' },
  })
  succeeded(run())

  rmSync(shallow, { recursive: true, force: true })
  f.write(source, f.original + forgedSource)
  const old = f.load()
  f.save({ ...old, offenders: [...old.offenders, forged] })
  f.commit()
  git(f.cwd, 'clone', '-q', '--depth=1', `file://${f.cwd}`, shallow)
  assert.equal(git(shallow, 'rev-parse', '--is-shallow-repository'), 'true', 'Exercise CI checkout depth.')
  assert.throws(() => git(shallow, 'cat-file', '-e', base), 'Before running, the base object must be missing.')
  failed(run(), /forged/)
  git(shallow, 'cat-file', '-e', base)
})

test('first Actions push uses the fork point even when main has since paid down debt', t => {
  const f = fixture(t)
  const fork = f.migrate()
  git(f.cwd, 'switch', '-c', 'curriculum/55')
  f.write('src/first-push.ts', 'export const practice = 1;\n')
  f.commit()
  git(f.cwd, 'switch', 'main')
  f.write(source, debt('first', 15) + debt('second', 15))
  succeeded(f.run())
  f.commit()

  const shallow = join(f.cwd, 'shallow')
  git(f.cwd, 'clone', '-q', '--depth=1', '--branch=curriculum/55', `file://${f.cwd}`, shallow)
  const event = join(f.cwd, 'event.json')
  writeFileSync(event, JSON.stringify({ before: '0'.repeat(40), created: true }))
  succeeded(spawnSync(process.execPath, [gate], {
    cwd: shallow, encoding: 'utf8',
    env: { ...process.env, GITHUB_ACTIONS: 'true', GITHUB_EVENT_PATH: event, GITHUB_EVENT_NAME: 'push' },
  }))
  assert.equal(git(shallow, 'merge-base', 'HEAD', 'FETCH_HEAD'), fork, 'The first push must use the historical allowance.')
  assert.equal(JSON.parse(readFileSync(join(shallow, baseline))).offenders.length, 2)
})
