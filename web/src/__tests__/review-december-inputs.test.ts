import { describe, expect, it } from 'vitest'

import type { GuidedLab, ReviewCard, TransferProbe } from '@/lib/review/content-schema'
import {
  defaultDecemberDate,
  questionReviewStatus,
  reviewDateInEasternTime,
  scheduleCandidates,
  scheduledTransferProbes,
} from '@/lib/review/december-inputs'
import type { HistoricalAttempt } from '@/lib/review/postgres-review'

function attempt(isCorrect: boolean, attemptNumber: number, submittedAt = '2026-07-11T10:00:00.000Z'): HistoricalAttempt {
  return { selectedChoiceIds: ['a'], isCorrect, attemptNumber, submittedAt }
}

describe('december review inputs', () => {
  it('classifies attempt history by its latest attempt and any earlier miss', () => {
    expect(questionReviewStatus(undefined)).toBe('unsubmitted')
    expect(questionReviewStatus([attempt(false, 1), attempt(false, 2)])).toBe('incorrect')
    expect(questionReviewStatus([attempt(false, 1), attempt(true, 2)])).toBe('corrected')
    expect(questionReviewStatus([attempt(true, 1)])).toBe('solved')
  })

  it('builds candidates only for cards whose question exists and still needs review', () => {
    const card = {
      questionId: '2022-Q27',
      chapterNumber: 43,
      status: 'verified',
      labIds: ['lab-acute-inflammation'],
    } as ReviewCard
    const missing = { ...card, questionId: 'missing' } as ReviewCard
    const solved = { ...card, questionId: '2022-Q01' } as ReviewCard
    const questions = new Map([
      ['2022-Q27', { id: '2022-Q27', prompt: 'Which event occurs first?', conceptIds: ['ch43/innate'] }],
      ['2022-Q01', { id: '2022-Q01', prompt: 'Solved.', conceptIds: [] }],
    ])
    const candidates = scheduleCandidates([card, missing, solved], questions, {
      '2022-Q27': [attempt(false, 1), attempt(false, 2, '2026-07-12T09:00:00.000Z')],
      '2022-Q01': [attempt(true, 1)],
    })
    expect(candidates).toEqual([{
      questionId: '2022-Q27',
      chapterNumber: 43,
      conceptIds: ['ch43/innate'],
      status: 'incorrect',
      cardStatus: 'verified',
      attemptCount: 2,
      stemWordCount: 4,
      labIds: ['lab-acute-inflammation'],
      lastAttemptDate: '2026-07-12',
    }])
  })

  it('makes held-out probes due three days after lab completion until answered', () => {
    const lab = { id: 'lab-x', heldOutTransferProbeIds: ['p1', 'p2'] } as GuidedLab
    const probes = [
      { id: 'p1', conceptIds: ['c1'] },
      { id: 'p2', conceptIds: ['c2'] },
    ] as TransferProbe[]
    expect(scheduledTransferProbes([lab], probes, {}, new Set())).toEqual([])
    expect(scheduledTransferProbes([lab], probes, { 'lab-x': '2026-12-01' }, new Set(['p2']))).toEqual([
      { id: 'p1', conceptIds: ['c1'], linkedLabId: 'lab-x', dueOn: '2026-12-04' },
    ])
  })

  it('previews Nov 30 before review and keeps the current date during SpringLight classes', () => {
    expect(defaultDecemberDate('2026-11-27')).toBe('2026-11-30')
    expect(defaultDecemberDate('2026-11-30')).toBe('2026-11-30')
    expect(defaultDecemberDate('2026-12-09')).toBe('2026-12-09')
    expect(defaultDecemberDate('2026-12-26')).toBe('2026-12-26')
    expect(defaultDecemberDate('2026-12-27')).toBe('2026-12-27')
    expect(defaultDecemberDate('2026-12-31')).toBe('2026-12-31')
  })

  it('uses midnight Eastern for the Nov 30 plant availability boundary', () => {
    expect(reviewDateInEasternTime(new Date('2026-11-30T04:59:59Z'))).toBe('2026-11-29')
    expect(reviewDateInEasternTime(new Date('2026-11-30T05:00:00Z'))).toBe('2026-11-30')
  })
})
