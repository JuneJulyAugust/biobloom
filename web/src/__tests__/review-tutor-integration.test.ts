import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { GET as getCorpus } from '@/app/api/study/review/content/route'
import { POST as tutorRoute } from '@/app/api/study/review/tutor/route'
import { createTransferMcpServer } from '@/lib/review/transfer-mcp-server'
import type { ReviewCorpus } from '@/lib/review/content-schema'
import { indexTransferSets } from '@/lib/review/transfer-ladder'
import { requestTransferRung } from '@/lib/review/transfer-mcp-client'
import { fetchReviewCorpus, fetchReviewSnapshot, postReviewEvent, postReviewSession } from '@/lib/review/review-client'

const ref = { set_id: 'review/2023-Q03', question_number: 3 }

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('authored transfer tutor', () => {
  it('covers every challenge in labs 13–30 with indexed practice and distinct follow-ups', async () => {
    const corpus: ReviewCorpus = await (await getCorpus()).json()
    const sets = indexTransferSets(corpus)
    const labs = corpus.labs.filter(lab => lab.number >= 13 && lab.number <= 30)
    expect(labs).toHaveLength(18)
    for (const lab of labs) {
      const set = sets.get('lab/' + lab.id)!
      const prompts = new Set(lab.steps.map(step => step.prompt))
      const covered = new Set(lab.practice!.flatMap(question => question.reviewsSteps ?? []))
      expect(lab.steps.filter(step => !covered.has(step.id)), lab.id).toEqual([])
      for (const [index, question] of set.questions.entries()) {
        const label = lab.id + '#' + (index + 1)
        expect(set.skills[index].size, label).toBeGreaterThan(0)
        for (const choice of question.choices) {
          expect(choice.feedback?.trim(), label).toBeTruthy()
          if (!choice.followUp) continue
          expect(prompts.has(choice.followUp.prompt), label).toBe(false)
          expect(choice.followUp.choices.every(option => option.feedback?.trim()), label).toBe(true)
        }
      }
    }
  })

  it('withholds the key, follows a misconception branch, and offers distinct related practice', async () => {
    const corpus = await (await getCorpus()).json()
    const sets = indexTransferSets(corpus)
    const question = sets.get(ref.set_id)!.questions[ref.question_number - 1]!
    const server = createTransferMcpServer(sets)
    const client = new Client({ name: 'review-tests', version: '1' })
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
    await server.connect(serverTransport)
    await client.connect(clientTransport)
    try {
      const call = (name: string, args: Record<string, unknown>) => client.callTool({ name, arguments: args })
      const initial = await call('get_transfer_question', ref)
      expect(initial.structuredContent).toMatchObject({ prompt: question.prompt, reason_prompt: expect.any(String) })
      expect(initial.structuredContent).not.toHaveProperty('correct_choice')
      const distractorIndex = question.choices.findIndex(choice => !!choice.followUp)
      const selected = String.fromCharCode(65 + distractorIndex)
      const branch = { ...ref, follow_up_for: selected }
      const smaller = question.choices[distractorIndex]!.followUp!
      const incorrect = await call('check_transfer_choice', { ...ref, selected_choice: selected })
      expect(incorrect.structuredContent).toMatchObject({
        correct: false, follow_up_for: selected, follow_up: { prompt: smaller.prompt },
      })
      const followUp = await call('get_transfer_question', branch)
      expect(followUp.structuredContent).toMatchObject({ prompt: smaller.prompt })
      expect(followUp.structuredContent).not.toHaveProperty('reason_prompt')
      const correct = await call('check_transfer_choice', { ...branch, selected_choice: String.fromCharCode(65 + smaller.answerIndex) })
      expect(correct.structuredContent).toMatchObject({ correct: true, explanation: smaller.choices[smaller.answerIndex]!.feedback })
      expect((await call('get_transfer_question', { ...ref, question_number: 999 })).isError).toBe(true)
      expect((await call('check_transfer_choice', { ...ref, selected_choice: 'E' })).isError).toBe(true)
      expect((await call('next_transfer_rung', { origin_id: 'unknown', current: ref, seen: [ref], aim: 'repair' })).isError).toBe(true)
      const next = await call('next_transfer_rung', { origin_id: ref.set_id, current: ref, seen: [ref], aim: 'extend' })
      expect(next.structuredContent).toMatchObject({ set_id: 'lab/lab-immune-cell-identity', cue: expect.any(String) })
    } finally {
      await client.close()
      await server.close()
    }
  })

  it('connects the browser client to the real same-origin endpoint', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    const localFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = new Request(input, init)
      if (request.method !== 'POST') return new Response(null, { status: 405 })
      return tutorRoute(request)
    })
    vi.stubGlobal('fetch', localFetch)
    await expect(requestTransferRung(ref.set_id, ref, [ref], 'extend')).resolves
      .toMatchObject({ set_id: 'lab/lab-immune-cell-identity', question_number: expect.any(Number) })
    await expect(requestTransferRung('unknown', ref, [], 'confirm')).resolves.toBeUndefined()
    expect(localFetch).toHaveBeenCalled()

    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('Tutor network unavailable') }))
    await expect(requestTransferRung(ref.set_id, ref, [ref], 'extend')).rejects.toThrow('Tutor network unavailable')
    await expect(requestTransferRung(ref.set_id, ref, [ref], 'extend')).rejects.toThrow('Tutor network unavailable')

    vi.stubGlobal('fetch', localFetch)
    await expect(requestTransferRung(ref.set_id, ref, [ref], 'extend')).resolves
      .toMatchObject({ set_id: 'lab/lab-immune-cell-identity' })
  })

  it.each(['https://outside.example', 'null', 'file://example'])('rejects tutor origin %s', async origin => {
    const response = await tutorRoute(new Request('https://study.example/api/study/review/tutor', {
      method: 'POST', headers: { origin, host: 'study.example' },
    }))
    expect(response.status).toBe(403)
  })
})

describe('review transport', () => {
  const event = {
    studentId: 'fixture', clientEventId: 'event', eventType: 'transfer_probe' as const,
    correct: true, independent: true, localDate: '2026-12-01',
  }
  const session = {
    id: 'session', studentId: event.studentId, localDate: event.localDate,
    dayType: 'weekday' as const, cursor: 0, completedAt: null, labRuns: {},
    deck: { items: [], recommendedLabIds: [], localDate: event.localDate, dayPlan: {} as never },
  }

  it('serializes event and session separately and returns unavailable progress as null', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ cards: [] }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ states: {} }))
      .mockResolvedValueOnce(Response.json({ duplicate: false, state: null }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)
    expect(await fetchReviewCorpus()).toEqual({ cards: [] })
    expect(await fetchReviewSnapshot('fixture & practice', event.localDate)).toBeNull()
    expect(fetchMock.mock.calls[1]?.[0]).toContain('studentId=fixture+%26+practice')
    expect(await fetchReviewSnapshot(event.studentId, event.localDate)).toEqual({ states: {} })
    expect(await postReviewEvent(event)).toEqual({ duplicate: false, state: null })
    expect(JSON.parse(fetchMock.mock.calls[3]?.[1].body)).toEqual({ action: 'record_event', ...event })
    await expect(postReviewSession(session)).resolves.toBeUndefined()
    expect(JSON.parse(fetchMock.mock.calls[4]?.[1].body)).toEqual({ action: 'save_session', ...session })
  })

  it('surfaces each server error to the workspace', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 502 })))
    await expect(fetchReviewCorpus()).rejects.toThrow('Review content request failed with 502')
    await expect(fetchReviewSnapshot(event.studentId, event.localDate)).rejects.toThrow('Review snapshot request failed with 502')
    await expect(postReviewEvent(event)).rejects.toThrow('Review event request failed with 502')
    await expect(postReviewSession(session)).rejects.toThrow('Review session request failed with 502')
  })
})
