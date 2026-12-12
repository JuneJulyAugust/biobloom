// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { buildMockPlan } from '@/lib/study/mock-plan'
import { needsReview, recordOriginalReview } from '@/lib/study/original-review'
import { isOriginal, mockHref, mockSchedule } from '@/lib/study/mock-schedule'
import { buildOpenMockPapers, mockQuestionPoints, mockResult, type MockAttempt } from '@/lib/study/open-mock'

const plan = buildMockPlan(buildOpenMockPapers([]))
const empty: MockAttempt = { startedAt: 0, answers: {}, flagged: [], currentQuestionId: '' }

describe('SpringLight preparation for the 2027 Open', () => {
  it('covers each class at least one day early, with exactly one of each 2019–2026 Open', () => {
    const classes: Record<string, string[]> = {}
    for (const { date, id, classDate } of mockSchedule) {
      expect(new Date(date).toISOString().slice(0, 10)).toBe(date)
      expect(date > '2026-12-25').toBe(true)
      if (classDate) {
        expect(Date.parse(classDate) - Date.parse(date)).toBeGreaterThanOrEqual(86_400_000)
        classes[classDate] = [...(classes[classDate] ?? []), id]
      }
    }
    expect(classes).toEqual({
      '2026-12-27': ['2025', '2019'],
      '2026-12-28': ['2024', '2020'],
      '2026-12-29': ['semi-2023'],
      '2026-12-30': ['semi-2022'],
      '2026-12-31': ['semi-2020'],
      '2027-01-09': ['2021', '2023'],
      '2027-01-16': ['2022', '2026'],
      '2027-01-23': ['semi-2025'],
      '2027-01-30': ['semi-2024'],
      '2027-01-31': ['semi-2021'],
    })
    const originals = mockSchedule.filter(entry => !entry.classDate)
    expect(originals.map(({ date, id }) => [date, id])).toEqual([
      ['2027-01-03', 'original-a'], ['2027-01-10', 'original-b'], ['2027-01-17', 'original-c'],
      ['2027-01-24', 'original-d'], ['2027-01-31', 'original-e'],
    ])
    expect(originals.every(entry => new Date(entry.date).getUTCDay() === 0)).toBe(true)
    expect(originals.at(-1)?.practiceNote).toContain('before the 12:30 p.m. Pacific class')
    expect(plan.map(p => p.date)).toEqual(plan.map(p => p.date).sort())
    expect(new Set(plan.map(p => mockHref(p.id))).size).toBe(19)
    expect(plan.filter(p => p.id.startsWith('semi-') && !p.playable).map(p => p.id).sort())
      .toEqual(['semi-2021', 'semi-2022', 'semi-2023', 'semi-2024', 'semi-2025'])
  })

  it('requires complete imports except for the two known source gaps', () => {
    const opens = buildOpenMockPapers([])
    for (const paper of opens) paper.missingQuestionNumbers = paper.year === 2019 ? [48, 49, 50] : [50]
    const partial = buildMockPlan(opens)
    expect(partial.filter(p => p.sourceGap && p.playable).map(p => p.id)).toEqual(['2019', '2026'])
    expect(partial.find(p => p.id === '2025')?.playable).toBe(false)
  })

  it('pairs every original with a distinct concept, transfer and explanations for all choices', () => {
    const prompts = new Set<string>()
    const concepts = new Set<string>()
    const transfers = new Set<string>()
    const figures = new Set<string>()
    const ids = new Set<string>()
    for (const paper of plan.filter(p => isOriginal(p.id))) {
      expect(paper).toMatchObject({ minutes: 50, playable: true })
      expect(paper.questions).toHaveLength(50)
      expect(new Set(paper.questions.map(q => q.lesson!.area)).size).toBe(7)
      expect(paper.questions.filter(q => q.promptMarkdown.includes('![')).length).toBeGreaterThanOrEqual(3)
      expect(paper.questions.filter(q => q.promptMarkdown.includes('|---')).length).toBeGreaterThanOrEqual(2)
      for (const [index, question] of paper.questions.entries()) {
        ids.add(question.id)
        prompts.add(question.promptMarkdown)
        expect(question.promptMarkdown).not.toMatch(/@[GT]\[/)
        const { concept, transfer, reasons } = question.lesson!
        concepts.add(concept)
        transfers.add(transfer[0])
        expect(concept.trim().length).toBeGreaterThan(60)
        expect(transfer[0]).not.toBe(question.promptMarkdown)
        expect(new Set(transfer[1].map(choice => choice.trim())).size).toBe(2)
        expect(transfer[1][transfer[2]]).toBeTruthy()
        expect(transfer[3].trim().length).toBeGreaterThan(30)
        expect(reasons).toHaveLength(5)
        for (const [i, choice] of question.choices.entries()) {
          if (question.correctChoiceIds.includes(choice.id)) expect(reasons[i]).toBeNull()
          else expect(reasons[i]?.trim()).toBeTruthy()
        }
        expect(question.number).toBe(index + 1)
        expect(new Set(question.choices.map(c => c.markdown.trim())).size).toBe(5)
        expect(question.explanation.length).toBeGreaterThan(80)
        expect(question.choices.filter(c => mockQuestionPoints(question, [c.id]) === 1)).toHaveLength(1)
        for (const [, src] of question.promptMarkdown.matchAll(/!\[[^\]]+\]\((\/mocks\/[^)]+)\)/g)) {
          expect(readFileSync('public' + src, 'utf8')).toContain('<title>')
          figures.add(src!)
        }
      }
      const answers = Object.fromEntries(paper.questions.map(q => [q.id, q.correctChoiceIds]))
      expect(mockResult(paper, { ...empty, answers })).toEqual({ points: 50, maximumPoints: 50, fullyCorrect: 50, unanswered: 0 })
    }
    for (const values of [ids, prompts, concepts, transfers]) expect(values.size).toBe(250)
    expect(figures.size).toBe(28)
  })

  it('can clear every blank by applying its concept and answering again without adding timed points', () => {
    for (const paper of plan.filter(p => isOriginal(p.id))) {
      let attempt: MockAttempt = { ...empty, submittedAt: 1 }
      for (const question of paper.questions) {
        const key = question.lesson!.transfer[2]
        attempt = recordOriginalReview(attempt, question, 1 - key, 2)
        expect(needsReview(question, attempt)).toBe(true)
        attempt = recordOriginalReview(attempt, question, key, 3)
        expect(needsReview(question, attempt)).toBe(true)
        attempt = recordOriginalReview(attempt, question, question.correctChoiceIds[0]!, 4)
        expect(needsReview(question, attempt)).toBe(false)
      }
      expect(Object.keys(attempt.review!)).toHaveLength(50)
      expect(mockResult(paper, attempt)).toMatchObject({ points: 0, unanswered: 50 })
    }
  })

  it('keeps flagged answers in review, requires transfer before retry and guards the timer boundary', () => {
    const item = plan.find(p => p.id === 'original-e')!.questions[0]!
    const answer = item.correctChoiceIds[0]!
    const transfer = item.lesson!.transfer[2]
    const timed = { ...empty, answers: { [item.id]: [answer] }, flagged: [item.id] }
    const end = 50 * 60_000
    expect(needsReview(item, timed)).toBe(true)
    expect(recordOriginalReview(timed, item, transfer, end - 1)).toBe(timed)
    expect(recordOriginalReview(timed, item, answer, end)).toBe(timed)
    expect(recordOriginalReview(timed, item, 2, end)).toBe(timed)
    const passed = recordOriginalReview(timed, item, transfer, end)
    expect(recordOriginalReview(passed, item, transfer, end)).toBe(passed)
    expect(recordOriginalReview(passed, item, 'z', end)).toBe(passed)
    expect(needsReview(item, passed)).toBe(true)
    expect(needsReview(item, recordOriginalReview(passed, item, answer, end))).toBe(false)
    const unflagged = { ...timed, flagged: [] }
    expect(needsReview(item, unflagged)).toBe(false)
    expect(needsReview(item, recordOriginalReview(unflagged, item, 1 - transfer, end))).toBe(true)
  })

  it('scores the 2020 sheet using the response mode, weight and mismatch count of each item', () => {
    const paper = plan.find(p => p.id === 'semi-2020')!
    expect(paper.minutes).toBe(90)
    expect(paper.questions).toHaveLength(100)
    expect(paper.questions.filter(q => q.format === 'partial-multiple')).toHaveLength(45)
    expect(mockResult(paper, empty)).toEqual({ points: 0, maximumPoints: 150, fullyCorrect: 0, unanswered: 100 })
    const ninth = paper.questions[8]!
    expect(mockQuestionPoints(ninth, ['d', 'b'])).toBe(1.5)
    expect(mockQuestionPoints(ninth, ['d'])).toBe(1.05)
    expect(mockQuestionPoints(ninth, ['b', 'a', 'd'])).toBe(1.05)
    expect(mockQuestionPoints(ninth, ['d', 'a'])).toBe(0.3)
    expect(mockQuestionPoints(ninth, ['a'])).toBe(0)
    expect(mockQuestionPoints(ninth, [])).toBe(0)
    expect(mockQuestionPoints(ninth, ['z'])).toBe(0)
    expect(mockQuestionPoints(paper.questions[6]!, ['d', 'e'])).toBe(1.05)
    const disputed = paper.questions[91]!
    expect(mockQuestionPoints(disputed, ['d'])).toBe(1.5)
    expect(mockQuestionPoints(disputed, ['e'])).toBe(1.5)
    expect(mockQuestionPoints(disputed, ['d', 'e'])).toBe(0)
    const answers = Object.fromEntries(paper.questions.map(q => [q.id, q.format === 'single' ? q.correctChoiceIds.slice(0, 1) : q.correctChoiceIds]))
    expect(mockResult(paper, { ...empty, answers })).toEqual({ points: 150, maximumPoints: 150, fullyCorrect: 100, unanswered: 0 })
  })
})
