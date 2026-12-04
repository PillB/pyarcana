#!/usr/bin/env node
/** Measure ESLint's classic cyclomatic complexity for each TypeScript code path in src. */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { globSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import { ESLint } from 'eslint'
import nextTypescript from 'eslint-config-next/typescript'
import ts from 'typescript'

const CEILING = 15
const BASELINE = 'audit/fixer/complexity_baseline.json'
const SOURCES = ['src/**/*.ts', 'src/**/*.tsx']
const SHA = /^[0-9a-f]{40}$/
const ZERO_SHA = '0'.repeat(40)
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

function ensureCommit(sha) {
  try {
    git('cat-file', '-e', `${sha}^{commit}`)
  } catch {
    git('fetch', '--no-tags', '--no-write-fetch-head', '--depth=1', 'origin', sha)
  }
}

function trustedCommit() {
  if (process.env.GITHUB_ACTIONS !== 'true') return git('rev-parse', 'HEAD')
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'))
  const isPush = process.env.GITHUB_EVENT_NAME === 'push'
  const isPullRequest = process.env.GITHUB_EVENT_NAME === 'pull_request'
  const sha = isPullRequest ? event.pull_request?.base?.sha : isPush ? event.before : undefined
  if (!SHA.test(sha)) throw new Error('GitHub event does not supply a valid pull-request base or push predecessor SHA.')
  if (sha !== ZERO_SHA) {
    ensureCommit(sha)
    return sha
  }

  if (!isPush || event.created !== true) throw new Error('An all-zero predecessor is valid only for a newly created branch.')

  // A newly created branch has no preceding SHA. Resolve where it diverged
  // from main, even when the default Actions checkout has only one commit.
  const history = git('rev-parse', '--is-shallow-repository') === 'true' ? ['--unshallow'] : []
  git('fetch', '--no-tags', ...history, 'origin', 'refs/heads/main')
  return git('merge-base', 'HEAD', 'FETCH_HEAD')
}

function validAllowance(entry) {
  return entry && typeof entry.file === 'string' && /^src\/.+\.tsx?$/.test(entry.file) &&
    typeof entry.identity === 'string' && entry.identity && /^[0-9a-f]{64}$/.test(entry.digest) &&
    Number.isSafeInteger(entry.score) && entry.score > CEILING
}

function baselineFrom(raw, context) {
  const data = JSON.parse(raw)
  if (data?.ceiling !== CEILING) throw new Error(`${context}: expected ceiling ${CEILING}.`)
  if (data.version === undefined && Number.isInteger(data.over_ceiling) && data.over_ceiling >= 0 &&
      Number.isInteger(data.worst) && data.worst >= 0 && Array.isArray(data.worst_offenders)) return data
  if (data.version !== 2 || !Array.isArray(data.offenders)) throw new Error(`${context}: invalid baseline schema.`)

  const keys = new Set()
  for (const entry of data.offenders) {
    if (!validAllowance(entry)) {
      throw new Error(`${context}: invalid per-function allowance ${JSON.stringify(entry)}.`)
    }
    const key = JSON.stringify([entry.file, entry.identity, entry.digest])
    if (keys.has(key)) throw new Error(`${context}: duplicate allowance for ${entry.file} (${entry.identity}).`)
    keys.add(key)
  }
  return data
}

function declarationAt(file, message) {
  const position = file.getPositionOfLineAndCharacter(message.line - 1, message.column - 1)
  const predicates = {
    FunctionDeclaration: ts.isFunctionDeclaration,
    FunctionExpression: node => ts.isFunctionExpression(node) || ts.isMethodDeclaration(node) ||
      ts.isConstructorDeclaration(node) || ts.isGetAccessorDeclaration(node) || ts.isSetAccessorDeclaration(node),
    ArrowFunctionExpression: ts.isArrowFunction,
    StaticBlock: ts.isClassStaticBlockDeclaration,
  }
  const predicate = message.message.startsWith('Class field initializer')
    ? ts.isPropertyDeclaration : predicates[message.nodeType]

  function enclosing(node) {
    if (position < node.getFullStart() || position >= node.end) return undefined
    const child = ts.forEachChild(node, enclosing)
    if (child || predicate?.(node)) return child ?? node
    // ESLint can report an object method at the containing property's key.
    if ((ts.isPropertyAssignment(node) || ts.isPropertyDeclaration(node)) && node.initializer) {
      const value = ts.skipOuterExpressions(node.initializer, ts.OuterExpressionKinds.Parentheses)
      if (predicate?.(value)) return value
    }
    return undefined
  }

  const node = enclosing(file)
  if (!node) throw new Error(`${file.fileName}:${message.line}:${message.column}: cannot identify the TypeScript function for ${message.message}`)
  return node
}

// AST leaves preserve literal whitespace while omitting formatting and comments.
function tokens(node) {
  if (node.kind === ts.SyntaxKind.JSDocComment) return []
  const children = node.getChildren()
  return children.length ? children.flatMap(tokens) : [node.getText()]
}

function functionIdentity(node, kind) {
  const scope = [kind]
  for (let cursor = node; cursor && !ts.isSourceFile(cursor); cursor = cursor.parent) {
    if (ts.isCallExpression(cursor)) scope.push(`call ${tokens(cursor.expression).join(' ')}`)
    if (ts.isFunctionLike(cursor) || ts.isClassLike(cursor) || ts.isVariableDeclaration(cursor) ||
        ts.isPropertyDeclaration(cursor) || ts.isPropertyAssignment(cursor) || ts.isModuleDeclaration(cursor)) {
      if (cursor.name) scope.push(`${ts.SyntaxKind[cursor.kind]} ${tokens(cursor.name).join(' ')}`)
    }
  }
  return scope.reverse().join(' / ')
}

function offender(file, message) {
  const match = /^(.+) has a complexity of (\d+)\. Maximum allowed is (\d+)\.$/.exec(message.message)
  if (message.messageId !== 'complex' || !match || Number(match[3]) !== CEILING || Number(match[2]) <= CEILING) {
    throw new Error(`${file.fileName}:${message.line}:${message.column}: unexpected ESLint complexity diagnostic: ${message.message}`)
  }
  const node = declarationAt(file, message)
  return {
    file: file.fileName, identity: functionIdentity(node, match[1]),
    digest: createHash('sha256').update(JSON.stringify(tokens(node))).digest('hex'),
    score: Number(match[2]), line: message.line,
  }
}

async function scan(files) {
  const parser = nextTypescript.find(config => config.name === 'typescript-eslint/base')?.languageOptions?.parser
  if (!parser) throw new Error('The pinned Next.js TypeScript ESLint configuration no longer exports its parser.')
  if (!files.length) throw new Error('No TypeScript source files found in src.')
  const eslint = new ESLint({
    overrideConfigFile: true, allowInlineConfig: false, ignore: false,
    overrideConfig: { files: SOURCES, languageOptions: { parser }, rules: { complexity: ['error', CEILING] } },
  })
  const results = await eslint.lintFiles(files)
  const all = new Set(files.map(file => resolve(file)))
  const found = []
  for (const result of results) {
    if (!all.delete(result.filePath)) throw new Error(`Unexpected ESLint result for ${result.filePath}.`)
    if (!result.messages.length) continue
    const path = relative(process.cwd(), result.filePath)
    const invalid = result.messages.find(message => message.ruleId !== 'complexity')
    if (invalid) throw new Error(`${path}:${invalid.line ?? 1}:${invalid.column ?? 1}: ${invalid.message}`)
    const source = result.source ?? readFileSync(result.filePath, 'utf8')
    const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true)
    found.push(...result.messages.map(message => offender(file, message)))
  }
  if (all.size) throw new Error(`ESLint returned no scan result for ${[...all].slice(0, 5).join(', ')}.`)
  return found.sort((a, b) => a.file.localeCompare(b.file, 'en') || a.identity.localeCompare(b.identity, 'en') || a.digest.localeCompare(b.digest))
}

const debtIdentity = ({ file, identity }) => JSON.stringify([file, identity])

function debtFailures(current, allowances) {
  const oldGroups = Map.groupBy(allowances, debtIdentity)
  const failures = []
  for (const [key, group] of Map.groupBy(current, debtIdentity)) {
    const eligible = [...(oldGroups.get(key) ?? [])]
    const unmatched = group.filter(entry => {
      const index = eligible.findIndex(old => old.digest === entry.digest && old.score === entry.score)
      if (index < 0) return true
      eligible.splice(index, 1)
      return false
    })
    // Verify exact matches first. A uniquely attributable changed body may
    // continue carrying debt only if its score actually falls.
    if (unmatched.length === 1 && eligible.length === 1 && unmatched[0].score < eligible[0].score) continue
    for (const entry of unmatched) {
      const where = entry.line ? `${entry.file}:${entry.line}` : entry.file
      failures.push(`${where} (${entry.identity}): found ${entry.score}, prior allowance ${eligible.map(old => old.score).join(', ') || CEILING}. Reduce this function's complexity.`)
    }
  }
  return failures
}

function migrationAllowances(ref, prior, persisted, current, files, worst) {
  const tracked = new Set(git('ls-tree', '-r', '--name-only', '-z', ref, '--', 'src').split('\0').filter(f => /\.tsx?$/.test(f)))
  const changed = git('diff', '--name-only', ref, '--', 'src', 'package.json', 'bun.lock')
  if (changed || tracked.size !== files.length || files.some(file => !tracked.has(file))) {
    throw new Error('Legacy baseline migration refused: source or dependencies changed. Migrate on the unchanged trusted base.')
  }
  if (current.length !== prior.over_ceiling || worst !== prior.worst) {
    throw new Error(`Legacy baseline migration expected ${prior.over_ceiling} offenders and worst ${prior.worst}, got ${current.length} and ${worst}.`)
  }
  if (!persisted.offenders && !process.argv.includes('--update')) {
    throw new Error('Legacy baseline requires a one-time migration on unchanged source. Run node scripts/complexity_gate.mjs --update.')
  }
  return current
}

async function main() {
  const ref = trustedCommit()
  const prior = baselineFrom(git('show', `${ref}:${BASELINE}`), `${ref}:${BASELINE}`)
  const persisted = baselineFrom(readFileSync(BASELINE, 'utf8'), BASELINE)
  if (prior.offenders && !persisted.offenders) throw new Error('The per-function baseline cannot be downgraded.')
  const files = globSync(SOURCES, { exclude: ['**/node_modules'] })
  const current = await scan(files)
  const worst = Math.max(0, ...current.map(entry => entry.score))
  const trusted = prior.offenders ?? migrationAllowances(ref, prior, persisted, current, files, worst)
  const recorded = persisted.offenders ?? trusted
  const failures = [...debtFailures(current, recorded), ...debtFailures(recorded, trusted)]
  if (failures.length) {
    console.error(`FAIL: complexity ratchet:\n${[...new Set(failures)].join('\n')}`)
    process.exitCode = 1
    return
  }
  const offenders = current.map(({ line: _line, ...entry }) => entry)
  const next = { version: 2, ceiling: CEILING, offenders }
  // Validate before replacing the file, including duplicate anonymous identities.
  baselineFrom(JSON.stringify(next), 'scanned source')
  if (JSON.stringify(offenders) !== JSON.stringify(persisted.offenders)) {
    const temporary = `${BASELINE}.${process.pid}.tmp`
    writeFileSync(temporary, JSON.stringify(next, null, 1) + '\n')
    renameSync(temporary, BASELINE)
    console.log('Debt baseline tightened or migrated. Commit the generated baseline alongside the change.')
  }
  console.log(`complexity ceiling ${CEILING}: ${current.length} functions over, worst ${worst}`)
}

try {
  await main()
} catch (error) {
  console.error(`REFUSED: Complexity gate could not validate ${BASELINE}: ${error.message}`)
  process.exitCode = 1
}
