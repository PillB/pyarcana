/** Contract: a We Do draft survives its editor being unmounted, and Reiniciar forgets it. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readDraft, writeDraft } from '../../src/components/course/code-drafts'

test('a draft is read back under its own key only', () => {
  writeDraft('S02-T1-A-E1', 'print(1)', 'pass')
  assert.equal(readDraft('S02-T1-A-E1'), 'print(1)', 'the learner lost their code')
  assert.equal(readDraft('S02-T1-A-E2'), undefined, 'one exercise showed the draft of another')
})

test('emptying the editor is a draft, and going back to the starter is not', () => {
  writeDraft('empty', '', 'pass')
  assert.equal(readDraft('empty'), '', 'an emptied editor came back with the starter in it')
  writeDraft('empty', 'pass', 'pass')
  assert.equal(readDraft('empty'), undefined, 'Reiniciar left the old draft behind')
})

test('an editor without a key keeps nothing', () => {
  writeDraft(undefined, 'print(1)', 'pass')
  assert.equal(readDraft(undefined), undefined, 'editors without a key would share one draft')
})
