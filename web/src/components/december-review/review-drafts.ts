import { createContext, useContext, useState } from 'react'

import type { RecordReviewEventInput } from '@/lib/review/postgres-review'

type PracticeChoice = Pick<RecordReviewEventInput, 'questionId' | 'stepId' | 'labId' | 'claimId' | 'contentVersion'> & {
  eventType: 'practice_choice' | 'lab_prediction'
  correct: boolean
  selectedChoiceIds: string[]
  independent: false
}

export const ReviewDrafts = createContext<{
  studentId: string
  date: string
  record: (answer: PracticeChoice) => void
  onError: () => void
} | null>(null)

// A lab can span multiple days. Each daily review of a question starts a separate round.
export const ChallengeDraft = createContext<string | null>(null)

export function useReviewDraft<T>(name: string | null, initial: T) {
  const scope = useContext(ReviewDrafts)
  const key = scope && name ? 'biobloom.draft.v1.' + encodeURIComponent(scope.studentId) + '.' +
    (name.startsWith('lab/') ? '' : scope.date + '.') + name : null
  const [value, setValue] = useState<T>(() => {
    if (!key) return initial
    try {
      const raw = localStorage.getItem(key)
      if (raw !== null) return JSON.parse(raw) as T
    } catch { return initial }
    return initial
  })
  function save(next: T) {
    setValue(next)
    if (!key) return
    try {
      if (next === null || next === undefined) localStorage.removeItem(key)
      else localStorage.setItem(key, JSON.stringify(next))
    } catch { scope?.onError() }
  }
  return [value, save] as const
}

export function useChallengeDraft<T>(field: string, initial: T) {
  const key = useContext(ChallengeDraft)
  return useReviewDraft(key && key + '/' + field, initial)
}
