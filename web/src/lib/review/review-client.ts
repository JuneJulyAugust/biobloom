import type { ReviewCorpus } from './content-schema'
import type {
  RecordReviewEventInput,
  SaveReviewSessionInput,
  StudentReviewSnapshot,
} from './postgres-review'
import type { ReviewState } from './scheduler'

// Let the queue retry a request that never received a reply after sleep.
const SAVE_TIMEOUT_MS = 30_000
const REVIEW_ENDPOINT = '/api/study/review'

export async function fetchReviewCorpus(): Promise<ReviewCorpus> {
  const response = await fetch(`${REVIEW_ENDPOINT}/content`)
  if (!response.ok) throw new Error(`Review content request failed with ${response.status}`)
  return response.json() as Promise<ReviewCorpus>
}

/** Returns null when the server has no PostgreSQL data source, so progress cannot be stored. */
export async function fetchReviewSnapshot(studentId: string, localDate: string): Promise<StudentReviewSnapshot | null> {
  const params = new URLSearchParams({ studentId, date: localDate })
  const response = await fetch(`${REVIEW_ENDPOINT}?${params.toString()}`)
  if (response.status === 503) return null
  if (!response.ok) throw new Error(`Review snapshot request failed with ${response.status}`)
  return response.json() as Promise<StudentReviewSnapshot>
}

export async function postReviewEvent(
  input: RecordReviewEventInput,
): Promise<{ duplicate: boolean; state: ReviewState | null }> {
  const response = await fetch(REVIEW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(SAVE_TIMEOUT_MS),
    body: JSON.stringify({ action: 'record_event', ...input }),
  })
  if (!response.ok) throw new Error(`Review event request failed with ${response.status}`)
  return response.json() as Promise<{ duplicate: boolean; state: ReviewState | null }>
}

export async function postReviewSession(input: SaveReviewSessionInput): Promise<void> {
  const response = await fetch(REVIEW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(SAVE_TIMEOUT_MS),
    body: JSON.stringify({ action: 'save_session', ...input }),
  })
  if (!response.ok) throw new Error(`Review session request failed with ${response.status}`)
}
