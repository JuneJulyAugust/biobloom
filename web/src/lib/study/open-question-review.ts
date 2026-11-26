import type { ChapterDetail, QuestionAttempt, StudyQuestion } from './types'

import { studyPartForChapter } from './study-parts'

export const allFocusAreas = 'Four focus areas'
export const allChapters = 'All chapters'

const reviewPriority = { incorrect: 0, corrected: 1, unsubmitted: 2 } as const

type ReviewItem = {
  chapter: ChapterDetail
  question: StudyQuestion
  status: keyof typeof reviewPriority
  attemptNumber: number
  incorrectAttempt?: QuestionAttempt
  recurringConceptId?: string
  yearCount: number
}

export function openQuestionsForReview(
  chapters: ChapterDetail[],
  attempts: Record<string, QuestionAttempt>,
  newIncorrectAttempts: Record<string, QuestionAttempt>,
  area: string,
): ReviewItem[] {
  const yearsByConcept = new Map<string, Set<number>>()
  for (const chapter of chapters) {
    for (const question of chapter.officialQuestions) {
      const year = Number(question.id.split('-')[0])
      for (const concept of question.conceptIds) {
        const years = yearsByConcept.get(concept) ?? new Set<number>()
        years.add(year)
        yearsByConcept.set(concept, years)
      }
    }
  }

  const items: ReviewItem[] = []
  for (const chapter of chapters) {
    const part = studyPartForChapter(chapter.number)
    if (area !== allChapters && !(area === allFocusAreas ? part?.focus : area === part?.name)) continue
    // Hold unsubmitted plant questions while Cindy finishes this part.
    const includeUnsubmitted = part?.focus && part.id !== 'plant-physiology'

    for (const question of chapter.officialQuestions) {
      const attempt = attempts[question.id]
      if (!attempt && !includeUnsubmitted) continue
      const incorrectAttempt = attempt?.isCorrect
        ? newIncorrectAttempts[question.id] ?? question.lastIncorrectAttempt
        : attempt
      if (attempt && !incorrectAttempt) continue
      const status = !attempt ? 'unsubmitted' : attempt.isCorrect ? 'corrected' : 'incorrect'

      let recurringConceptId: string | undefined
      let yearCount = 0
      for (const concept of question.conceptIds) {
        const years = yearsByConcept.get(concept)!.size
        if (years > yearCount) {
          recurringConceptId = concept
          yearCount = years
        }
      }
      items.push({
        chapter,
        question,
        status,
        attemptNumber: attempt?.attemptNumber ?? 0,
        incorrectAttempt,
        recurringConceptId,
        yearCount,
      })
    }
  }
  return items.sort((a, b) =>
    reviewPriority[a.status] - reviewPriority[b.status] ||
    b.yearCount - a.yearCount ||
    b.attemptNumber - a.attemptNumber ||
    a.question.id.localeCompare(b.question.id),
  )
}
