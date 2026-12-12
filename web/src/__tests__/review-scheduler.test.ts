import { describe, expect, it } from 'vitest'

import {
  applyJustification,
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
  it('offers a spaced, still-unjustified question in the next deck without counting it as mastered', () => {
    const ready: ReviewState = { questionId: 'proof', status: 'learning', intervalDays: 7, dueOn: '2026-12-18',
      independentSuccessDates: ['2026-11-30', '2026-12-11'], justified: false, lastEventAt: '2026-12-11' }
    const input = {
      candidates: ['proof','recent','done'].map(questionId => candidate({ questionId })),
      states: { proof: ready, recent: { ...ready, questionId: 'recent', independentSuccessDates: ['2026-12-11','2026-12-12'] },
        done: { ...ready, questionId: 'done', justified: true } }, transferProbes: [], availableLabs: [],
    }
    expect(buildDailyDeck({ ...input, localDate: '2026-12-11' }).items).toEqual([])
    const items = buildDailyDeck({ ...input, localDate: '2026-12-12' }).items
    expect(items.map(item => item.id)).toEqual(['proof'])
    expect(items[0].reason).toContain('Mastery check')
    expect(ready.status).toBe('learning')
  })

  it('plans review through Dec 23, then reserves the mock day and class handoff', () => {
    const days = decemberCalendarDays()
    expect(days).toHaveLength(24)
    expect(days[0]).toMatchObject({
      localDate: '2026-11-30',
      dayNumber: 30,
      dayOfWeek: 'Mon',
      dayType: 'weekday',
      targetEncounters: 16,
      targetLabs: 1,
      week: 1,
    })
    const dec5 = decemberDayPlan('2026-12-05')
    expect(dec5).toMatchObject({
      localDate: '2026-12-05',
      dayNumber: 5,
      dayType: 'weekend',
      targetEncounters: 32,
      targetLabs: 2,
      week: 1,
    })
    const totalEncounters = days.reduce((sum, day) => sum + day.targetEncounters, 0)
    expect(days.filter((day) => day.dayType === 'weekday').map((day) => day.targetEncounters))
      .toEqual([...Array(10).fill(16), ...Array(8).fill(18)])
    expect(days.filter((day) => day.dayType === 'weekend').map((day) => day.targetEncounters))
      .toEqual([32, 32, 36, 36, 35, 35])
    expect(totalEncounters).toBe(510)
    expect(days.reduce((sum, day) => sum + day.targetLabs, 0)).toBe(32)
    expect(days.filter((day) => day.dayOfWeek === 'Mon').map(({ localDate, week }) => [localDate, week])).toEqual([
      ['2026-11-30', 1], ['2026-12-07', 2], ['2026-12-14', 3], ['2026-12-21', 4],
    ])
    expect(days.at(-1)).toMatchObject({ localDate: '2026-12-23', targetEncounters: 18, targetLabs: 1 })
    expect(decemberDayPlan('2026-12-26')).toMatchObject({ focusTitle: 'Timed Open mocks', targetEncounters: 0, targetLabs: 0 })
    expect(decemberDayPlan('2026-12-27')).toMatchObject({ targetEncounters: 0, targetLabs: 0 })
  })

  it('keeps saved decks, distributes the remaining budget and schedules every remaining lab once', () => {
    const earlier = decemberCalendarDays().slice(0, 12)
    const sizes = [16, 16, 16, 16, 16, 32, 25, 13, 11, 11, 10, 10]
    const saved = Object.fromEntries(earlier.map((day, i) => [day.localDate, sizes[i]!]))
    const days = decemberCalendarDays(saved)
    expect(days.slice(0, 12)).toEqual(earlier)
    const revised = days.slice(12)
    expect(revised.map(day => day.targetEncounters)).toEqual([40, 40, 20, 20, 20, 20, 20, 39, 39, 20, 20, 20])
    expect(revised.flatMap(day => day.labNumbers!).sort((a, b) => a - b)).toEqual(Array.from({ length: 18 }, (_, i) => i + 13))
    expect(revised.slice(0, 9).map(day => day.labNumbers![0])).toEqual([22, 23, 24, 25, 26, 27, 28, 29, 30])
    const deck = buildDailyDeck({
      localDate: '2026-12-12', savedSizes: saved, states: {}, transferProbes: [],
      availableLabs: [22, 13].map(number => ({ id: String(number), number, week: 2, conceptIds: [], completed: number === 13 })),
      candidates: Array.from({ length: 50 }, (_, i) => candidate({ questionId: String(i) })),
      chapterPractice: Array.from({ length: 64 }, (_, i) => ({
        questionId: 'practice' + i, chapterNumber: 1, status: 'corrected', conceptKey: 'one',
      })),
    })
    expect(deck.recommendedLabIds).toEqual(['22'])
    expect(deck.items).toHaveLength(40)
    expect(deck.items.filter(item => item.kind === 'chapter')).toHaveLength(9)
  })

  it('credits a proving reason immediately and discards successes before a miss', () => {
    const state: ReviewState = {
      status: 'learning', questionId: 'one', dueOn: '2026-12-22', intervalDays: 7,
      justified: false, lastEventAt: '', independentSuccessDates: ['2026-12-08', '2026-12-15'],
    }
    expect(applyJustification(state, true, '2026-12-15')).toMatchObject({ status: 'mastered', justified: true })
    expect(applyJustification(state, false, '2026-12-15')).toEqual(state)
    expect(applyJustification({ ...state, lastMissDate: '2026-12-08' }, true, '2026-12-15').status).toBe('learning')
    expect(applyJustification(state, true, '2026-12-16')).toEqual(state)
  })

  it('makes plant cards eligible on opening day and skips regular workloads on mock and class days', () => {
    const input = {
      candidates: [
        candidate({ questionId: '2020-Q10', chapterNumber: 38, status: 'unsubmitted' }),
        candidate({ questionId: '2021-Q10', chapterNumber: 39 }),
      ],
      states: {},
      transferProbes: [{ id: 'tp-1', conceptIds: [], dueOn: '2026-12-26' }],
      availableLabs: [{ id: 'lab-plant', week: 3 as const, conceptIds: [], completed: false }],
    }
    expect(buildDailyDeck({ ...input, localDate: '2026-11-30' }).items.map(({ id }) => id))
      .toEqual(['2021-Q10', '2020-Q10'])
    for (const localDate of ['2026-11-29', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-31']) {
      expect(buildDailyDeck({ ...input, localDate, targetOverride: 30 })).toMatchObject({
        localDate, items: [], recommendedLabIds: [],
      })
    }
  })

  it('uses the restored slots for repair and retention when building daily decks', () => {
    const candidates = (['incorrect', 'corrected', 'unsubmitted'] as const).flatMap((status) =>
      Array.from({ length: 20 }, (_, index) => candidate({ questionId: `${status}-${index}`, status })),
    )
    for (const [localDate, total, repairAndRetention] of [
      ['2026-11-30', 16, 8],
      ['2026-12-05', 32, 20],
      ['2026-12-19', 35, 23],
    ] as const) {
      const { items } = buildDailyDeck({ localDate, candidates, states: {}, transferProbes: [], availableLabs: [] })
      expect(items).toHaveLength(total)
      expect(items.filter(({ segment }) => segment === 'repair' || segment === 'retention')).toHaveLength(repairAndRetention)
    }
  })

  it.each([
    ['2026-12-14', 18],
    ['2026-12-20', 35],
  ] as const)('fills the %s deck after the unsubmitted pool runs out', (localDate, target) => {
    const candidates = [
      ...Array.from({ length: 6 }, (_, index) => candidate({ questionId: `incorrect-${index}` })),
      ...Array.from({ length: 32 }, (_, index) =>
        candidate({ questionId: `corrected-${index}`, status: 'corrected' })),
    ]
    const { items } = buildDailyDeck({ localDate, candidates, states: {}, transferProbes: [], availableLabs: [] })
    expect(items).toHaveLength(target)
    expect(new Set(items.map(item => item.id)).size).toBe(target)
    expect(items.filter(item => item.segment === 'repair')).toHaveLength(6)
    expect(items.filter(item => item.segment === 'retention')).toHaveLength(target - 6)
  })

  it('keeps first-pass coverage and caps retrieval while unused questions can fill the deck', () => {
    const localDate = '2026-12-14'
    const due = Array.from({ length: 12 }, (_, index) =>
      candidate({ questionId: `due-${index}`, stemWordCount: 200 }))
    const fresh = Array.from({ length: 16 }, (_, index) =>
      candidate({ questionId: `fresh-${index}` }))
    const blank = candidate({ questionId: 'first-pass', status: 'unsubmitted', chapterNumber: 42 })
    const states: Record<string, ReviewState> = Object.fromEntries(due.map(({ questionId }) => [
      questionId,
      { questionId, status: 'repair', dueOn: localDate, intervalDays: 1,
        independentSuccessDates: [], justified: false, lastEventAt: localDate + 'T12:00:00Z' },
    ]))
    const { items } = buildDailyDeck({ localDate, candidates: [...due, ...fresh, blank], states,
      transferProbes: [{ id: 'delayed', conceptIds: [], dueOn: localDate }], availableLabs: [] })
    expect(items).toHaveLength(18)
    expect(items[0]?.id).toBe('delayed')
    expect(items.filter(item => item.reason === 'Due spaced retrieval')).toHaveLength(6)
    expect(items.filter(item => item.id.startsWith('fresh-'))).toHaveLength(10)
    expect(items.find(item => item.id === 'first-pass')?.segment).toBe('coverage')
  })

  it('borrows due retrievals while leaving flagged, mastered, and not-yet-due questions out', () => {
    const localDate = '2026-12-14'
    const state = { status: 'learning', dueOn: localDate, intervalDays: 7,
      independentSuccessDates: [], justified: false, lastEventAt: localDate + 'T12:00:00Z' } as const
    const states: Record<string, ReviewState> = {}
    for (const questionId of ['due-a', 'due-b', 'future', 'mastered', 'pending-key']) {
      states[questionId] = { ...state, independentSuccessDates: [], questionId }
    }
    states.future!.dueOn = '2026-12-15'
    states.mastered!.status = 'mastered'
    states['pending-key']!.status = 'flagged'
    const candidates = [
      ...Object.keys(states).map(questionId => candidate({ questionId, status: 'unsubmitted' })),
      candidate({ questionId: 'flagged-card', cardStatus: 'flagged' }),
    ]
    const deck = buildDailyDeck({ localDate, candidates, states, transferProbes: [], availableLabs: [], targetOverride: 4 })
    expect(deck.items.map(item => item.id)).toEqual(['due-a', 'due-b'])
    expect(deck.items.every(item => item.reason === 'Due spaced retrieval')).toBe(true)
  })

  it('finishes checks due on the final day without pulling in travel-day checks', () => {
    const deck = buildDailyDeck({
      localDate: '2026-12-23', candidates: [], states: {}, availableLabs: [],
      transferProbes: Array.from({ length: 5 }, (_, i) => ({
        id: 'probe' + i, conceptIds: [], dueOn: i === 4 ? '2026-12-24' : '2026-12-23',
      })),
    })
    expect(deck.items.map(item => item.id)).toEqual(['probe0', 'probe1', 'probe2', 'probe3'])
  })

  it('keeps delayed probes inside the encounter limit for a shortened sitting', () => {
    const localDate = '2026-12-14'
    const deck = buildDailyDeck({ localDate, candidates: [], states: {}, availableLabs: [], targetOverride: 1,
      transferProbes: ['a', 'b', 'c'].map(id => ({ id, conceptIds: [], dueOn: localDate })) })
    expect(deck.items.map(item => item.id)).toEqual(['a'])
  })

  it('excludes flagged keys, prioritizes due probes and long stems, and interleaves concepts', () => {
    const candidates: QuestionScheduleCandidate[] = [
      candidate({ questionId: '2024-Q26', cardStatus: 'flagged', chapterNumber: 49 }),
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
