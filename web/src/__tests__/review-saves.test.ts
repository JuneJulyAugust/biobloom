import { afterEach, expect, it, vi } from 'vitest'

import { postReviewEvent, postReviewSession } from '@/lib/review/review-client'
import { reviewSaves } from '@/lib/review/review-saves'
import { decemberDayPlan } from '@/lib/review/scheduler'

vi.mock('@/lib/review/review-client', () => ({ postReviewEvent: vi.fn(), postReviewSession: vi.fn() }))

const studentId = 'sleep-test'
const localDate = '2026-12-13'
const event = {
  studentId, localDate, clientEventId: 'first', questionId: 'review/2019-Q21#1', selectedChoiceIds: ['b'],
  eventType: 'practice_choice' as const, stepId: 'first', independent: false, correct: false,
}
const session = {
  studentId, localDate, id: 'day', dayType: 'weekend' as const,
  deck: { localDate, dayPlan: decemberDayPlan(localDate), items: [], recommendedLabIds: [] },
  cursor: 0, labRuns: {}, completedAt: null,
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.clearAllMocks()
  localStorage.removeItem('biobloom.pendingReview.v1.' + studentId)
})

it('recovers a dropped connection in order, preserving the original ID and isolating students', async () => {
  const status = vi.fn()
  const pending = reviewSaves(studentId, status, vi.fn(), vi.fn())
  vi.mocked(postReviewEvent).mockRejectedValueOnce(new Error('Lost reply'))
    .mockResolvedValue({ state: null, duplicate: true })
  vi.mocked(postReviewSession).mockResolvedValue(undefined)
  const first = pending.enqueue(event)
  const next = pending.enqueue(session)
  await Promise.all([first, next])
  expect(status).toHaveBeenLastCalledWith('retry')
  expect(postReviewSession).not.toHaveBeenCalled()
  await reviewSaves('another-student', status, vi.fn(), vi.fn()).flush()
  expect(postReviewEvent).toHaveBeenCalledTimes(1)
  const restored = reviewSaves(studentId, status, vi.fn(), vi.fn())
  await Promise.all([restored.flush(), restored.flush()])
  expect(postReviewEvent).toHaveBeenCalledTimes(2)
  expect(postReviewEvent).toHaveBeenLastCalledWith(event)
  expect(postReviewSession).toHaveBeenCalledExactlyOnceWith(session)
  expect(status).toHaveBeenLastCalledWith('saved')
  await reviewSaves(studentId, status, vi.fn(), vi.fn()).flush()
  expect(postReviewEvent).toHaveBeenCalledTimes(2)
})

it('warns about unavailable storage and still sends answers to the server', async () => {
  const warning = vi.fn()
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Full') })
  const pending = reviewSaves(studentId, vi.fn(), vi.fn(), warning)
  vi.mocked(postReviewEvent).mockResolvedValue({ state: null, duplicate: false })
  await pending.enqueue(event)
  expect(postReviewEvent).toHaveBeenCalledWith(event)
  expect(warning).toHaveBeenCalledOnce()
})
