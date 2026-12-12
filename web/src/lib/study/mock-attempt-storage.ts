import type { MockAttempt, MockAttempts } from './open-mock'

const changeEvent = 'biobloom-open-mock-change'
const emptySnapshot = '{}'

function storageKey(studentId: string) {
  return `biobloom.openMocks.v1.${studentId}`
}

export function subscribeToMockAttempts(onChange: () => void) {
  window.addEventListener('storage', onChange)
  window.addEventListener(changeEvent, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(changeEvent, onChange)
  }
}

export function mockAttemptsSnapshot(studentId: string) {
  try {
    return window.localStorage.getItem(storageKey(studentId)) ?? emptySnapshot
  } catch {
    return emptySnapshot
  }
}

export function emptyMockAttemptsSnapshot() {
  return emptySnapshot
}

export function parseMockAttempts(snapshot: string): MockAttempts {
  try {
    const value: unknown = JSON.parse(snapshot)
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return Object.fromEntries(Object.entries(value).filter(([, attempt]) => isMockAttempt(attempt)))
    }
  } catch {
    return {}
  }
  return {}
}

function isMockAttempt(value: unknown): value is MockAttempt {
  if (!value || typeof value !== 'object') return false
  const attempt = value as Partial<MockAttempt>
  return typeof attempt.startedAt === 'number' &&
    Number.isFinite(attempt.startedAt) &&
    (attempt.submittedAt === undefined || Number.isFinite(attempt.submittedAt)) &&
    typeof attempt.currentQuestionId === 'string' &&
    (attempt.review === undefined || (attempt.review && typeof attempt.review === 'object' && !Array.isArray(attempt.review) &&
      Object.values(attempt.review).every(record => record && Array.isArray(record.transfer) &&
        record.transfer.every(index => index === 0 || index === 1) &&
        Array.isArray(record.retries) && record.retries.every(id => typeof id === 'string' && /^[a-e]$/.test(id))))) &&
    Array.isArray(attempt.flagged) && attempt.flagged.every(id => typeof id === 'string') &&
    Boolean(attempt.answers && typeof attempt.answers === 'object' && !Array.isArray(attempt.answers)) &&
    Object.values(attempt.answers ?? {}).every(answer =>
      Array.isArray(answer) && answer.every(id => typeof id === 'string') && new Set(answer).size === answer.length)
}

export function updateMockAttempt(
  studentId: string,
  paperId: string | number,
  update: (current: MockAttempt | undefined, changedAt: number) => MockAttempt | undefined,
) {
  const key = storageKey(studentId)
  const raw = window.localStorage.getItem(key) ?? emptySnapshot
  // Preserve every other paper’s original record, even if the reader couldn't load it.
  const stored: unknown = JSON.parse(raw)
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) throw new Error('Invalid saved mock exams')
  const current = (stored as Record<string, unknown>)[paperId]
  if (current !== undefined && !isMockAttempt(current)) throw new Error('Invalid saved mock exam')
  const changedAt = Date.now()
  const next = update(current, changedAt)
  if (next && next !== current) {
    window.localStorage.setItem(key, JSON.stringify({ ...stored, [paperId]: next }))
    window.dispatchEvent(new Event(changeEvent))
  }
  return changedAt
}
