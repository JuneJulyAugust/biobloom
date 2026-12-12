// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

import { loadReviewCorpus } from '@/lib/review/load-review-corpus'
import { disputedMockKeys } from '@/lib/study/answer-key'
import { buildOpenMockPapers, mockQuestionPoints } from '@/lib/study/open-mock'
import { loadStaticStudyAppData } from '@/lib/study/static-study-content'

it('checks every chapter-backed mock against its source key, response format and review audit', async () => {
  const { cards } = await loadReviewCorpus('src/content/review')
  const papers = buildOpenMockPapers(loadStaticStudyAppData().chapters).filter(paper => paper.year <= 2024)
  const flagged = new Set<string>()
  expect(papers.flatMap(paper => paper.questions)).toHaveLength(547)
  for (const { year, questions, missingQuestionNumbers } of papers) {
    const name = year <= 2018 ? year + '_answer_key.json' : 'answer_key.json'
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
