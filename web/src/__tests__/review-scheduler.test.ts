import { describe, expect, it } from 'vitest'

import {
  buildDailyDeck,
  decemberCalendarDays,
  decemberDayPlan,
  nextReviewState,
  type QuestionScheduleCandidate,
  type ReviewState,
} from '@/lib/review/scheduler'

function candidate(overrides: Partial<QuestionScheduleCandidate> & { questionId: string }): QuestionScheduleCandidate {
  return {
    chapterNumber: 43,
    conceptIds: ['ch43/innate-immunity'],
    status: 'incorrect',
    cardStatus: 'verified',
    attemptCount: 2,
    stemWordCount: 45,
    labIds: ['lab-acute-inflammation'],
    ...overrides,
  }
}

describe('December 2026 review scheduler', () => {
  it('plans 31 days starting Dec 1, 2026 totaling 585 encounters across 23 weekdays and 8 weekend days', () => {
    const days = decemberCalendarDays()
    expect(days).toHaveLength(31)
    expect(days[0]).toMatchObject({
      localDate: '2026-12-01',
      dayNumber: 1,
      dayType: 'weekday',
      targetEncounters: 15,
      targetLabs: 1,
      week: 1,
    })
    const dec5 = decemberDayPlan('2026-12-05')
    expect(dec5).toMatchObject({
      localDate: '2026-12-05',
      dayNumber: 5,
      dayType: 'weekend',
      targetEncounters: 30,
      targetLabs: 2,
      week: 1,
    })
    const totalEncounters = days.reduce((sum, day) => sum + day.targetEncounters, 0)
    const weekdays = days.filter((day) => day.dayType === 'weekday')
    const weekends = days.filter((day) => day.dayType === 'weekend')
    expect(weekdays).toHaveLength(23)
    expect(weekends).toHaveLength(8)
    expect(totalEncounters).toBe(585)
  })

  it('excludes flagged keys and held chapters 38-39, prioritizes due probes and long stems, and interleaves concepts', () => {
    const candidates: QuestionScheduleCandidate[] = [
      candidate({ questionId: '2024-Q26', cardStatus: 'flagged', chapterNumber: 49 }),
      candidate({ questionId: '2020-Q10', chapterNumber: 38, status: 'unsubmitted', conceptIds: ['ch38/flowers'] }),
      candidate({ questionId: '2022-Q27', chapterNumber: 43, status: 'incorrect', attemptCount: 2, stemWordCount: 40, conceptIds: ['ch43/innate'] }),
      candidate({ questionId: '2023-Q20', chapterNumber: 42, status: 'unsubmitted', stemWordCount: 280, passageGroupId: '2023-doppler', conceptIds: ['ch42/circulation'] }),
      candidate({ questionId: '2023-Q21', chapterNumber: 42, status: 'unsubmitted', stemWordCount: 267, passageGroupId: '2023-doppler', conceptIds: ['ch42/circulation'] }),
      candidate({ questionId: '2019-Q26', chapterNumber: 45, status: 'incorrect', attemptCount: 2, stemWordCount: 160, conceptIds: ['ch45/hpa'] }),
      candidate({ questionId: '2021-Q23', chapterNumber: 45, status: 'corrected', attemptCount: 2, stemWordCount: 60, conceptIds: ['ch45/hpa'] }),
      candidate({ questionId: '2023-Q05', chapterNumber: 9, status: 'incorrect', attemptCount: 2, stemWordCount: 35, conceptIds: ['ch09/respiration'] }),
    ]

    const states: Record<string, ReviewState> = {
      '2021-Q23': {
        questionId: '2021-Q23',
        status: 'learning',
        dueOn: '2026-12-01',
        intervalDays: 1,
        independentSuccessDates: [],
        justified: false,
        lastEventAt: '2026-11-30T15:00:00.000Z',
        lastMissDate: '2026-11-30',
      },
    }

    const deckA = buildDailyDeck({
      localDate: '2026-12-01',
      candidates,
      states,
      transferProbes: [
        { id: 'tp-1', conceptIds: ['ch43/innate'], linkedLabId: 'lab-acute-inflammation', dueOn: '2026-12-01' },
      ],
      availableLabs: [
        { id: 'lab-acute-inflammation', week: 1, conceptIds: ['ch43/innate'], completed: false },
        { id: 'lab-hpa-feedback', week: 1, conceptIds: ['ch45/hpa'], completed: false },
      ],
    })
    const deckB = buildDailyDeck({
      localDate: '2026-12-01',
      candidates,
      states,
      transferProbes: [
        { id: 'tp-1', conceptIds: ['ch43/innate'], linkedLabId: 'lab-acute-inflammation', dueOn: '2026-12-01' },
      ],
      availableLabs: [
        { id: 'lab-acute-inflammation', week: 1, conceptIds: ['ch43/innate'], completed: false },
        { id: 'lab-hpa-feedback', week: 1, conceptIds: ['ch45/hpa'], completed: false },
      ],
    })

    // Deterministic
    expect(deckA).toEqual(deckB)
    const ids = deckA.items.map((item) => item.id)
    expect(ids).not.toContain('2024-Q26')
    expect(ids).not.toContain('2020-Q10')
    expect(deckA.items[0]).toMatchObject({ kind: 'transfer_probe', id: 'tp-1' })
    // Repair block places long stem (2019-Q26, 160 words) ahead of short stems
    const repairIds = deckA.items.filter((item) => item.segment === 'repair').map((item) => item.id)
    expect(repairIds[0]).toBe('2019-Q26')
    // Shared passage kept adjacent
    const coverageIds = deckA.items.filter((item) => item.segment === 'coverage').map((item) => item.id)
    expect(coverageIds).toEqual(['2023-Q20', '2023-Q21'])
  })

  it('enforces mastery invariant: same-day correction never masters; requires 2 distinct dates with one >= 7d after feedback and justified', () => {
    const afterMiss = nextReviewState(undefined, {
      questionId: '2022-Q27',
      correct: false,
      independent: true,
      hintUsed: false,
      revealed: false,
      confidence: 'sure',
      justified: false,
      flaggedKey: false,
    }, '2026-12-01')
    expect(afterMiss.status).toBe('repair')
    expect(afterMiss.dueOn).toBe('2026-12-02')
    expect(afterMiss.intervalDays).toBe(1)

    // Same-day correction after miss cannot advance mastery
    const sameDayFix = nextReviewState(afterMiss, {
      questionId: '2022-Q27',
      correct: true,
      independent: false,
      hintUsed: false,
      revealed: false,
      confidence: 'sure',
      justified: true,
      flaggedKey: false,
    }, '2026-12-01')
    expect(sameDayFix.status).not.toBe('mastered')
    expect(sameDayFix.independentSuccessDates).toEqual([])
    expect(sameDayFix.dueOn).toBe('2026-12-02')

    // Independent correct + unsure -> +3 days
    const unsureHit = nextReviewState(afterMiss, {
      questionId: '2022-Q27',
      correct: true,
      independent: true,
      hintUsed: false,
      revealed: false,
      confidence: 'unsure',
      justified: false,
      flaggedKey: false,
    }, '2026-12-02')
    expect(unsureHit.dueOn).toBe('2026-12-05')
    expect(unsureHit.status).toBe('learning')

    // Independent correct + sure + justified on Dec 5 (only 4 days after miss) -> due +7 days (Dec 12), not mastered yet
    const earlyHit = nextReviewState(unsureHit, {
      questionId: '2022-Q27',
      correct: true,
      independent: true,
      hintUsed: false,
      revealed: false,
      confidence: 'sure',
      justified: true,
      flaggedKey: false,
    }, '2026-12-05')
    expect(earlyHit.dueOn).toBe('2026-12-12')
    expect(earlyHit.status).toBe('learning')

    // Delayed independent correct + justified on Dec 12 (>= 7 days after Dec 1 miss) -> mastered, interval 14 days
    const mastered = nextReviewState(earlyHit, {
      questionId: '2022-Q27',
      correct: true,
      independent: true,
      hintUsed: false,
      revealed: false,
      confidence: 'sure',
      justified: true,
      flaggedKey: false,
    }, '2026-12-12')
    expect(mastered.status).toBe('mastered')
    expect(mastered.intervalDays).toBe(14)
    expect(mastered.dueOn).toBe('2026-12-26')

    // Delayed miss reopens immediately
    const reopened = nextReviewState(mastered, {
      questionId: '2022-Q27',
      correct: false,
      independent: true,
      hintUsed: false,
      revealed: false,
      confidence: 'sure',
      justified: false,
      flaggedKey: false,
    }, '2026-12-26')
    expect(reopened.status).toBe('reopened')
    expect(reopened.dueOn).toBe('2026-12-27')
    expect(reopened.intervalDays).toBe(1)
  })

  it('never advances mastery for flagged-key items', () => {
    const state = nextReviewState(undefined, {
      questionId: '2024-Q26',
      correct: true,
      independent: true,
      hintUsed: false,
      revealed: false,
      confidence: 'sure',
      justified: true,
      flaggedKey: true,
    }, '2026-12-10')
    expect(state.status).toBe('flagged')
    expect(state.independentSuccessDates).toEqual([])
  })
})
