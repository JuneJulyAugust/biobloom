import {
  attemptKey, canUndoMockStart, isMockAttempt, readMockRecords, storageKey, writeMockRecords,
} from './mock-attempt-storage'
import { mockCatalog } from './mock-schedule'
import type { MockWrite, SavedMock } from './postgres-mock-attempts'

const keys = mockCatalog.map(({ id }) => attemptKey(id))

function pendingKeys(studentId: string) {
  const records = readMockRecords(studentId)
  return keys.filter(key => records._sync?.[key]?.pending || (!records._sync?.[key] && isMockAttempt(records[key])))
}

export function hasPendingMocks(studentId: string) {
  return pendingKeys(studentId).length > 0
}

// Re-read after every network round trip. More answers may have arrived while this save was in flight.
function reconcile(studentId: string, remote: SavedMock, conflict = false) {
  const { paperKey: key, revision, saveId, attempt } = remote
  if (!keys.includes(key)) return false
  const records = readMockRecords(studentId)
  const metadata = records._sync ??= {}
  const state = metadata[key]
  const local = records[key]
  if (state && (state.revision > revision || (!conflict && state.revision === revision))) return false

  if (state?.sending === saveId || state?.pending?.id === saveId) {
    // Also acknowledges a committed request whose response was lost on reload.
    metadata[key] = { revision, pending: state.pending?.id === saveId ? undefined : state.pending }
    writeMockRecords(studentId, records)
    return false
  }

  const unsaved = !state || state.pending
  if (!conflict && !state?.revision && isMockAttempt(local) && Object.keys(local.answers).length &&
      (!attempt || canUndoMockStart(attempt))) return false

  // Retain a recovery copy before accepting a conflicting account save or replacing unreadable data.
  const backup = local !== undefined && (!isMockAttempt(local) || (unsaved && !canUndoMockStart(local)))
  if (backup) window.localStorage.setItem(storageKey(studentId) + '.backup.' + key + '.' + crypto.randomUUID(), JSON.stringify(local))
  records[key] = attempt ?? undefined
  metadata[key] = { revision }
  writeMockRecords(studentId, records)
  return Boolean(backup)
}

async function sync(studentId: string, refresh: boolean) {
  const url = '/api/study/mock-attempts?studentId=' + encodeURIComponent(studentId)
  let conflict = false
  if (refresh || Object.values(readMockRecords(studentId)._sync ?? {}).some(state => state.sending)) {
    const response = await fetch(url, { cache: 'no-store' })
    if (!response.ok) throw new Error('Could not load mock exams')
    const rows: SavedMock[] = await response.json()
    for (const row of rows) if (reconcile(studentId, row)) conflict = true
  }

  for (const paperKey of pendingKeys(studentId)) {
    const records = readMockRecords(studentId)
    const attempt = records[paperKey]
    if (attempt !== undefined && !isMockAttempt(attempt)) throw new Error('Invalid local attempt')
    const metadata = records._sync ??= {}
    let state = metadata[paperKey]
    // Browser-only attempts predate the sync metadata. Upload only current paper editions.
    if (!state && attempt) {
      state = { revision: 0, pending: { id: crypto.randomUUID(), editedAt: attempt.submittedAt ?? attempt.pauseEvents?.at(-1) ?? attempt.startedAt } }
    }
    if (!state?.pending) continue
    const { id: saveId, editedAt } = state.pending
    const write: MockWrite = { paperKey, revision: state.revision, attempt: attempt ?? null, saveId, editedAt }
    metadata[paperKey] = { ...state, sending: saveId }
    writeMockRecords(studentId, records)
    const body = JSON.stringify(write)
    const response = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
      keepalive: new Blob([body]).size < 64 * 1024,
    })
    if (response.status === 409) {
      const result = await response.json()
      if (!result.conflict) throw new Error('Missing account record')
      if (reconcile(studentId, result.conflict, true)) conflict = true
    } else {
      if (!response.ok) throw new Error('Could not save mock exam')
      const { revision } = await response.json()
      if (!Number.isSafeInteger(revision)) throw new Error('Missing save confirmation')
      reconcile(studentId, { ...write, revision })
    }
  }
  return conflict
}

// Serialize pulls and pushes between tabs. The server revision also protects independent browsers.
export function syncMockAttempts(studentId: string, refresh: boolean) {
  const run = () => sync(studentId, refresh)
  return navigator.locks ? navigator.locks.request(storageKey(studentId), run) : run()
}
