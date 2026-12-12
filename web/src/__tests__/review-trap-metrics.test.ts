import { describe, expect, it } from 'vitest'

import type { ReviewCard } from '@/lib/review/content-schema'
import { computeTrapMetrics, type ReviewMetricEvent } from '@/lib/review/trap-metrics'

function card(questionId: string, chapterNumber: number, status: 'verified' | 'flagged', wrongTrap: 'partial_truth' | 'reversed_direction'): ReviewCard {
  return {
    questionId,
    chapterNumber,
    version: 1,
    sourceQuestionHash: 'h',
    status,
    responseFormat: 'single',
    acceptedChoiceSets: [['b']],
    polarity: 'positive',
    tactics: [],
    takeaway: 'Short takeaway.',
    diagramSpecId: 'd1',
    verifySteps: { askedFor: 'What happens?', entities: ['A'] },
    options: [
      {
        choiceId: 'a',
        claims: [{ id: 'a1', subject: 'A', relation: 'causes', object: 'B', kind: 'causal', truth: 'false', correction: 'No.', trap: wrongTrap, source: 'ch43' }],
        decisiveClaimId: 'a1',
        statementTruth: false,
        isKeyChoice: false,
        trap: wrongTrap,
        rowSummary: 'False claim.',
      },
      {
        choiceId: 'b',
        claims: [{ id: 'b1', subject: 'A', relation: 'causes', object: 'C', kind: 'causal', truth: 'true', source: 'ch43' }],
        decisiveClaimId: 'b1',
        statementTruth: true,
        isKeyChoice: true,
        rowSummary: 'True claim.',
      },
    ],
    justification: {
      prompt: 'Which proves B?',
      choices: [
        { id: 'j1', text: 'Proves', kind: 'proves' },
        { id: 'j2', text: 'Related', kind: 'related_not_proving' },
        { id: 'j3', text: 'Insufficient', kind: 'true_insufficient' },
        { id: 'j4', text: 'False', kind: 'false' },
      ],
    },
    transferProbeIds: [],
    labIds: [],
    provenance: { generatedBy: 'test', reviewedBy: ['test'], reviewedAt: '2026-11-27' },
  }
}

describe('computeTrapMetrics', () => {
  it('does not infer improvement from other questions or count guided retries', () => {
    const cards = { a: card('a', 43, 'verified', 'partial_truth'), b: card('b', 45, 'verified', 'partial_truth') }
    const hit = { eventType: 'card_attempt' as const, questionId: 'a', selectedChoiceIds: ['a'], correct: false, independent: true }
    const pass = { ...hit, questionId: 'b', selectedChoiceIds: ['b'], correct: true }
    const summary = computeTrapMetrics([hit, pass, pass, pass, { ...hit, independent: false }], cards)
    expect(summary.traps.partial_truth).toMatchObject({ exposed: 4, selected: 1, evidenceState: 'suspected', questionIds: ['a'] })
    expect(computeTrapMetrics([pass], cards).traps.partial_truth.evidenceState).toBe('no_selections')
  })

  it('separates new work, repeat attempts, confidence and omitted choices', () => {
    const cards = {
      a: { ...card('a', 43, 'verified', 'partial_truth'), responseFormat: 'select_all' as const, acceptedChoiceSets: [['b', 'c']] },
      b: card('b', 43, 'flagged', 'partial_truth'),
    }
    const attempt: ReviewMetricEvent = {
      eventType: 'card_attempt', questionId: 'a', selectedChoiceIds: ['a', 'b'], correct: false, independent: true, confidence: 'sure',
    }
    const summary = computeTrapMetrics([
      { ...attempt, independent: false }, { ...attempt, questionId: 'b' }, attempt,
      { ...attempt, selectedChoiceIds: ['a', 'b', 'c'], confidence: 'unsure' },
      { ...attempt, selectedChoiceIds: ['b', 'c'], correct: true },
    ], cards)
    expect(summary.firstAttempts).toEqual({ correct: 0, total: 1 })
    expect(summary.repeatAttempts).toEqual({ correct: 1, total: 2 })
    expect(summary.sureAttempts).toEqual({ correct: 1, total: 2 })
    expect(summary.selectAll).toEqual({ correct: 1, total: 3, omissions: 1 })
  })

  it('pairs one immediate check per daily question and keeps first attempts, mastery evidence and lab checks separate', () => {
    const cards = { a: card('a', 43, 'verified', 'partial_truth'), b: card('b', 43, 'flagged', 'partial_truth') }
    const before: ReviewMetricEvent = { eventType: 'card_attempt', questionId: 'a', localDate: '2026-12-12', independent: true, correct: false }
    const after: ReviewMetricEvent = { ...before, eventType: 'post_transfer', independent: false, correct: true }
    const events: ReviewMetricEvent[] = [
      after, before, { ...after, localDate: '2026-12-13' }, { ...after, eventType: 'browser_recheck' },
      after, { ...after, correct: false }, { ...before, questionId: 'b' }, { ...after, questionId: 'b' },
      { ...before, localDate: '2026-12-13', correct: true }, { ...after, localDate: '2026-12-13', correct: false },
    ]
    const report = computeTrapMetrics(events, cards)
    expect(report.afterPractice).toEqual({ missed: 1, corrected: 1, initiallyCorrect: 1, stayedCorrect: 0, stillMissed: ['a'] })
    expect(report.firstAttempts).toEqual({ correct: 0, total: 1 })
    expect(report.repeatAttempts).toEqual({ correct: 1, total: 1 })
    expect(report.transferAccuracy.total).toBe(0)
    expect(computeTrapMetrics([...events, { ...before, localDate: '2026-12-14', correct: true }], cards).afterPractice.stillMissed).toEqual([])
  })

  it('counts only the first later independent answer after a correction, even when two decks were studied today', () => {
    const cards = { a: card('a', 43, 'verified', 'partial_truth') }
    const before: ReviewMetricEvent = { eventType: 'card_attempt', questionId: 'a', localDate: '2026-12-12', studyDate: '2026-12-12', independent: true, correct: false }
    const corrected: ReviewMetricEvent = { ...before, eventType: 'post_transfer', independent: false, correct: true }
    const ahead = { ...before, correct: true, localDate: '2026-12-13' }
    const later = { ...before, localDate: '2026-12-14', studyDate: '2026-12-13' }
    expect(computeTrapMetrics([before, corrected, ahead], cards).laterRecall.total).toBe(0)
    expect(computeTrapMetrics([before, corrected, ahead, later, { ...later, correct: true }], cards).laterRecall).toEqual({ correct: 0, total: 1 })
    expect(computeTrapMetrics([before, corrected, { ...later, correct: true }], cards).laterRecall).toEqual({ correct: 1, total: 1 })
  })

  it('computes trap rates, verify step 4 accuracy, justification rates, and excludes flagged keys', () => {
    const cards = {
      '2022-Q27': card('2022-Q27', 43, 'verified', 'partial_truth'),
      '2021-Q23': card('2021-Q23', 45, 'verified', 'partial_truth'),
      '2024-Q26': card('2024-Q26', 49, 'flagged', 'partial_truth'),
    }
    const events: ReviewMetricEvent[] = [
      { eventType: 'card_attempt', questionId: '2022-Q27', selectedChoiceIds: ['a'], correct: false, independent: true },
      { eventType: 'card_attempt', questionId: '2021-Q23', selectedChoiceIds: ['a'], correct: false, independent: true },
      { eventType: 'card_attempt', questionId: '2024-Q26', selectedChoiceIds: ['a'], correct: false, independent: true },
      { eventType: 'verify_claim', questionId: '2022-Q27', correct: true, independent: true },
      { eventType: 'verify_claim', questionId: '2021-Q23', correct: false, independent: true },
      { eventType: 'justification_probe', questionId: '2022-Q27', justificationKind: 'proves', correct: true, independent: true },
      { eventType: 'justification_probe', questionId: '2021-Q23', justificationKind: 'related_not_proving', correct: false, independent: true },
      { eventType: 'transfer_probe', questionId: 'tp-1', correct: true, independent: true },
    ]

    const summary = computeTrapMetrics(events, cards)
    // Only the 2 verified items count toward partial_truth exposure/selection; flagged 2024-Q26 is excluded
    expect(summary.traps.partial_truth).toMatchObject({
      exposed: 2,
      selected: 2,
      distinctChapters: 2,
      evidenceState: 'observed',
    })
    expect(summary.verifyFalseClaimAccuracy).toEqual({ correct: 1, total: 2 })
    expect(summary.justification).toEqual({ proves: 1, relatedNotProving: 1, total: 2 })
    expect(summary.transferAccuracy).toEqual({ correct: 1, total: 1 })
  })
})
