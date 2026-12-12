import {
  RELATIONSHIP_KINDS,
  TRAP_TAGS,
  type JustificationKind,
  type RelationshipKind,
  type ReviewCard,
  type TrapTag,
} from './content-schema'

export type PatternEvidenceState =
  | 'unassessed'
  | 'suspected'
  | 'observed'
  | 'no_selections'

export type ReviewMetricEvent = {
  eventType: 'card_attempt' | 'post_transfer' | 'chapter_attempt' | 'browser_attempt' | 'browser_recheck' | 'verify_claim' | 'justification_probe' | 'lab_step' | 'transfer_probe'
  questionId: string
  localDate?: string
  studyDate?: string
  selectedChoiceIds?: string[]
  confidence?: 'sure' | 'unsure'
  correct: boolean
  independent: boolean
  relationship?: RelationshipKind
  justificationKind?: JustificationKind
}

export type TrapMetricSummary = {
  exposed: number
  selected: number
  distinctChapters: number
  selectionRate: number | null
  evidenceState: PatternEvidenceState
  questionIds: string[]
}

export type ReviewMetricsReport = {
  afterPractice: { corrected: number; missed: number; stayedCorrect: number; initiallyCorrect: number; stillMissed: string[] }
  laterRecall: { correct: number; total: number }
  firstAttempts: { correct: number; total: number }
  repeatAttempts: { correct: number; total: number }
  sureAttempts: { correct: number; total: number }
  selectAll: { correct: number; total: number; omissions: number }
  traps: Record<TrapTag, TrapMetricSummary>
  verifyFalseClaimAccuracy: { correct: number; total: number }
  justification: { proves: number; relatedNotProving: number; total: number }
  labPrecisionByRelationship: Record<RelationshipKind, { correct: number; total: number }>
  transferAccuracy: { correct: number; total: number }
}

function deriveEvidenceState(
  exposed: number,
  selected: number,
  distinctChapters: number,
): PatternEvidenceState {
  if (exposed === 0) return 'unassessed'
  if (selected === 0) return 'no_selections'
  if (distinctChapters >= 2) return 'observed'
  return 'suspected'
}

/** Events arrive in submission order, including any locally pending answers. */
export function computeTrapMetrics(
  events: ReviewMetricEvent[],
  cardsById: Record<string, ReviewCard>,
): ReviewMetricsReport {
  const trapCounts = new Map<
    TrapTag,
    {
      exposed: number
      selected: number
      chapters: Set<number>
      questionIds: Set<string>
    }
  >()
  for (const tag of TRAP_TAGS) {
    trapCounts.set(tag, {
      exposed: 0,
      selected: 0,
      chapters: new Set(),
      questionIds: new Set(),
    })
  }

  const labPrecision = Object.fromEntries(
    RELATIONSHIP_KINDS.map((kind) => [kind, { correct: 0, total: 0 }]),
  ) as Record<RelationshipKind, { correct: number; total: number }>

  const seen = new Set<string>()
  const beforePractice = new Map<string, boolean>()
  const afterPractice = { corrected: 0, missed: 0, stayedCorrect: 0, initiallyCorrect: 0, stillMissed: [] as string[] }
  const unresolved = new Set<string>()
  const correctedOn = new Map<string, string>()
  const laterRecall = { correct: 0, total: 0 }
  const firstAttempts = { correct: 0, total: 0 }
  const repeatAttempts = { correct: 0, total: 0 }
  const sureAttempts = { correct: 0, total: 0 }
  const selectAll = { correct: 0, total: 0, omissions: 0 }
  const verifyFalseClaimAccuracy = { correct: 0, total: 0 }
  const justification = { proves: 0, relatedNotProving: 0, total: 0 }
  const transferAccuracy = { correct: 0, total: 0 }

  for (const event of events) {
    const card = cardsById[event.questionId]
    const isFlagged = card && (card.status === 'flagged' || card.keyAudit?.disposition === 'flagged')
    if (isFlagged) continue

    // A guided question has one independent answer per daily deck. Pair only within that deck.
    const slot = event.localDate && event.localDate + '/' + event.questionId
    if (event.eventType === 'post_transfer' && !event.independent && slot && beforePractice.has(slot)) {
      if (beforePractice.get(slot)) {
        afterPractice.initiallyCorrect++
        if (event.correct) afterPractice.stayedCorrect++
      } else {
        afterPractice.missed++
        if (event.correct) {
          afterPractice.corrected++
          if (event.studyDate) correctedOn.set(event.questionId, event.studyDate)
        }
      }
      if (!event.correct) unresolved.add(event.questionId)
      else unresolved.delete(event.questionId)
      beforePractice.delete(slot)
    } else if (event.eventType === 'card_attempt' && event.independent && card?.status === 'verified') {
      if (slot) beforePractice.set(slot, event.correct)
      // Use the first independent try on a later study day, even when working ahead in the calendar.
      const corrected = correctedOn.get(event.questionId)
      if (corrected && event.studyDate && event.studyDate > corrected) {
        laterRecall.total++
        if (event.correct) laterRecall.correct++
        else unresolved.add(event.questionId)
        correctedOn.delete(event.questionId)
      }
      if (event.correct) unresolved.delete(event.questionId)
      const attempts = seen.has(event.questionId) ? repeatAttempts : firstAttempts
      seen.add(event.questionId)
      attempts.total++
      if (event.correct) attempts.correct++
      if (event.confidence === 'sure') {
        sureAttempts.total++
        if (event.correct) sureAttempts.correct++
      }
      if (card.responseFormat === 'select_all') {
        selectAll.total++
        if (event.correct) selectAll.correct++
        else if (event.selectedChoiceIds?.length && card.acceptedChoiceSets.every(set =>
          set.some(id => !event.selectedChoiceIds?.includes(id)))) selectAll.omissions++
      }

      const exposedTraps = new Set<TrapTag>()
      for (const option of card.options) {
        if (!option.isKeyChoice && option.trap) exposedTraps.add(option.trap)
      }
      const selectedTraps = new Set<TrapTag>()
      for (const choiceId of event.selectedChoiceIds ?? []) {
        const option = card.options.find((entry) => entry.choiceId === choiceId)
        if (option && !option.isKeyChoice && option.trap) {
          selectedTraps.add(option.trap)
        }
      }
      for (const trap of exposedTraps) {
        const bucket = trapCounts.get(trap)!
        bucket.exposed += 1
        if (!event.correct && selectedTraps.has(trap)) {
          bucket.selected += 1
          bucket.chapters.add(card.chapterNumber)
          bucket.questionIds.add(event.questionId)
        }
      }
    } else if (event.eventType === 'verify_claim') {
      verifyFalseClaimAccuracy.total += 1
      if (event.correct) verifyFalseClaimAccuracy.correct += 1
    } else if (event.eventType === 'justification_probe') {
      justification.total += 1
      if (event.justificationKind === 'proves') justification.proves += 1
      if (event.justificationKind === 'related_not_proving') justification.relatedNotProving += 1
    } else if (event.eventType === 'lab_step' && event.independent && event.relationship) {
      labPrecision[event.relationship].total += 1
      if (event.correct) labPrecision[event.relationship].correct += 1
    } else if (event.eventType === 'transfer_probe') {
      transferAccuracy.total += 1
      if (event.correct) transferAccuracy.correct += 1
    }
  }

  const traps = Object.fromEntries(
    TRAP_TAGS.map((tag) => {
      const bucket = trapCounts.get(tag)!
      return [
        tag,
        {
          exposed: bucket.exposed,
          selected: bucket.selected,
          distinctChapters: bucket.chapters.size,
          selectionRate: bucket.exposed > 0 ? bucket.selected / bucket.exposed : null,
          questionIds: [...bucket.questionIds],
          evidenceState: deriveEvidenceState(bucket.exposed, bucket.selected, bucket.chapters.size),
        },
      ]
    }),
  ) as Record<TrapTag, TrapMetricSummary>

  afterPractice.stillMissed = [...unresolved]
  return {
    afterPractice,
    laterRecall,
    firstAttempts,
    repeatAttempts,
    sureAttempts,
    selectAll,
    traps,
    verifyFalseClaimAccuracy,
    justification,
    labPrecisionByRelationship: labPrecision,
    transferAccuracy,
  }
}
