import type { GuidedLab, ReviewCard, TransferProbe } from './content-schema'
import type { HistoricalAttempt } from './postgres-review'
import {
  REVIEW_START_DATE,
  SPRINGLIGHT_CLASS_START_DATE,
  addCalendarDays,
  type QuestionScheduleCandidate,
  type ScheduledTransferProbe,
} from './scheduler'

export const TRANSFER_PROBE_DELAY_DAYS = 3

export type CandidateQuestion = {
  id: string
  prompt: string
  conceptIds: string[]
}

export function questionReviewStatus(
  history: HistoricalAttempt[] | undefined,
): QuestionScheduleCandidate['status'] | 'solved' {
  if (!history?.length) return 'unsubmitted'
  if (!history.at(-1)!.isCorrect) return 'incorrect'
  return history.some((attempt) => !attempt.isCorrect) ? 'corrected' : 'solved'
}

export function scheduleCandidates(
  cards: ReviewCard[],
  questionsById: Map<string, CandidateQuestion>,
  attemptHistory: Record<string, HistoricalAttempt[]>,
): QuestionScheduleCandidate[] {
  return cards.flatMap((card) => {
    const question = questionsById.get(card.questionId)
    if (!question) return []
    const history = attemptHistory[card.questionId] ?? []
    const status = questionReviewStatus(history)
    if (status === 'solved') return []
    const misses = history.filter((attempt) => !attempt.isCorrect).length
    const lastAttempt = history.at(-1)
    return [{
      questionId: card.questionId,
      chapterNumber: card.chapterNumber,
      conceptIds: question.conceptIds,
      status,
      cardStatus: card.status,
      attemptCount: misses,
      stemWordCount: question.prompt.trim().split(/\s+/).length,
      labIds: card.labIds,
      ...(card.passageGroupId ? { passageGroupId: card.passageGroupId } : {}),
      ...(lastAttempt ? { lastAttemptDate: lastAttempt.submittedAt.slice(0, 10) } : {}),
    }]
  })
}

/** Held-out probes become due a fixed delay after their lab is completed and stay due until answered once. */
export function scheduledTransferProbes(
  labs: GuidedLab[],
  probes: TransferProbe[],
  labCompletionDates: Record<string, string>,
  answeredProbeIds: Set<string>,
): ScheduledTransferProbe[] {
  const probesById = new Map(probes.map((probe) => [probe.id, probe]))
  return labs.flatMap((lab) => {
    const completedOn = labCompletionDates[lab.id]
    if (!completedOn) return []
    return lab.heldOutTransferProbeIds.flatMap((probeId) => {
      const probe = probesById.get(probeId)
      if (!probe || answeredProbeIds.has(probeId)) return []
      return [{
        id: probe.id,
        conceptIds: probe.conceptIds,
        linkedLabId: lab.id,
        dueOn: addCalendarDays(completedOn, TRANSFER_PROBE_DELAY_DAYS),
      }]
    })
  })
}

export function defaultDecemberDate(today: string): string {
  if (today < REVIEW_START_DATE) return REVIEW_START_DATE
  return today > SPRINGLIGHT_CLASS_START_DATE ? SPRINGLIGHT_CLASS_START_DATE : today
}

export function reviewDateInEasternTime(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now)
  return ['year', 'month', 'day'].map((type) => parts.find((part) => part.type === type)?.value).join('-')
}

export function reviewDateLabel(localDate: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC', month: 'short', day: 'numeric',
  }).format(new Date(`${localDate}T00:00:00Z`))
}
