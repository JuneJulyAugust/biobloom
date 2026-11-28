import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { loadReviewCorpus } from '../src/lib/review/load-review-corpus.ts'
import { validateReviewCorpus } from '../src/lib/review/content-schema.ts'
import { indexTransferSets, nextTransferRung, transferReasonPrompt } from '../src/lib/review/transfer-ladder.ts'
import { transferSkills } from '../src/lib/review/transfer-skills.ts'

const corpus = await loadReviewCorpus(fileURLToPath(new URL('../src/content/review/', import.meta.url)))
const sets = indexTransferSets(corpus)
const letter = (index) => String.fromCharCode(65 + index)

test('all authored rung memberships refer to real items, and every practice item has a teaching objective', () => {
  assert.deepEqual(validateReviewCorpus(corpus), [])
  const sources = new Map([...Object.entries(corpus.concepts.lessons).map(([key, lesson]) => [key, lesson.practice]),
    ...[...sets.values()].map((set) => [set.source, set.questions])])
  for (const [title, { reasonPrompt, members }] of Object.entries(transferSkills)) {
    assert.ok(reasonPrompt.includes('?'), title + ' needs a reasoning prompt')
    for (const [source, indices] of Object.entries(members)) {
      assert.equal(new Set(indices).size, indices.length, title + ' repeats a rung')
      for (const i of indices) assert.ok(sources.get(source)?.[i - 1], title + ' missing ' + source + '#' + i)
    }
  }
  for (const [id, set] of sets) {
    for (const skill of set.skills) assert.ok(skill.size, id + ' has an item without an objective')
    if (set.questions.length >= 5) assert.ok(new Set(set.questions.map((q) => q.answerIndex)).size > 1, id + ' always uses the same answer letter')
  }
})

test('each set can finish a round with distinct authored prompts and never consumes a delayed probe as practice', () => {
  for (const [id, set] of sets) {
    const seen = []
    const prompts = new Set()
    let address = { set_id: id, question_number: 1 }
    const roundLength = set.linkedLab ? 2 : set.questions.length
    for (let i = 0; i < roundLength; i++) {
      const q = sets.get(address.set_id).questions[address.question_number - 1]
      assert.ok(!prompts.has(q.prompt), id + ' repeated a question')
      prompts.add(q.prompt)
      seen.push(address)
      if (i + 1 === roundLength) break
      const next = nextTransferRung(sets, id, address, seen, ['repair', 'confirm', 'extend'][i % 3])
      assert.ok(next && !next.set_id.startsWith('probe/'), id + ' ended early')
      address = next
    }
  }
})

test('a real MCP client can retrieve, check, repair and extend the same exercise shown by BioBloom', async () => {
  const client = new Client({ name: 'biobloom-check', version: '1.0.0' })
  await client.connect(new StdioClientTransport({
    command: process.execPath, args: ['--disable-warning=ExperimentalWarning', fileURLToPath(new URL('./server.mjs', import.meta.url))],
  }))
  try {
    const { tools } = await client.listTools()
    assert.deepEqual(tools.map((tool) => tool.name).sort(), ['check_transfer_choice', 'get_transfer_question', 'next_transfer_rung'])
    assert.ok(tools.every((tool) => tool.annotations.readOnlyHint && !tool.annotations.openWorldHint))
    const ref = { set_id: 'review/2023-Q03', question_number: 3 }
    const q = sets.get(ref.set_id).questions[ref.question_number - 1]
    const call = (name, input) => client.callTool({ name, arguments: input })
    const fetch = (input) => call('get_transfer_question', input)
    const first = (await fetch(ref)).structuredContent
    assert.equal(first.prompt, q.prompt)
    assert.equal(first.reason_prompt, transferReasonPrompt(sets.get(ref.set_id), 3))
    assert.match(first.reason_prompt, /receives it/)
    assert.deepEqual(first.choices, q.choices.map((c, i) => ({ letter: letter(i), text: c.text })))
    assert.equal(first.correct_choice, undefined)
    for (const [index, choice] of q.choices.entries()) {
      const reply = (await call('check_transfer_choice', { ...ref, selected_choice: letter(index) })).structuredContent
      if (index === q.answerIndex) assert.equal(reply.explanation, choice.feedback)
      else {
        assert.equal(reply.follow_up.prompt, choice.followUp.prompt)
        const branch = { ...ref, follow_up_for: letter(index) }
        assert.equal((await fetch(branch)).structuredContent.prompt, choice.followUp.prompt)
        const checked = await call('check_transfer_choice', { ...branch, selected_choice: letter(choice.followUp.answerIndex) })
        assert.equal(checked.structuredContent.correct, true)
      }
    }
    assert.ok((await fetch({ ...ref, question_number: 999 })).isError)
    assert.ok((await fetch({ ...ref, set_id: '../../' })).isError)
    assert.ok((await call('check_transfer_choice', { ...ref, selected_choice: 'E' })).isError)
    const next = await call('next_transfer_rung', { origin_id: ref.set_id, current: ref, seen: [ref], aim: 'extend' })
    assert.equal(next.structuredContent.topic, 'Antiviral signals and their recipients')
    assert.equal(next.structuredContent.set_id, 'lab/lab-immune-cell-identity')
    const probe = corpus.transferProbes[0]
    const delayed = await fetch({ set_id: 'probe/' + probe.id, question_number: 1 })
    assert.equal(delayed.structuredContent.prompt, probe.prompt)
  } finally { await client.close() }
})
