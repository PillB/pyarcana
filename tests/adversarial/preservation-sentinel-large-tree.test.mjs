/**
 * The preservation sentinel reads a repository whose file list is larger than 1 MiB.
 *
 * Correct behaviour: the sentinel lists every tracked path at the base and at HEAD and compares
 * tests and migrations, however long the list is. Defect this catches: its git helper ran
 * execSync with Node's default maxBuffer of 1 MiB. On 11 Dec 2026 the repository's file list
 * passed that (15,425 paths, 1,053,530 bytes), execSync threw ENOBUFS, and PR 226 failed with
 * TESTS_MIGRATIONS_UNCOMPARABLE although it removed nothing. Every later PR would have failed
 * the same way. Removing `maxBuffer` from scripts/preservation_sentinel.mjs turns this file red.
 *
 * The fixture is a throwaway repository: a 52-section curriculum at the base, and the same
 * curriculum plus about 1.3 MB of paths at HEAD, all pointing at one blob so the test stays fast.
 */
import { after, it } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PROGRESS_FIELDS } from '../../src/lib/progress-sanitize.ts'
import { SECTION_ID_RENAMES_PATH } from '../../scripts/section_id_renames.mjs'
import { ROADMAP_PATH } from '../../scripts/preservation/roadmap_section_count.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const SENTINEL = join(ROOT, 'scripts/preservation_sentinel.mjs')
const ONE_MIB = 1024 * 1024
const dir = mkdtempSync(join(tmpdir(), 'sentinel-large-tree-'))
after(() => rmSync(dir, { recursive: true, force: true }))

const git = (args, input) =>
  execFileSync(
    'git',
    ['-c', 'user.name=sentinel-test', '-c', 'user.email=sentinel-test@example.invalid', '-c', 'commit.gpgsign=false', ...args],
    { cwd: dir, encoding: 'utf8', input, maxBuffer: 64 * ONE_MIB }
  ).trim()

function writeCurriculum() {
  const pad = (i) => String(i + 1).padStart(2, '0')
  const ids = Array.from({ length: 52 }, (_, i) => `section-${pad(i)}`)
  mkdirSync(join(dir, 'src/lib/course/sections'), { recursive: true })
  writeFileSync(join(dir, 'src/lib/course/index.ts'), ids.map((_, i) => `import { section${pad(i)} } from './sections/s${pad(i)}'`).join('\n') + '\n')
  ids.forEach((id, i) => writeFileSync(join(dir, `src/lib/course/sections/s${pad(i)}.ts`), `export const section${pad(i)} = {\n  id: '${id}',\n  index: ${i + 1},\n}\n`))
  writeFileSync(join(dir, 'src/lib/progress-sanitize.ts'), `export const PROGRESS_FIELDS = ${JSON.stringify(PROGRESS_FIELDS)}\n`)
  mkdirSync(dirname(join(dir, SECTION_ID_RENAMES_PATH)), { recursive: true })
  writeFileSync(join(dir, SECTION_ID_RENAMES_PATH), 'export const SECTION_ID_RENAMES: Readonly<Record<string, string>> = {\n}\n')
  mkdirSync(dirname(join(dir, ROADMAP_PATH)), { recursive: true })
  writeFileSync(join(dir, ROADMAP_PATH), ids.map((_, i) => `### S${i + 1} — Sección ${i + 1}\n`).join('\n'))
  mkdirSync(join(dir, 'tests'), { recursive: true })
  writeFileSync(join(dir, 'tests/kept.test.mjs'), '// a test the sentinel must still find at HEAD\n')
}

git(['init', '-q'])
writeCurriculum()
git(['add', '-A'])
git(['commit', '-q', '-m', 'base: 52 sections'])
const base = git(['rev-parse', 'HEAD'])

// About 1.3 MB of paths, staged straight into the index so no file is written to disk.
const blob = git(['hash-object', '-w', '--stdin'], 'filler\n')
const filler = Array.from({ length: 12000 }, (_, i) => `100644 ${blob}\tdocs/large-tree/${String(i).padStart(5, '0')}-${'x'.repeat(80)}.md`)
git(['update-index', '--index-info'], filler.join('\n') + '\n')
git(['commit', '-q', '-m', 'head: more than 1 MiB of paths'])

it('the fixture really holds a file list longer than 1 MiB', () => {
  const bytes = Buffer.byteLength(git(['ls-tree', '-r', '--name-only', 'HEAD']))
  assert.ok(bytes > ONE_MIB, `fixture lists only ${bytes} bytes of paths; it must pass ${ONE_MIB} to reach the defect`)
})

it('the sentinel compares tests and migrations and passes, with no ENOBUFS', () => {
  const env = { ...process.env }
  for (const key of ['PRESERVATION_BASE', 'GITHUB_BASE_SHA', 'GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE']) delete env[key]
  const run = spawnSync(process.execPath, [SENTINEL, '--base', base], { cwd: dir, encoding: 'utf8', env })
  const result = JSON.parse(readFileSync(join(dir, 'audit/safe-agent/preservation-sentinel-result.json'), 'utf8'))
  const unreadable = result.failures.filter((f) => /UNCOMPARABLE/.test(f.code))
  assert.deepEqual(unreadable, [], `the sentinel could not read the repository:\n${JSON.stringify(unreadable, null, 2)}`)
  assert.deepEqual(result.failures, [], `unexpected failures:\n${JSON.stringify(result.failures, null, 2)}`)
  assert.equal(run.status, 0, `sentinel exited ${run.status}\n${run.stderr}`)
})
