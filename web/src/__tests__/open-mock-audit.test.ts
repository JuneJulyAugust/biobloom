// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

import { orderedJustificationChoices } from '@/components/december-review/claim-parts'
import { loadReviewCorpus } from '@/lib/review/load-review-corpus'
import { disputedMockKeys } from '@/lib/study/answer-key'
import { buildMockPlan } from '@/lib/study/mock-plan'
import { buildOpenMockPapers, mockQuestionPoints } from '@/lib/study/open-mock'
import { loadStaticStudyAppData } from '@/lib/study/static-study-content'

it('keeps guided options aligned with the complete bank and varies proof positions', async () => {
  const { cards } = await loadReviewCorpus('src/content/review')
  const questions = new Map(loadStaticStudyAppData().chapters.flatMap(chapter =>
    chapter.officialQuestions.map(question => [question.id, question] as const)))
  const positions = new Set<number>()
  for (const card of cards) {
    const question = questions.get(card.questionId)!
    expect(card.options.map(option => option.choiceId), card.questionId).toEqual(question.choices.map(choice => choice.id))
    const order = orderedJustificationChoices(card.questionId, card.justification.choices)
    expect(order).toEqual(orderedJustificationChoices(card.questionId, card.justification.choices))
    positions.add(order.findIndex(choice => choice.kind === 'proves'))
  }
  expect(positions).toEqual(new Set([0, 1, 2, 3]))
  for (const id of ['2008-Q32', '2008-Q33', '2008-Q34']) expect(questions.get(id)?.promptMarkdown).toContain('49%')
  expect(questions.get('2021-Q16')?.choices.map(c => c.text)).toEqual(['I, III.', 'I, II, III.', 'I, II, IV.', 'II, III, IV.', 'I, II, III, IV.'])
  const fever = questions.get('2021-Q26')?.promptMarkdown
  expect(fever).toContain('38.6')
  expect(fever).toContain('question25_figure1.png')
  for (const id of ['2006-Q19', '2009-Q50', '2024-Q38']) expect(questions.get(id)?.promptMarkdown).toContain('/api/content-assets/')
  expect(questions.get('2024-Q38')?.promptMarkdown).toContain('question38_pedigree.jpeg')
  for (const id of ['2017-Q38', '2017-Q39', '2017-Q40', '2017-Q41']) expect(questions.get(id)?.promptMarkdown).toContain('10⁹')
})

it('checks every chapter-backed mock against its source key, response format and review audit', async () => {
  const { cards } = await loadReviewCorpus('src/content/review')
  const papers = buildOpenMockPapers(loadStaticStudyAppData().chapters).filter(paper => paper.year <= 2024)
  const flagged = new Set<string>()
  expect(papers.flatMap(paper => paper.questions)).toHaveLength(347)
  for (const { year, questions, missingQuestionNumbers } of papers) {
    const name = year === 2018 ? '2018_answer_key.json' : 'answer_key.json'
    const original = JSON.parse(readFileSync('../raw/usabo-open-exam/markdown/' + year + '/' + name, 'utf8'))
    const keys = original.answers ?? original
    expect(missingQuestionNumbers).toEqual(year === 2019 ? [48, 49, 50] : [])
    for (const q of questions) {
      const labels = new Set(q.choices.map(choice => choice.id))
      expect(labels.size, q.id).toBe(q.choices.length)
      expect(q.choices.every(choice => choice.markdown.trim()), q.id).toBe(true)
      expect(q.correctChoiceIds.every(id => labels.has(id)), q.id).toBe(true)
      expect(q.correctChoiceIds.join('').toUpperCase(), q.id).toBe(keys[q.number].replaceAll('+', ''))
      expect(mockQuestionPoints(q, undefined), q.id).toBe(0)
      const card = cards.find(entry => entry.questionId === q.id)
      if (card?.status === 'flagged') flagged.add(q.id)
      if (card?.keyAudit?.disposition === 'accepts_either') {
        expect(q.format).toBe('single')
        for (const option of card.acceptedChoiceSets) expect(mockQuestionPoints(q, option), q.id).toBe(1)
        expect(mockQuestionPoints(q, q.correctChoiceIds)).toBe(0)
      } else {
        expect(mockQuestionPoints(q, q.correctChoiceIds), q.id).toBe(1)
      }
      if (q.format === 'true-false') expect(q.choices).toHaveLength(4)
    }
  }
  expect(flagged).toEqual(disputedMockKeys)
})

it('matches all 50 class positions in the 2019 Open while preserving Chapter Practice IDs', () => {
  const opens = buildOpenMockPapers(loadStaticStudyAppData().chapters)
  const paper = buildMockPlan(opens).find(p => p.id === '2019')!
  expect(paper.playable).toBe(true)
  expect(paper.questions.map(q => q.number)).toEqual(Array.from({ length: 50 }, (_, index) => index + 1))
  expect(paper.questions.map(q => q.correctChoiceIds.join('')).join('').toUpperCase())
    .toBe('BDEDBEDCDBAADCECACDBAADEDACBCDACCAADDCBECEBDECEDEC')
  expect(paper.questions.filter(q => q.id.startsWith('2019-paper-')).map(q => q.number)).toEqual([17, 45, 49])
  expect(paper.questions[49]!.id).toBe('2019-Q47')
  expect(opens.find(p => p.year === 2019)!.questions[46]!.number).toBe(47)
})
