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
  | 'immediate_improvement'
  | 'delayed_verified'
  | 'reopened'

export type ReviewMetricEvent = {
  eventType: 'card_attempt' | 'verify_claim' | 'justification_probe' | 'lab_step' | 'transfer_probe'
  questionId: string
  selectedChoiceIds?: string[]
  correct: boolean
  independent: boolean
  relationship?: RelationshipKind
  justificationKind?: JustificationKind
  isDelayed?: boolean
}

export type TrapMetricSummary = {
  exposed: number
  selected: number
  distinctChapters: number
  selectionRate: number | null
  evidenceState: PatternEvidenceState
}

export type ReviewMetricsReport = {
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
  recentCorrectAfterExposure: boolean,
  delayedVerified: boolean,
): PatternEvidenceState {
  if (exposed === 0) return 'unassessed'
  if (selected === 0 && delayedVerified) return 'delayed_verified'
  if (selected === 0) return 'immediate_improvement'
  if (selected >= 2 && distinctChapters >= 2) {
    return recentCorrectAfterExposure ? 'immediate_improvement' : 'observed'
  }
  return 'suspected'
}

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
      recentCorrectAfterExposure: boolean
      delayedVerified: boolean
    }
  >()
  for (const tag of TRAP_TAGS) {
    trapCounts.set(tag, {
      exposed: 0,
      selected: 0,
      chapters: new Set(),
      recentCorrectAfterExposure: false,
      delayedVerified: false,
    })
  }

  const labPrecision = Object.fromEntries(
    RELATIONSHIP_KINDS.map((kind) => [kind, { correct: 0, total: 0 }]),
  ) as Record<RelationshipKind, { correct: number; total: number }>

  const verifyFalseClaimAccuracy = { correct: 0, total: 0 }
  const justification = { proves: 0, relatedNotProving: 0, total: 0 }
  const transferAccuracy = { correct: 0, total: 0 }

  for (const event of events) {
    const card = cardsById[event.questionId]
    const isFlagged = card && (card.status === 'flagged' || card.keyAudit?.disposition === 'flagged')
    if (isFlagged) continue

    if (event.eventType === 'card_attempt' && card) {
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
        if (selectedTraps.has(trap)) {
          bucket.selected += 1
          bucket.chapters.add(card.chapterNumber)
          bucket.recentCorrectAfterExposure = false
        } else if (event.correct && event.independent) {
          bucket.recentCorrectAfterExposure = true
          if (event.isDelayed) bucket.delayedVerified = true
        }
      }
    } else if (event.eventType === 'verify_claim') {
      verifyFalseClaimAccuracy.total += 1
      if (event.correct) verifyFalseClaimAccuracy.correct += 1
    } else if (event.eventType === 'justification_probe') {
      justification.total += 1
      if (event.justificationKind === 'proves') justification.proves += 1
      if (event.justificationKind === 'related_not_proving') justification.relatedNotProving += 1
    } else if (event.eventType === 'lab_step' && event.relationship) {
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
          evidenceState: deriveEvidenceState(
            bucket.exposed,
            bucket.selected,
            bucket.chapters.size,
            bucket.recentCorrectAfterExposure,
            bucket.delayedVerified,
          ),
        },
      ]
    }),
  ) as Record<TrapTag, TrapMetricSummary>

  return {
    traps,
    verifyFalseClaimAccuracy,
    justification,
    labPrecisionByRelationship: labPrecision,
    transferAccuracy,
  }
}
