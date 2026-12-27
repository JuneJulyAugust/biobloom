// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

import { classOrder2025 } from '@/content/mocks/open-class-order-2025'
import { inClassOrder2025 } from '@/lib/study/class-order'
import { isMockAttempt } from '@/lib/study/mock-attempt-storage'
import { paperForAttempt, timedResult, type PlannedPaper } from '@/lib/study/mock-plan'
import { mockResult, openMockYears, type MockAttempt, type MockQuestion } from '@/lib/study/open-mock'
import { openReviewPlan } from '@/lib/study/open-review'
import { needsReview, recordMockReview } from '@/lib/study/original-review'

const blank: MockAttempt = { startedAt: 1, submittedAt: 2, currentQuestionId: '2025-Q01', answers: {}, flagged: [] }

// Check the permutation against the original worded options, independently of the display code.
const source = readFileSync('../raw/usabo-open-exam/markdown/2025/2025_OpenExam.md', 'utf8')
const bank = source.split(/^## Question \d+$/m).slice(1).map((section, index): MockQuestion => {
  const key = section.split('### Answer')[1]!.trim().split('\n')[0]!
  const unscored = key === 'Unscored'
  const id = `2025-Q${String(index + 1).padStart(2, '0')}`
  const choices = [...section.matchAll(/^- \[ \] \*\*([A-E])\.\*\* (.+)$/gm)].map(([, label, text]) =>
    ({ id: label!.toLowerCase(), label: label!, text: text!, markdown: text! }))
  return { number: index + 1, id, choices, format: 'single', promptMarkdown: section.split('- [ ]')[0]!,
    correctChoiceIds: unscored ? [] : key.toLowerCase().split(', '), hints: [], explanation: '', unscored: unscored || undefined }
})

const paper: PlannedPaper = {
  id: '2025', date: '2026-12-26', title: '2025 Open', minutes: 50, playable: true,
  questions: inClassOrder2025(bank), previousQuestions: bank,
}

it('aligns each 2025 class number and answer with the printed key, retaining equivalent choice IDs', () => {
  const shown = paper.questions
  expect(shown.map(item => item.number)).toEqual(bank.map(item => item.number))
  expect(new Set(shown.map(item => item.id))).toHaveLength(50)
  const displayedKey = shown.map(q => q.choices.find(c => q.correctChoiceIds.includes(c.id))!.label).join('')
  expect(displayedKey).toBe('EBCBDEDCDBCCDBBCECDDAAEADBBCBBDACBAACECBBABACBBBAE')
  for (const item of shown) {
    expect(item.choices.map(c => c.label).join(''), item.id).toBe('ABCDE')
    const pair = classOrder2025[item.number]
    if (!pair) continue
    const original = bank[pair[0] - 1]!
    expect(item.id).toBe(original.id)
    for (const [i, choice] of item.choices.entries()) {
      const source = original.choices.find(c => c.label === pair[1][i])
      if (source) expect(choice.id).toBe(source.id)
      else expect(original.choices.some(c => c.id === choice.id)).toBe(false)
    }
  }
  expect(shown[2]!.choices[0]).toMatchObject({ id: 'd', text: 'Serine.' })
  expect(shown[29]!.choices[1]).toMatchObject({ id: 'd', text: '3:2.' })
  expect(() => inClassOrder2025([])).toThrow('Missing 2025 class question 2')
  expect(() => inClassOrder2025([{ ...bank[2]!, choices: [] }])).toThrow('Missing 2025 class question 2 option A')
})

it('locks running and completed attempts to their original grade and never projects an incompatible response', () => {
  const active = { ...blank, answers: { '2025-Q01': ['c'], '2025-Q10': ['e'] }, submittedAt: undefined }
  expect(paperForAttempt(paper, active, 30).questions).toBe(bank)
  const submitted = { ...active, submittedAt: 100 }
  const review = paperForAttempt(paper, submitted, 200)
  expect(timedResult(review, submitted)).toEqual(mockResult({ questions: bank }, submitted))
  expect(timedResult(review, submitted).maximumPoints).toBe(47)
  expect(review.questions.filter(q => q.newForClass).map(q => q.number)).toEqual([1, 7, 10, 14, 31, 33, 40, 44])
  expect(review.questions[2]!.originalCredit).toBe(1)
  const fresh: MockAttempt = { ...blank, edition: 'class' }
  expect(isMockAttempt(fresh)).toBe(true)
  expect(paperForAttempt(paper, fresh, 200)).toBe(paper)
  expect(timedResult(paper, fresh).maximumPoints).toBe(50)
})

it('gives each Open a 30-minute plan and a specific method, trap and oral check on every question', () => {
  for (const year of openMockYears) {
    const size = year === 2026 ? 49 : 50
    const plan = openReviewPlan(String(year), bank.slice(0, size), blank)
    expect(plan.entries).toHaveLength(size)
    expect(plan.queue.reduce((n, item) => n + item.seconds, 0)).toBe(1800)
    for (const { lesson, question } of plan.entries) {
      expect(lesson, year + ' Q' + question.number).toBeDefined()
      expect(lesson.steps.length).toBeGreaterThanOrEqual(2)
      for (const text of [lesson.aim, ...lesson.steps, lesson.trap, lesson.check, lesson.answer]) expect(text.trim()).toBeTruthy()
    }
    expect(new Set(plan.entries.map(item => item.lesson.aim)).size).toBe(size)
  }
})

it('prioritizes unflagged misses and reversed prompts and keeps the timing fixed on resume', () => {
  const attempt = { ...blank, answers: { '2025-Q07': ['c'], '2025-Q21': ['d'], '2025-Q02': ['d'] }, flagged: ['2025-Q21'] }
  const plan = openReviewPlan('2025', paper.questions, attempt)
  expect(plan.queue).toHaveLength(50)
  expect(plan.pending[0]).toMatchObject({ unflagged: true, question: { number: 6 } })
  expect(plan.pending[1]).toMatchObject({ instruction: 'NOT', question: { number: 21 } })
  const first = plan.pending[0]!.question
  const ask = recordMockReview(attempt, first, 'ask', 10)
  expect(isMockAttempt(ask)).toBe(true)
  expect(ask.answers).toBe(attempt.answers)
  expect(ask.flagged).toBe(attempt.flagged)
  expect(timedResult(paper, ask)).toEqual(mockResult({ questions: bank }, attempt))
  expect(needsReview(first, ask)).toBe(false)
  const resumed = openReviewPlan('2025', paper.questions, ask)
  expect(resumed.forClass[0]!.question).toBe(first)
  expect(resumed.pending[0]!.seconds).toEqual(plan.pending[1]!.seconds)
  const understood = recordMockReview(ask, first, 'got-it', 11)
  expect(openReviewPlan('2025', paper.questions, understood).forClass).toEqual([])
  expect(recordMockReview(understood, first, 'got-it', 12)).toBe(understood)
  expect(recordMockReview(attempt, first, 'a', 12)).toBe(attempt)
  const active = { ...attempt, submittedAt: undefined }
  expect(recordMockReview(active, first, 'ask', 12)).toBe(active)
  expect(isMockAttempt({ ...ask, review: { [first.id]: { transfer: [], retries: [], reflection: 'bad' } } })).toBe(false)
})
