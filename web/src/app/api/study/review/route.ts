import {
  loadStudentReviewSnapshot,
  recordReviewEvent,
  saveReviewSession,
  type RecordReviewEventInput,
  type SaveReviewSessionInput,
} from '@/lib/review/postgres-review'
import { REVIEW_START_DATE } from '@/lib/review/scheduler'

function postgresUrl(): string | null {
  if (process.env.BIOBLOOM_DATA_SOURCE !== 'postgres' || !process.env.DATABASE_URL) {
    return null
  }
  return process.env.DATABASE_URL
}

export async function GET(request: Request) {
  const databaseUrl = postgresUrl()
  if (!databaseUrl) {
    return Response.json({ error: 'PostgreSQL data source is not configured.' }, { status: 503 })
  }

  const url = new URL(request.url)
  const studentId = url.searchParams.get('studentId')?.trim()
  const localDate = url.searchParams.get('date')?.trim() ?? REVIEW_START_DATE

  if (!studentId) {
    return Response.json({ error: 'studentId query parameter is required.' }, { status: 400 })
  }

  const snapshot = await loadStudentReviewSnapshot(databaseUrl, studentId, localDate)
  return Response.json(snapshot)
}

export async function POST(request: Request) {
  const databaseUrl = postgresUrl()
  if (!databaseUrl) {
    return Response.json({ error: 'PostgreSQL data source is not configured.' }, { status: 503 })
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'Invalid review payload.' }, { status: 400 })
  }

  const payload = body as Record<string, unknown>

  if (payload.action === 'record_event') {
    if (!isRecordEventPayload(payload)) {
      return Response.json({ error: 'Invalid review event payload.' }, { status: 400 })
    }
    const result = await recordReviewEvent(databaseUrl, payload)
    return Response.json(result)
  }

  if (payload.action === 'save_session') {
    if (!isSaveSessionPayload(payload)) {
      return Response.json({ error: 'Invalid review session payload.' }, { status: 400 })
    }
    const session = await saveReviewSession(databaseUrl, payload)
    return Response.json(session)
  }

  return Response.json({ error: 'Unsupported review action.' }, { status: 400 })
}

const VALID_EVENTS = new Set([
  'card_attempt',
  'verify_claim',
  'justification_probe',
  'lab_step',
  'transfer_probe',
  'skip',
  'reveal',
])

function isRecordEventPayload(value: Record<string, unknown>): value is RecordReviewEventInput & { action: 'record_event' } {
  return (
    typeof value.studentId === 'string' &&
    value.studentId.trim().length > 0 &&
    typeof value.clientEventId === 'string' &&
    value.clientEventId.trim().length > 0 &&
    typeof value.eventType === 'string' &&
    VALID_EVENTS.has(value.eventType) &&
    typeof value.correct === 'boolean' &&
    typeof value.independent === 'boolean' &&
    typeof value.localDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.localDate)
  )
}

function isSaveSessionPayload(value: Record<string, unknown>): value is SaveReviewSessionInput & { action: 'save_session' } {
  return (
    typeof value.id === 'string' &&
    typeof value.studentId === 'string' &&
    value.studentId.trim().length > 0 &&
    typeof value.localDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.localDate) &&
    (value.dayType === 'weekday' || value.dayType === 'weekend') &&
    typeof value.cursor === 'number' &&
    typeof value.deck === 'object' &&
    value.deck !== null
  )
}
