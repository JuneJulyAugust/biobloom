export type ReviewDayType = 'weekday' | 'weekend'

export type DecemberDayPlan = {
  localDate: string
  dayNumber: number
  dayOfWeek: string
  dayType: ReviewDayType
  week: 1 | 2 | 3 | 4
  targetEncounters: number
  targetLabs: number
  labNumbers?: number[]
  warmupSlots: number
  repairSlots: number
  coverageSlots: number
  estimatedMinutes: number
  focusTitle: string
}

export type QuestionScheduleCandidate = {
  questionId: string
  chapterNumber: number
  conceptIds: string[]
  status: 'incorrect' | 'corrected' | 'unsubmitted'
  cardStatus: 'draft' | 'verified' | 'flagged'
  attemptCount: number
  stemWordCount: number
  labIds: string[]
  passageGroupId?: string
  lastAttemptDate?: string
}

export type ChapterPractice = Pick<QuestionScheduleCandidate, 'questionId' | 'chapterNumber' | 'status'> & {
  conceptKey: string
}

export type ReviewStateStatus = 'new' | 'repair' | 'learning' | 'mastered' | 'reopened' | 'flagged'

export type ReviewState = {
  questionId: string
  status: ReviewStateStatus
  dueOn: string
  intervalDays: number
  independentSuccessDates: string[]
  justified: boolean
  lastEventAt: string
  lastMissDate?: string
}

export type ReviewOutcomeInput = {
  questionId: string
  correct: boolean
  independent: boolean
  hintUsed: boolean
  revealed: boolean
  confidence: 'sure' | 'unsure'
  justified: boolean
  flaggedKey: boolean
}

export type ScheduledTransferProbe = {
  id: string
  conceptIds: string[]
  linkedLabId?: string
  dueOn: string
}

export type AvailableLabEntry = {
  id: string
  number?: number
  supplemental?: boolean
  week: 1 | 2 | 3 | 4
  conceptIds: string[]
  completed: boolean
}

export type DailyDeckItem = {
  kind: 'question' | 'transfer_probe' | 'chapter'
  id: string
  segment: 'warmup' | 'repair' | 'retention' | 'coverage'
  sitting: 'A' | 'B'
  reason: string
  conceptKey: string
  learnFirst?: boolean
}

export type DailyDeck = {
  localDate: string
  dayPlan: DecemberDayPlan
  items: DailyDeckItem[]
  recommendedLabIds: string[]
}

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const
export const REVIEW_START_DATE = '2026-11-30'
export const DECEMBER_ACTIVITY_TARGET = 510
export const REVISED_REVIEW_START = '2026-12-12'
export const REVIEW_END_DATE = '2026-12-23'
export const REVIEW_MOCK_DATE = '2026-12-26'
export const REVIEW_MOCK_YEARS = [2020, 2016] as const
export const SPRINGLIGHT_CLASS_START_DATE = '2026-12-27'
export const SPRINGLIGHT_CLASS_END_DATE = '2026-12-31'
export const SPRINGLIGHT_SCHEDULE_URL = 'https://springlighteducation.com/biology-new/'
const ACTIVE_COVERAGE_CHAPTERS = new Set([8, 15, 42])
const EXPANSION_COVERAGE_CHAPTERS = new Set([23, 53, 54, 55])

const WEEK_FOCUS_TITLES: Record<1 | 2 | 3 | 4, string> = {
  1: 'Immune, endocrine, circulation, photosynthesis & electron transport',
  2: 'Genetics, chromosomal inheritance, protein processing & muscle',
  3: 'Plant transport, circulation bridges & mixed transfer',
  4: 'Consolidation, population genetics (Ch 23) & ecology (Ch 53–55)',
}

export function addCalendarDays(localDate: string, days: number): string {
  const [year, month, day] = localDate.split('-').map(Number)
  const date = new Date(Date.UTC(year!, month! - 1, day! + days))
  return date.toISOString().slice(0, 10)
}

export function calendarDaysBetween(earlierDate: string, laterDate: string): number {
  const [y1, m1, d1] = earlierDate.split('-').map(Number)
  const [y2, m2, d2] = laterDate.split('-').map(Number)
  const ms1 = Date.UTC(y1!, m1! - 1, d1!)
  const ms2 = Date.UTC(y2!, m2! - 1, d2!)
  return Math.round((ms2 - ms1) / 86_400_000)
}

// Lab numbers are stable across the library. Each topic finishes in time for its three-day check.
const REVISED_LABS: Record<string, number[]> = {
  '2026-12-12': [22, 13],
  '2026-12-13': [23, 16],
  '2026-12-14': [24],
  '2026-12-15': [25],
  '2026-12-16': [26],
  '2026-12-17': [27, 14],
  '2026-12-18': [28, 15],
  '2026-12-19': [29, 17],
  '2026-12-20': [30, 18],
  '2026-12-21': [19],
  '2026-12-22': [20],
  '2026-12-23': [21],
}

export type SavedDeckSizes = Record<string, number>

function isWeekend(localDate: string) {
  return [0, 6].includes(new Date(localDate + 'T00:00:00Z').getUTCDay())
}

function revisedWorkload(localDate: string, savedSizes: SavedDeckSizes) {
  let remaining = DECEMBER_ACTIVITY_TARGET
  for (let date = REVIEW_START_DATE; date < REVISED_REVIEW_START; date = addCalendarDays(date, 1)) {
    remaining -= savedSizes[date] ?? (isWeekend(date) ? 32 : 16)
  }
  const dates = Object.keys(REVISED_LABS)
  const weekends = dates.filter(isWeekend)
  const weekdayCount = dates.length - weekends.length
  // A weekend has two sittings. Spread rounding differences across the weekend dates.
  const weekdayTarget = Math.round(remaining / (weekdayCount + 2 * weekends.length))
  if (!isWeekend(localDate)) return weekdayTarget
  const weekendBudget = remaining - weekdayCount * weekdayTarget
  return Math.floor(weekendBudget / weekends.length) + Number(weekends.indexOf(localDate) < weekendBudget % weekends.length)
}

export function decemberDayPlan(localDate: string, savedSizes: SavedDeckSizes = {}): DecemberDayPlan {
  const date = new Date(`${localDate}T00:00:00Z`)
  const dayNumber = date.getUTCDate()
  const weekdayIndex = date.getUTCDay()
  const dayType: ReviewDayType = weekdayIndex === 0 || weekdayIndex === 6 ? 'weekend' : 'weekday'
  const dayIndex = calendarDaysBetween(REVIEW_START_DATE, localDate)
  const week: 1 | 2 | 3 | 4 =
    dayIndex < 7 ? 1 : dayIndex < 14 ? 2 : dayIndex < 21 ? 3 : 4
  const labNumbers = REVISED_LABS[localDate]
  const revisedTarget = labNumbers ? revisedWorkload(localDate, savedSizes) : 0
  const warmup = dayType === 'weekend' ? 4 : 3
  const coverage = dayType === 'weekend' ? 8 : 5

  const workload = localDate < REVIEW_START_DATE || localDate > REVIEW_END_DATE
    ? {
      targetEncounters: 0,
      targetLabs: 0,
      warmupSlots: 0,
      repairSlots: 0,
      coverageSlots: 0,
      estimatedMinutes: 0,
    } : labNumbers ? {
      labNumbers,
      targetEncounters: revisedTarget,
      targetLabs: labNumbers.length,
      warmupSlots: warmup,
      repairSlots: revisedTarget - coverage - warmup,
      coverageSlots: coverage,
      estimatedMinutes: Math.ceil(revisedTarget * 2.5) + labNumbers.reduce((sum, n) => sum + (n >= 22 ? 20 : 15), 0),
    } : dayType === 'weekend' ? {
      targetEncounters: 32,
      targetLabs: 2,
      warmupSlots: 4,
      repairSlots: 20,
      coverageSlots: 8,
      estimatedMinutes: 105,
    } : {
      targetEncounters: 16,
      targetLabs: 1,
      warmupSlots: 3,
      repairSlots: 8,
      coverageSlots: 5,
      estimatedMinutes: 65,
    }

  return {
    localDate,
    dayNumber,
    dayOfWeek: WEEKDAY_NAMES[weekdayIndex]!,
    dayType,
    week,
    ...workload,
    focusTitle: localDate >= SPRINGLIGHT_CLASS_START_DATE
      ? 'SpringLight USABO Test Prep'
      : localDate === REVIEW_MOCK_DATE ? 'Timed Open mocks' : WEEK_FOCUS_TITLES[week],
  }
}

export function decemberCalendarDays(savedSizes: SavedDeckSizes = {}): DecemberDayPlan[] {
  return Array.from({ length: calendarDaysBetween(REVIEW_START_DATE, REVIEW_END_DATE) + 1 }, (_, index) =>
    decemberDayPlan(addCalendarDays(REVIEW_START_DATE, index), savedSizes),
  )
}

function primaryConceptKey(candidate: QuestionScheduleCandidate): string {
  return candidate.conceptIds[0] ?? `ch${String(candidate.chapterNumber).padStart(2, '0')}`
}

function weekAffinityScore(chapterNumber: number, week: 1 | 2 | 3 | 4): number {
  const week1 = new Set([43, 45, 42, 40, 41, 44, 9, 10])
  const week2 = new Set([13, 14, 15, 16, 17, 18, 19, 20, 21, 5, 6, 7, 8, 50, 48, 49])
  const week3 = new Set([29, 35, 36, 37, 38, 39, 42, 51, 43, 45, 15])
  const week4 = new Set([23, 53, 54, 55])

  if (week === 1 && week1.has(chapterNumber)) return 0
  if (week === 2 && week2.has(chapterNumber)) return 0
  if (week === 3 && week3.has(chapterNumber)) return 0
  if (week === 4 && week4.has(chapterNumber)) return 0
  return 1
}

function interleaveByConcept<T extends { conceptKey: string; passageGroupId?: string }>(items: T[]): T[] {
  const remaining = [...items]
  const ordered: T[] = []

  while (remaining.length > 0) {
    const tail1 = ordered.at(-1)?.conceptKey
    const tail2 = ordered.at(-2)?.conceptKey
    const tail3 = ordered.at(-3)?.conceptKey
    const blockedConcept = tail1 && tail1 === tail2 && tail2 === tail3 ? tail1 : null

    let pickIndex = 0
    if (blockedConcept) {
      const altIndex = remaining.findIndex((entry) => entry.conceptKey !== blockedConcept)
      if (altIndex >= 0) pickIndex = altIndex
    }

    const picked = remaining.splice(pickIndex, 1)[0]!
    ordered.push(picked)

    // Keep shared-passage clusters together immediately after the first member
    if (picked.passageGroupId) {
      for (let i = 0; i < remaining.length; ) {
        if (remaining[i]!.passageGroupId === picked.passageGroupId) {
          ordered.push(remaining.splice(i, 1)[0]!)
        } else {
          i += 1
        }
      }
    }
  }

  return ordered
}

export function buildDailyDeck(input: {
  localDate: string
  candidates: QuestionScheduleCandidate[]
  states: Record<string, ReviewState>
  transferProbes: ScheduledTransferProbe[]
  availableLabs: AvailableLabEntry[]
  targetOverride?: number
  savedSizes?: SavedDeckSizes
  chapterPractice?: ChapterPractice[]
}): DailyDeck {
  const dayPlan = decemberDayPlan(input.localDate, input.savedSizes)
  if (!dayPlan.targetEncounters) {
    return { localDate: dayPlan.localDate, dayPlan, items: [], recommendedLabIds: [] }
  }
  const target = Math.max(0, input.targetOverride ?? dayPlan.targetEncounters)
  const practice = dayPlan.labNumbers ? input.chapterPractice ?? [] : []
  const missed = practice.filter(question => question.status !== 'unsubmitted')
  const remainingBudget = practice.length ? decemberCalendarDays(input.savedSizes)
    .filter(day => day.localDate >= input.localDate)
    .reduce((sum, day) => sum + day.targetEncounters, 0) : 0
  // Leave room for previously missed chapter questions without treating them as audited guided cards.
  const chapterSlots = remainingBudget ? Math.min(target, Math.ceil(missed.length * target / remainingBudget)) : 0
  const totalSlots = target - chapterSlots
  // Make a missing proof reachable in a regular retry slot, without changing saved decks.
  const proofDue = (state: ReviewState) => Boolean(dayPlan.labNumbers && needsMasteryReason(state) &&
    state.independentSuccessDates.every(date => date < input.localDate))
  const eligible = input.candidates.filter((candidate) => {
    const state = input.states[candidate.questionId]
    return candidate.cardStatus === 'verified' &&
      (!state || (state.status !== 'mastered' && state.status !== 'flagged' && (state.dueOn <= input.localDate || proofDue(state))))
  })

  const usedIds = new Set<string>()
  const warmupItems: DailyDeckItem[] = []

  // Do not defer a due lab check into the travel break.
  const probeLimit = input.localDate === REVIEW_END_DATE ? totalSlots : Math.min(dayPlan.warmupSlots, totalSlots)
  const dueProbes = input.transferProbes
    .filter((probe) => probe.dueOn <= input.localDate)
    .sort((left, right) => left.dueOn.localeCompare(right.dueOn) || left.id.localeCompare(right.id))
    .slice(0, probeLimit)

  for (const probe of dueProbes) {
    warmupItems.push({
      kind: 'transfer_probe',
      id: probe.id,
      segment: 'warmup',
      sitting: 'A',
      reason: 'Due delayed transfer probe',
      conceptKey: probe.conceptIds[0] ?? 'transfer',
    })
  }

  // 2. Due spaced-retrieval questions (reserve up to 40% of slots)
  const firstPassCount = eligible.filter(candidate => !input.states[candidate.questionId]).length
  const firstPassSlots = practice.length ? Math.ceil(firstPassCount * target / remainingBudget) : 0
  const maxDueQuestionSlots = Math.max(0, Math.min(Math.floor(totalSlots * 0.4), totalSlots - firstPassSlots) - warmupItems.length)
  const dueQuestions = eligible
    .filter((candidate) => input.states[candidate.questionId] !== undefined)
    .sort((left, right) => {
      const leftState = input.states[left.questionId]!
      const rightState = input.states[right.questionId]!
      return (
        Number(proofDue(rightState)) - Number(proofDue(leftState)) ||
        leftState.dueOn.localeCompare(rightState.dueOn) ||
        right.stemWordCount - left.stemWordCount ||
        left.questionId.localeCompare(right.questionId)
      )
    })

  const dueRepairEntries: (DailyDeckItem & { passageGroupId?: string; stemWordCount: number })[] = []
  function addDueQuestion(candidate: QuestionScheduleCandidate) {
    usedIds.add(candidate.questionId)
    dueRepairEntries.push({
      kind: 'question',
      id: candidate.questionId,
      segment: candidate.status === 'corrected' ? 'retention' : 'repair',
      sitting: 'A',
      reason: proofDue(input.states[candidate.questionId]!) ? 'Mastery check · answer and explain' : 'Due spaced retrieval',
      conceptKey: primaryConceptKey(candidate),
      passageGroupId: candidate.passageGroupId,
      stemWordCount: candidate.stemWordCount,
    })
  }
  dueQuestions.slice(0, maxDueQuestionSlots).forEach(addDueQuestion)

  const newToReview = eligible.filter((candidate) => input.states[candidate.questionId] === undefined)

  // 3. Repair block: latest-incorrect items (twice-wrong first, week affinity, longest stem first)
  const remainingSlotsAfterDue = Math.max(0, totalSlots - warmupItems.length - dueRepairEntries.length)
  const desiredRepairAndRetention = Math.min(
    remainingSlotsAfterDue,
    Math.max(0, dayPlan.repairSlots - dueRepairEntries.length),
  )

  const incorrectPool = newToReview
    .filter((candidate) => candidate.status === 'incorrect')
    .sort((left, right) =>
      weekAffinityScore(left.chapterNumber, dayPlan.week) - weekAffinityScore(right.chapterNumber, dayPlan.week) ||
      right.attemptCount - left.attemptCount ||
      right.stemWordCount - left.stemWordCount ||
      left.questionId.localeCompare(right.questionId),
    )

  const correctedPool = newToReview
    .filter((candidate) => candidate.status === 'corrected')
    .sort((left, right) =>
      weekAffinityScore(left.chapterNumber, dayPlan.week) - weekAffinityScore(right.chapterNumber, dayPlan.week) ||
      (left.lastAttemptDate ?? '').localeCompare(right.lastAttemptDate ?? '') ||
      right.stemWordCount - left.stemWordCount ||
      left.questionId.localeCompare(right.questionId),
    )

  const repairTarget = Math.ceil(desiredRepairAndRetention * 0.6)
  const repairSelected = incorrectPool.slice(0, repairTarget)
  for (const candidate of repairSelected) usedIds.add(candidate.questionId)

  const retentionTarget = desiredRepairAndRetention - repairSelected.length
  const retentionSelected = correctedPool.slice(0, retentionTarget)
  for (const candidate of retentionSelected) usedIds.add(candidate.questionId)

  // Borrow across the two pools when one runs out.
  function fillRepairAndRetention(target: number) {
    for (const candidate of [...incorrectPool, ...correctedPool]) {
      if (repairSelected.length + retentionSelected.length >= target) break
      if (usedIds.has(candidate.questionId)) continue
      usedIds.add(candidate.questionId)
      if (candidate.status === 'incorrect') repairSelected.push(candidate)
      else retentionSelected.push(candidate)
    }
  }
  fillRepairAndRetention(desiredRepairAndRetention)

  // 4. Coverage block: active-chapter blanks first (Ch8, Ch15, Ch42), then expansion (Ch23, Ch53-55)
  const slotsLeftForCoverage = Math.max(
    0,
    totalSlots - warmupItems.length - dueRepairEntries.length - repairSelected.length - retentionSelected.length,
  )

  const coveragePool = newToReview
    .filter((candidate) => candidate.status === 'unsubmitted')
    .sort((left, right) => {
      const leftActive = ACTIVE_COVERAGE_CHAPTERS.has(left.chapterNumber) ? 0 : EXPANSION_COVERAGE_CHAPTERS.has(left.chapterNumber) ? 1 : 2
      const rightActive = ACTIVE_COVERAGE_CHAPTERS.has(right.chapterNumber) ? 0 : EXPANSION_COVERAGE_CHAPTERS.has(right.chapterNumber) ? 1 : 2
      return (
        leftActive - rightActive ||
        left.chapterNumber - right.chapterNumber ||
        left.questionId.localeCompare(right.questionId)
      )
    })

  const coverageEntries: (DailyDeckItem & { passageGroupId?: string })[] = []
  for (const candidate of coveragePool) {
    if (coverageEntries.length >= slotsLeftForCoverage) break
    if (usedIds.has(candidate.questionId)) continue
    usedIds.add(candidate.questionId)
    coverageEntries.push({
      kind: 'question',
      id: candidate.questionId,
      segment: 'coverage',
      sitting: dayPlan.dayType === 'weekend' ? 'B' : 'A',
      reason: ACTIVE_COVERAGE_CHAPTERS.has(candidate.chapterNumber)
        ? 'Active-chapter unsubmitted baseline'
        : 'New topic coverage (learn first)',
      conceptKey: primaryConceptKey(candidate),
      passageGroupId: candidate.passageGroupId,
      learnFirst: EXPANSION_COVERAGE_CHAPTERS.has(candidate.chapterNumber),
    })

    // Pull sibling shared-passage items together when capacity allows
    if (candidate.passageGroupId) {
      const siblings = coveragePool.filter(
        (other) => !usedIds.has(other.questionId) && other.passageGroupId === candidate.passageGroupId,
      )
      for (const sibling of siblings) {
        if (coverageEntries.length >= slotsLeftForCoverage) break
        usedIds.add(sibling.questionId)
        coverageEntries.push({
          kind: 'question',
          id: sibling.questionId,
          segment: 'coverage',
          sitting: dayPlan.dayType === 'weekend' ? 'B' : 'A',
          reason: 'Shared passage cluster',
          conceptKey: primaryConceptKey(sibling),
          passageGroupId: sibling.passageGroupId,
          learnFirst: EXPANSION_COVERAGE_CHAPTERS.has(sibling.chapterNumber),
        })
      }
    }
  }

  // Empty coverage slots go to questions new to Review first, then to additional due retrieval.
  fillRepairAndRetention(totalSlots - warmupItems.length - dueRepairEntries.length - coverageEntries.length)
  const remainingSlots = totalSlots - warmupItems.length - dueRepairEntries.length -
    repairSelected.length - retentionSelected.length - coverageEntries.length
  dueQuestions.slice(maxDueQuestionSlots, maxDueQuestionSlots + remainingSlots).forEach(addDueQuestion)

  // Order repair entries with longest stem first, then interleave by concept
  const repairItemsRaw = [
    ...dueRepairEntries.filter((entry) => entry.segment === 'repair'),
    ...repairSelected.map((candidate) => ({
      kind: 'question' as const,
      id: candidate.questionId,
      segment: 'repair' as const,
      sitting: 'A' as const,
      reason: candidate.attemptCount >= 2 ? 'Twice-missed repair' : 'Missed repair',
      conceptKey: primaryConceptKey(candidate),
      passageGroupId: candidate.passageGroupId,
      stemWordCount: candidate.stemWordCount,
    })),
  ].sort((left, right) => right.stemWordCount - left.stemWordCount || left.id.localeCompare(right.id))

  const retentionItemsRaw = [
    ...dueRepairEntries.filter((entry) => entry.segment === 'retention'),
    ...retentionSelected.map((candidate) => ({
      kind: 'question' as const,
      id: candidate.questionId,
      segment: 'retention' as const,
      sitting: (dayPlan.dayType === 'weekend' ? 'B' : 'A') as 'A' | 'B',
      reason: 'Same-day correction retention check',
      conceptKey: primaryConceptKey(candidate),
      passageGroupId: candidate.passageGroupId,
    })),
  ]

  const stripMeta = <T extends DailyDeckItem>(entry: T): DailyDeckItem => ({
    kind: entry.kind,
    id: entry.id,
    segment: entry.segment,
    sitting: entry.sitting,
    reason: entry.reason,
    conceptKey: entry.conceptKey,
    ...(entry.learnFirst ? { learnFirst: true } : {}),
  })

  const items: DailyDeckItem[] = [
    ...warmupItems,
    ...interleaveByConcept(repairItemsRaw).map(stripMeta),
    ...interleaveByConcept(retentionItemsRaw).map(stripMeta),
    ...interleaveByConcept(coverageEntries).map(stripMeta),
  ]

  // Fill the reserved chapter slots, then any remaining openings, with worked examples.
  const extras = [...practice].sort((a, b) =>
    Number(a.status === 'unsubmitted') - Number(b.status === 'unsubmitted') ||
    weekAffinityScore(a.chapterNumber, dayPlan.week) - weekAffinityScore(b.chapterNumber, dayPlan.week) ||
    Number(a.status === 'corrected') - Number(b.status === 'corrected') ||
    a.questionId.localeCompare(b.questionId))
  for (const extra of extras.slice(0, target - items.length)) {
    items.push({
      kind: 'chapter', id: extra.questionId, conceptKey: extra.conceptKey,
      segment: extra.status === 'unsubmitted' ? 'coverage' : extra.status === 'incorrect' ? 'repair' : 'retention',
      sitting: dayPlan.dayType === 'weekend' ? 'B' : 'A',
      reason: 'Chapter practice',
    })
  }

  // Balance the two sittings after interleaving concepts and adding chapter practice.
  if (dayPlan.labNumbers) {
    if (dayPlan.dayType === 'weekend') {
      items.forEach((item, index) => { item.sitting = index < Math.ceil(items.length / 2) ? 'A' : 'B' })
    }
    const recommendedLabIds = dayPlan.labNumbers.flatMap(number =>
      input.availableLabs.filter(lab => lab.number === number && !lab.completed).map(lab => lab.id))
    return { localDate: dayPlan.localDate, dayPlan, items, recommendedLabIds }
  }

  // Select recommended lab(s) matching today's concepts and current week
  const todayConcepts = new Set(items.map((item) => item.conceptKey))
  const recommendedLabIds = input.availableLabs.filter(lab => !lab.supplemental)
    .sort((left, right) => {
      const leftDone = left.completed ? 1 : 0
      const rightDone = right.completed ? 1 : 0
      const leftWeekMatch = left.week === dayPlan.week ? 0 : Math.abs(left.week - dayPlan.week)
      const rightWeekMatch = right.week === dayPlan.week ? 0 : Math.abs(right.week - dayPlan.week)
      const leftConceptMatch = left.conceptIds.some((id) => todayConcepts.has(id)) ? 0 : 1
      const rightConceptMatch = right.conceptIds.some((id) => todayConcepts.has(id)) ? 0 : 1
      return (
        leftDone - rightDone ||
        leftWeekMatch - rightWeekMatch ||
        leftConceptMatch - rightConceptMatch ||
        left.id.localeCompare(right.id)
      )
    })
    .slice(0, dayPlan.targetLabs)
    .map((lab) => lab.id)

  return {
    localDate: dayPlan.localDate,
    dayPlan,
    items,
    recommendedLabIds,
  }
}

export function needsMasteryReason(state: ReviewState) {
  return state.status === 'learning' && !state.justified && state.intervalDays === 7 &&
    retrievalComplete(state.independentSuccessDates, state.lastMissDate)
}

export function retrievalComplete(dates: string[], lastMiss?: string) {
  const successes = [...new Set(dates)].filter(date => !lastMiss || date > lastMiss).sort()
  return successes.length >= 2 && calendarDaysBetween(lastMiss ?? successes[0]!, successes.at(-1)!) >= 7
}

/** The reason comes after the answer. A correct reason can finish today's qualifying retrieval. */
export function applyJustification(current: ReviewState, proves: boolean, date: string): ReviewState {
  if (!proves || current.justified || current.status !== 'learning' || !current.independentSuccessDates.includes(date)) return current
  const justified = { ...current, justified: true }
  if (current.intervalDays !== 7 || !retrievalComplete(current.independentSuccessDates, current.lastMissDate)) return justified
  return { ...justified, status: 'mastered', dueOn: addCalendarDays(date, 14), intervalDays: 14 }
}

export function nextReviewState(
  current: ReviewState | undefined,
  outcome: ReviewOutcomeInput,
  localDate: string,
  eventTimestamp = new Date().toISOString(),
): ReviewState {
  if (outcome.flaggedKey) {
    return {
      questionId: outcome.questionId,
      status: 'flagged',
      dueOn: addCalendarDays(localDate, 30),
      intervalDays: 30,
      independentSuccessDates: current?.independentSuccessDates ?? [],
      justified: false,
      lastEventAt: eventTimestamp,
      lastMissDate: current?.lastMissDate,
    }
  }

  // Miss, reveal, or hint always schedules next-day repair
  if (!outcome.correct || outcome.revealed || outcome.hintUsed) {
    const wasMastered = current?.status === 'mastered'
    return {
      questionId: outcome.questionId,
      status: wasMastered ? 'reopened' : 'repair',
      dueOn: addCalendarDays(localDate, 1),
      intervalDays: 1,
      independentSuccessDates: [],
      justified: false,
      lastEventAt: eventTimestamp,
      lastMissDate: localDate,
    }
  }

  // Non-independent correction (same-session after feedback) never counts toward mastery
  if (!outcome.independent || current?.lastMissDate === localDate) {
    return {
      questionId: outcome.questionId,
      status: current?.status === 'reopened' ? 'reopened' : 'repair',
      dueOn: addCalendarDays(localDate, 1),
      intervalDays: 1,
      independentSuccessDates: [],
      justified: false,
      lastEventAt: eventTimestamp,
      lastMissDate: current?.lastMissDate ?? localDate,
    }
  }

  const nextDates = [...new Set([...(current?.independentSuccessDates ?? []), localDate])]
    .filter(date => !current?.lastMissDate || date > current.lastMissDate).sort()
  const lastMissDate = current?.lastMissDate

  if (outcome.confidence === 'unsure') {
    return {
      questionId: outcome.questionId,
      status: 'learning',
      dueOn: addCalendarDays(localDate, 3),
      intervalDays: 3,
      independentSuccessDates: nextDates,
      justified: outcome.justified,
      lastEventAt: eventTimestamp,
      lastMissDate,
    }
  }

  const meetsMastery = retrievalComplete(nextDates, lastMissDate) && outcome.justified
  if (meetsMastery) {
    const previousInterval = current?.intervalDays ?? 7
    const nextInterval = previousInterval >= 14 ? 30 : 14
    return {
      questionId: outcome.questionId,
      status: 'mastered',
      dueOn: addCalendarDays(localDate, nextInterval),
      intervalDays: nextInterval,
      independentSuccessDates: nextDates,
      justified: true,
      lastEventAt: eventTimestamp,
      lastMissDate,
    }
  }

  return {
    questionId: outcome.questionId,
    status: 'learning',
    dueOn: addCalendarDays(localDate, 7),
    intervalDays: 7,
    independentSuccessDates: nextDates,
    justified: outcome.justified,
    lastEventAt: eventTimestamp,
    lastMissDate,
  }
}
