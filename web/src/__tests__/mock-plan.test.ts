// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { formA } from '@/content/mocks/form-a'
import { formB } from '@/content/mocks/form-b'
import { buildMockPlan } from '@/lib/study/mock-plan'
import { mockHref, mockSchedule } from '@/lib/study/mock-schedule'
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
    expect(mockSchedule.filter(entry => !entry.classDate)).toEqual([
      { date: '2027-01-03', id: 'original-a' }, { date: '2027-01-19', id: 'original-b' },
    ])
    expect(plan.map(p => p.date)).toEqual(plan.map(p => p.date).sort())
    expect(new Set(plan.map(p => mockHref(p.id))).size).toBe(16)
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

  it('has 100 distinct original items, two full keys, explanations and locally available figures', () => {
    const prompts = new Set<string>()
    const figures = new Set<string>()
    for (const [id, items, diagrams, tables] of [['original-a', formA, 4, 2], ['original-b', formB, 12, 5]] as const) {
      const paper = plan.find(p => p.id === id)!
      expect(paper).toMatchObject({ minutes: 50, playable: true })
      expect(paper.questions).toHaveLength(50)
      expect(new Set(items.map(item => item[0])).size).toBe(7)
      expect(items.filter(item => item[1].includes('!['))).toHaveLength(diagrams)
      expect(items.filter(item => item[1].includes('|---'))).toHaveLength(tables)
      for (const [index, question] of paper.questions.entries()) {
        prompts.add(question.promptMarkdown)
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
    expect(prompts.size).toBe(100)
    expect(figures.size).toBe(16)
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
