import type { ChapterDetail, QuestionAttempt, StudyQuestion } from './types'

import { studyPartForChapter, studyParts } from './study-parts'

type StudyPartId = typeof studyParts[number]['id']
const decemberOrder = ['animal-physiology', 'genetics', 'cell-biology', 'plant-physiology'] as const satisfies readonly StudyPartId[]

export const decemberReviewAreas = decemberOrder.flatMap((id) => studyParts.filter((part) => part.id === id))
export const otherReviewAreas = [...studyParts.filter((part) => !part.focus), { id: 'other', name: 'Other chapters' } as const]
export type ReviewArea = StudyPartId | 'other'

const reviewPriority = { incorrect: 0, corrected: 1, unsubmitted: 2, solved: 3 } as const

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
  area: ReviewArea,
  includePlantUnsubmitted = false,
  includeOnly?: ReadonlySet<string>,
): ReviewItem[] {
  const areaChapters = chapters.filter((chapter) => (studyPartForChapter(chapter.number)?.id ?? 'other') === area)
  const yearsByConcept = new Map<string, Set<number>>()
  for (const chapter of areaChapters) {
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
  const includeUnsubmitted = area === 'plant-physiology'
    ? includePlantUnsubmitted
    : decemberOrder.some((id) => id === area)
  for (const chapter of areaChapters) {

    for (const question of chapter.officialQuestions) {
      const attempt = attempts[question.id]
      if (includeOnly ? !includeOnly.has(question.id) : !attempt && !includeUnsubmitted) continue
      const incorrectAttempt = attempt?.isCorrect
        ? newIncorrectAttempts[question.id] ?? question.lastIncorrectAttempt
        : attempt
      if (!includeOnly && attempt && !incorrectAttempt) continue
      const status = !attempt ? 'unsubmitted' : !attempt.isCorrect ? 'incorrect' : incorrectAttempt ? 'corrected' : 'solved'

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
    b.yearCount - a.yearCount ||
    (a.recurringConceptId ?? '').localeCompare(b.recurringConceptId ?? '') ||
    reviewPriority[a.status] - reviewPriority[b.status] ||
    b.attemptNumber - a.attemptNumber ||
    a.question.id.localeCompare(b.question.id),
  )
}
