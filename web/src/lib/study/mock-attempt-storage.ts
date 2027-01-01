import { validMockPauses, type MockAttempt, type MockAttempts } from './open-mock'

const changeEvent = 'biobloom-open-mock-change'
const emptySnapshot = '{}'

export function storageKey(studentId: string) {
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

// Keep the first editions intact in browser storage. Their positions or answer
// options changed, so grading those answers against the class editions is unsafe.
export function attemptKey(id: string) {
  return id.startsWith('original-') || id === '2019' ? id + '.v2' : id
}

export function parseMockAttempts(snapshot: string): MockAttempts {
  try {
    const value: unknown = JSON.parse(snapshot)
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return Object.fromEntries(Object.entries(value).flatMap(([key, attempt]) => {
        const id = key.replace(/\.v2$/, '')
        return key === attemptKey(id) && isMockAttempt(attempt) && validMockPauses(attempt, key) ? [[id, attempt]] : []
      }))
    }
  } catch {
    return {}
  }
  return {}
}

export function isMockAttempt(value: unknown): value is MockAttempt {
  if (!value || typeof value !== 'object') return false
  const attempt = value as Partial<MockAttempt>
  return typeof attempt.startedAt === 'number' &&
    (attempt.edition === undefined || attempt.edition === 'class' || attempt.edition === 'original-2027') &&
    Number.isFinite(attempt.startedAt) &&
    (attempt.pauseEvents === undefined || (Array.isArray(attempt.pauseEvents) && attempt.pauseEvents.every(Number.isSafeInteger))) &&
    (attempt.submittedAt === undefined || Number.isFinite(attempt.submittedAt)) &&
    typeof attempt.currentQuestionId === 'string' &&
    (attempt.review === undefined || (attempt.review && typeof attempt.review === 'object' && !Array.isArray(attempt.review) &&
      Object.entries(attempt.review).every(([id, record]) => record && Array.isArray(record.transfer) &&
        (record.selfReviewed === undefined || (id.startsWith('semi-') && record.selfReviewed === true)) &&
        (record.reflection === undefined || record.reflection === 'got-it' || record.reflection === 'ask') &&
        record.transfer.every(index => index === 0 || index === 1) &&
        Array.isArray(record.retries) && record.retries.every(answer =>
          typeof answer === 'string' && (id.startsWith('semi-') ? /^a?b?c?d?e?$/ : /^[a-e]$/).test(answer))))) &&
    Array.isArray(attempt.flagged) && attempt.flagged.every(id => typeof id === 'string') &&
    Boolean(attempt.answers && typeof attempt.answers === 'object' && !Array.isArray(attempt.answers)) &&
    Object.values(attempt.answers ?? {}).every(answer =>
      Array.isArray(answer) && answer.every(id => typeof id === 'string') && new Set(answer).size === answer.length)
}

export function canUndoMockStart(attempt: MockAttempt) {
  return attempt.submittedAt === undefined && !attempt.pauseEvents?.length && !attempt.flagged.length &&
    !Object.keys(attempt.answers).length && !attempt.review
}

// Keep the answer and its pending write in one localStorage operation, including on reload.
type SyncState = { revision: number; pending?: { id: string; editedAt: number }; sending?: string }
type LocalRecords = Record<string, unknown> & { _sync?: Record<string, SyncState> }

export function readMockRecords(studentId: string): LocalRecords {
  const stored = JSON.parse(window.localStorage.getItem(storageKey(studentId)) ?? emptySnapshot)
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) throw new Error('Invalid saved mock exams')
  return stored
}

export function writeMockRecords(studentId: string, records: LocalRecords) {
  window.localStorage.setItem(storageKey(studentId), JSON.stringify(records))
  window.dispatchEvent(new Event(changeEvent))
}

export function updateMockAttempt(
  studentId: string,
  paperId: string | number,
  update: (current: MockAttempt | undefined, changedAt: number) => MockAttempt | undefined | null,
  sync = false,
) {
  // Preserve every other paper’s original record, even if the reader couldn't load it.
  const stored = readMockRecords(studentId)
  const recordKey = attemptKey(String(paperId))
  const current = stored[recordKey]
  if (current !== undefined && (!isMockAttempt(current) || !validMockPauses(current, recordKey))) throw new Error('Invalid saved mock exam')
  const changedAt = Date.now()
  const next = update(current, changedAt)
  // Only an explicit undo can remove a record. Recheck the latest saved work before writing.
  if (next === null && (!current || !canUndoMockStart(current))) return changedAt
  if (next !== undefined && next !== current) {
    if (next && !validMockPauses(next, recordKey, changedAt)) throw new Error('Invalid mock pause history')
    if (sync) {
      const state = stored._sync ??= {}
      // A review started offline must not make the last timed answer look late.
      const editedAt = next?.review ? state[recordKey]?.pending?.editedAt ?? changedAt : changedAt
      state[recordKey] = { ...(state[recordKey] ?? { revision: 0 }), pending: { id: crypto.randomUUID(), editedAt } }
    }
    writeMockRecords(studentId, { ...stored, [recordKey]: next ?? undefined })
  }
  return changedAt
}
