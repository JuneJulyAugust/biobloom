import type { RecordReviewEventInput, SaveReviewSessionInput } from './postgres-review'
import { postReviewEvent, postReviewSession } from './review-client'
import type { ReviewState } from './scheduler'

type Write = RecordReviewEventInput | SaveReviewSessionInput
type Pending = { id: string; input: Write }
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'retry'

// Write before starting the request. Keep the original event ID for retries where the
// database may have committed but the browser went to sleep before receiving the reply.
export function reviewSaves(studentId: string, status: (value: SaveStatus) => void,
  confirmed: (state: ReviewState) => void, storageError: () => void) {
  const key = 'biobloom.pendingReview.v1.' + encodeURIComponent(studentId)
  let active: Promise<boolean> | undefined
  let memory: Pending[] = []
  let local = true

  function read(): Pending[] {
    if (local) {
      try {
        const pending = JSON.parse(window.localStorage.getItem(key) ?? '[]') as Pending[]
        if (!Array.isArray(pending) || !pending.every(entry => entry.input.studentId === studentId && typeof entry.id === 'string')) {
          throw new Error('Invalid review queue')
        }
        memory = pending
      } catch {
        local = false
        storageError()
      }
    }
    return memory
  }

  function write(entries: Pending[]) {
    memory = entries
    if (!local) return
    try {
      if (entries.length) window.localStorage.setItem(key, JSON.stringify(entries))
      else window.localStorage.removeItem(key)
    } catch {
      local = false
      storageError()
    }
  }

  async function send() {
    try {
      let entry = read()[0]
      while (entry) {
        const { input, id } = entry
        if ('clientEventId' in input) {
          const { state } = await postReviewEvent(input)
          if (state) confirmed(state)
        } else {
          await postReviewSession(input)
        }
        const remaining = read().filter(item => item.id !== id)
        write(remaining)
        entry = remaining[0]
      }
      status('saved')
      return true
    } catch {
      status('retry')
      return false
    } finally {
      active = undefined
    }
  }

  function flush() {
    if (active) return active
    if (!read().length) return Promise.resolve(true)
    status('saving')
    active = send()
    return active
  }

  function enqueue(input: Write) {
    const entry = { id: 'clientEventId' in input ? input.clientEventId : crypto.randomUUID(), input }
    write([...read(), entry])
    return flush()
  }

  return { enqueue, flush }
}
