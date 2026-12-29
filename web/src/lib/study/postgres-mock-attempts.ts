import { isDeepStrictEqual } from 'node:util'
import pg from 'pg'

import { canUndoMockStart } from './mock-attempt-storage'
import { decemberRetestMinutes, isMockFinished, pausedAt, semifinalMinutes, type MockAttempt } from './open-mock'

export type SavedMock = {
  paperKey: string
  attempt: MockAttempt | null
  revision: number
  saveId: string
}

export type MockWrite = SavedMock & { editedAt: number }

const fields = 'paper_key as "paperKey", attempt, revision, save_id as "saveId"'

export async function loadMockAttempts(databaseUrl: string, studentId: string) {
  const client = new pg.Client({ connectionString: databaseUrl })
  await client.connect()
  try {
    return (await client.query<SavedMock>(
      'select ' + fields + ' from mock_attempts where student_id = $1', [studentId],
    )).rows
  } finally {
    await client.end()
  }
}

function canSave(current: SavedMock, write: MockWrite) {
  const previous = current.attempt
  const next = write.attempt
  if (write.revision !== current.revision) {
    // An original browser can arrive after someone opened (or undid) a blank test elsewhere.
    return write.revision === 0 && next && Object.keys(next.answers).length > 0 &&
      (!previous || canUndoMockStart(previous))
  }
  if (!previous) return next !== null
  if (!next) return canUndoMockStart(previous)
  if (previous.startedAt !== next.startedAt || previous.edition !== next.edition) return false
  // Legacy imports can carry practice history. Once synced it is read-only.
  for (const [id, record] of Object.entries(next.review ?? {})) {
    const prior = previous.review?.[id]
    if (!isDeepStrictEqual(record.retries, prior?.retries ?? [])) return false
    if (prior?.transfer.length ? !isDeepStrictEqual(record.transfer, prior.transfer) : record.transfer.length > 1) return false
  }
  const minutes = write.paperKey === 'dec-retest' ? decemberRetestMinutes
    : write.paperKey.startsWith('semi-') ? semifinalMinutes(Number(write.paperKey.slice(5))) : undefined
  // A single offline save can contain a whole break. Only append to the clock history.
  if (previous.pauseEvents?.some((t, i) => next.pauseEvents?.[i] !== t)) return false
  if (pausedAt(previous) !== undefined && pausedAt(previous) === pausedAt(next) &&
      previous.pauseEvents?.length === next.pauseEvents?.length) return isDeepStrictEqual(previous, next)
  // An offline answer can arrive after timeout. Use the edit time recorded with the answer.
  if (!isMockFinished({ ...previous, pauseEvents: next.pauseEvents }, write.editedAt, minutes) && !previous.review) return true
  return isDeepStrictEqual({ ...previous, review: next.review }, next) &&
    Object.entries(previous.review ?? {}).every(([id, record]) => {
      const updated = next.review?.[id]
      return updated && (!record.selfReviewed || updated.selfReviewed)
    })
}

export async function saveMockAttempt(databaseUrl: string, studentId: string, write: MockWrite) {
  const client = new pg.Client({ connectionString: databaseUrl })
  await client.connect()
  try {
    await client.query('begin')
    const params = [studentId, write.paperKey, write.saveId, write.attempt]
    if (!write.revision) {
      const result = await client.query(
        'insert into mock_attempts (student_id, paper_key, save_id, attempt, revision) values ($1, $2, $3, $4, 1) on conflict do nothing',
        params,
      )
      if (result.rowCount) {
        await client.query('commit')
        return { revision: 1 }
      }
    }
    const [current] = (await client.query<SavedMock>(
      'select ' + fields + ' from mock_attempts where student_id = $1 and paper_key = $2 for update',
      [studentId, write.paperKey],
    )).rows
    if (!current || !canSave(current, write)) {
      await client.query('rollback')
      return { conflict: current ?? null }
    }
    await client.query(
      'update mock_attempts set revision = revision + 1, save_id = $3, attempt = $4, updated_at = now() where student_id = $1 and paper_key = $2',
      params,
    )
    await client.query('commit')
    return { revision: current.revision + 1 }
  } finally {
    await client.end()
  }
}
