import type { GuidedLab, ReviewCard, TransferProbe } from './content-schema'
import type { ChapterDetail } from '../study/types'
import type { ReviewMetricEvent } from './trap-metrics'
import type { HistoricalAttempt } from './postgres-review'
import {
  REVIEW_START_DATE,
  SPRINGLIGHT_CLASS_START_DATE,
  addCalendarDays,
  type ChapterPractice,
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
      cardStatus: card.keyAudit?.disposition === 'flagged' ? 'flagged' : card.status,
      attemptCount: misses,
      stemWordCount: question.prompt.trim().split(/\s+/).length,
      labIds: card.labIds,
      ...(card.passageGroupId ? { passageGroupId: card.passageGroupId } : {}),
      ...(lastAttempt ? { lastAttemptDate: lastAttempt.submittedAt.slice(0, 10) } : {}),
    }]
  })
}

/** Chapter practice has a worked explanation but no audited justification or trap tags. */
export function chapterPracticeCandidates(
  chapters: ChapterDetail[],
  cards: ReviewCard[],
  history: Record<string, HistoricalAttempt[]>,
  events: ReviewMetricEvent[],
): ChapterPractice[] {
  const excluded = new Set(cards.map(card => card.questionId))
  for (const event of events) {
    if (event.eventType === 'chapter_attempt' || event.eventType === 'card_attempt') excluded.add(event.questionId)
  }
  return chapters.flatMap(chapter => chapter.officialQuestions.flatMap(question => {
    const status = questionReviewStatus(history[question.id])
    if (excluded.has(question.id) || status === 'solved' || !question.explanation.answer ||
      !question.correctChoiceIds.length || !question.correctChoiceIds.every(id => question.choices.some(choice => choice.id === id))) return []
    return [{
      questionId: question.id, chapterNumber: chapter.number, status,
      conceptKey: question.conceptIds[0] ?? chapter.id,
    }]
  }))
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
