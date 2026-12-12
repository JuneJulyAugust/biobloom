import pg from 'pg'

import type { JustificationKind, RelationshipKind } from './content-schema'
import type { LabRunState } from './lab-engine'
import { applyJustification, nextReviewState, type DailyDeck, type ReviewDayType, type ReviewState, type ReviewStateStatus } from './scheduler'
import type { ReviewMetricEvent } from './trap-metrics'

const { Client } = pg

export type PersistedReviewSession = {
  id: string
  studentId: string
  localDate: string
  dayType: ReviewDayType
  deck: DailyDeck
  cursor: number
  labRuns: Record<string, LabRunState>
  completedAt: string | null
}

export type RecordReviewEventInput = {
  studentId: string
  clientEventId: string
  answeredAt?: string
  sessionId?: string
  questionId?: string
  labId?: string
  stepId?: string
  claimId?: string
  eventType: ReviewMetricEvent['eventType'] | 'skip' | 'reveal' | 'practice_choice' | 'lab_prediction'
  selectedChoiceIds?: string[]
  correct: boolean
  independent: boolean
  hintUsed?: boolean
  revealed?: boolean
  confidence?: 'sure' | 'unsure'
  justificationKind?: JustificationKind
  relationshipKind?: RelationshipKind
  contentVersion?: number
  localDate: string
  flaggedKey?: boolean
}

export type SaveReviewSessionInput = {
  id: string
  studentId: string
  localDate: string
  dayType: ReviewDayType
  deck: DailyDeck
  cursor: number
  labRuns: Record<string, LabRunState>
  completedAt: string | null
}

export type HistoricalAttempt = {
  selectedChoiceIds: string[]
  isCorrect: boolean
  attemptNumber: number
  submittedAt: string
}

export type ReviewAnswer = { correct: boolean; selectedChoiceIds: string[] }

export type StudentReviewSnapshot = {
  states: Record<string, ReviewState>
  session: PersistedReviewSession | null
  events: ReviewMetricEvent[]
  dailyAnswers: Record<string, ReviewAnswer & { reasonAnswered?: boolean; recheck?: ReviewAnswer }>
  savedSizes?: Record<string, number>
  priorLabRuns?: Record<string, LabRunState>
  attemptHistory: Record<string, HistoricalAttempt[]>
  labCompletionDates: Record<string, string>
}

type AttemptRow = {
  question_id: string
  selected_choice_ids: string[]
  is_correct: boolean
  attempt_number: number
  submitted_at: string | Date
}

type StateRow = {
  question_id: string
  status: string
  due_on: string
  interval_days: number
  independent_success_dates: string[]
  justified: boolean
  last_event_at: string | Date
  last_miss_date: string | null
}

type SessionRow = {
  id: string
  student_id: string
  local_date: string
  day_type: string
  deck: DailyDeck
  cursor: number
  lab_runs: Record<string, LabRunState>
  completed_at: string | Date | null
}

type EventRow = {
  event_type: string
  study_date: string
  question_id: string | null
  selected_choice_ids: string[]
  confidence: 'sure' | 'unsure' | null
  correct: boolean
  independent: boolean
  relationship_kind: string | null
  justification_kind: string | null
  local_date: string
}

function toIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : value
}

function stateFromRow(row: StateRow): ReviewState {
  return {
    questionId: row.question_id,
    status: row.status as ReviewStateStatus,
    dueOn: row.due_on,
    intervalDays: row.interval_days,
    independentSuccessDates: row.independent_success_dates ?? [],
    justified: row.justified,
    lastEventAt: toIso(row.last_event_at),
    lastMissDate: row.last_miss_date ?? undefined,
  }
}

function sessionFromRow(row: SessionRow): PersistedReviewSession {
  return {
    id: row.id,
    studentId: row.student_id,
    localDate: row.local_date,
    dayType: row.day_type as ReviewDayType,
    deck: row.deck,
    cursor: row.cursor,
    labRuns: row.lab_runs ?? {},
    completedAt: row.completed_at ? toIso(row.completed_at) : null,
  }
}

export async function loadStudentReviewSnapshot(
  databaseUrl: string,
  studentId: string,
  localDate: string,
): Promise<StudentReviewSnapshot> {
  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
    // The report, deck and answers must describe the same point in the event history.
    await client.query('begin isolation level repeatable read read only')
    const statesResult = await client.query<StateRow>(
      `
        select
          question_id,
          status,
          due_on,
          interval_days,
          independent_success_dates,
          justified,
          last_event_at,
          last_miss_date
        from review_states
        where student_id = $1
      `,
      [studentId],
    )
    const sessionResult = await client.query<SessionRow>(
      `
        select id, student_id, local_date, day_type, deck, cursor, lab_runs, completed_at
        from review_sessions
        where student_id = $1 and local_date = $2
      `,
      [studentId, localDate],
    )
    const eventsResult = await client.query<EventRow>(
      `
        select
          event_type,
          question_id,
          selected_choice_ids,
          confidence,
          correct,
          independent,
          relationship_kind,
          justification_kind,
          local_date,
          (created_at at time zone 'America/New_York')::date::text as study_date
        from review_events
        where student_id = $1
          and event_type in ('card_attempt', 'post_transfer', 'chapter_attempt', 'browser_attempt', 'browser_recheck', 'transfer_probe', 'justification_probe', 'lab_step', 'verify_claim')
        order by created_at asc, id asc
      `,
      [studentId],
    )
    const attemptsResult = await client.query<AttemptRow>(
      `
        select question_id, selected_choice_ids, is_correct, attempt_number, submitted_at
        from question_attempts
        where student_id = $1 and question_id in (select id from questions where kind = 'official')
        order by question_id asc, attempt_number asc
      `,
      [studentId],
    )
    const labRunsResult = await client.query<{ local_date: string; size: number; lab_runs: Record<string, LabRunState> }>(
      `
        select local_date, jsonb_array_length(deck->'items') as size, lab_runs
        from review_sessions
        where student_id = $1
        order by local_date asc
      `,
      [studentId],
    )

    await client.query('commit')
    const states: Record<string, ReviewState> = {}
    for (const row of statesResult.rows) {
      states[row.question_id] = stateFromRow(row)
    }

    const sessionRow = sessionResult.rows[0]
    const session = sessionRow ? sessionFromRow(sessionRow) : null

    const events: ReviewMetricEvent[] = eventsResult.rows
      .map((row) => ({
        eventType: row.event_type as ReviewMetricEvent['eventType'],
        questionId: row.question_id ?? '',
        localDate: row.local_date,
        studyDate: row.study_date,
        selectedChoiceIds: row.selected_choice_ids ?? [],
        confidence: row.confidence ?? undefined,
        correct: row.correct,
        independent: row.independent,
        relationship: (row.relationship_kind as RelationshipKind | null) ?? undefined,
        justificationKind: (row.justification_kind as JustificationKind | null) ?? undefined,
      }))

    const attemptHistory: Record<string, HistoricalAttempt[]> = {}
    for (const row of attemptsResult.rows) {
      const history = attemptHistory[row.question_id] ?? []
      history.push({
        selectedChoiceIds: row.selected_choice_ids,
        isCorrect: row.is_correct,
        attemptNumber: row.attempt_number,
        submittedAt: toIso(row.submitted_at),
      })
      attemptHistory[row.question_id] = history
    }

    const labCompletionDates: Record<string, string> = {}
    const savedSizes: Record<string, number> = {}
    const priorLabRuns: Record<string, LabRunState> = {}
    for (const row of labRunsResult.rows) {
      savedSizes[row.local_date] = row.size
      for (const [id, run] of Object.entries(row.lab_runs)) {
        if (run.completed) labCompletionDates[id] ??= row.local_date
        if (row.local_date < localDate && !priorLabRuns[id]?.completed) priorLabRuns[id] = run
      }
    }

    const dailyAnswers: StudentReviewSnapshot['dailyAnswers'] = {}
    for (const row of eventsResult.rows) {
      const id = row.question_id
      if (!id || row.local_date !== localDate) continue
      if (['card_attempt', 'chapter_attempt', 'transfer_probe'].includes(row.event_type)) {
        dailyAnswers[id] = { correct: row.correct, selectedChoiceIds: row.selected_choice_ids }
      } else if (row.event_type === 'post_transfer' && dailyAnswers[id] && !row.independent) {
        dailyAnswers[id].recheck ??= { correct: row.correct, selectedChoiceIds: row.selected_choice_ids }
      } else if (row.event_type === 'justification_probe' && dailyAnswers[id]) {
        dailyAnswers[id].reasonAnswered = true
      }
    }
    return { states, session, events, dailyAnswers, attemptHistory, labCompletionDates, savedSizes, priorLabRuns }
  } finally {
    await client.end()
  }
}

export async function recordReviewEvent(
  databaseUrl: string,
  input: RecordReviewEventInput,
): Promise<{ duplicate: boolean; state: ReviewState | null }> {
  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
    await client.query('begin')
    const inserted = await client.query<{ study_date: string }>(
      `
        insert into review_events (
          student_id,
          client_event_id,
          session_id,
          question_id,
          lab_id,
          step_id,
          claim_id,
          event_type,
          selected_choice_ids,
          correct,
          independent,
          hint_used,
          confidence,
          justification_kind,
          relationship_kind,
          content_version,
          local_date,
          created_at
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, least(now(), $18::timestamptz))
        on conflict (student_id, client_event_id) do nothing
        returning (created_at at time zone 'America/New_York')::date::text as study_date
      `,
      [
        input.studentId,
        // One recheck per question per daily deck, even if two devices submit it.
        input.eventType === 'post_transfer' ? `post_transfer/${input.localDate}/${input.questionId}` : input.clientEventId,
        input.sessionId ?? null,
        input.questionId ?? null,
        input.labId ?? null,
        input.stepId ?? null,
        input.claimId ?? null,
        input.eventType,
        input.selectedChoiceIds ?? [],
        input.correct,
        input.independent,
        input.hintUsed ?? false,
        input.confidence ?? null,
        input.justificationKind ?? null,
        input.relationshipKind ?? null,
        input.contentVersion ?? 1,
        input.localDate,
        input.answeredAt ?? null,
      ],
    )

    if (!inserted.rowCount) {
      await client.query('commit')
      return { duplicate: true, state: null }
    }

    // The selected deck date is for navigation. Studying two decks today is still one retrieval day.
    const studyDate = inserted.rows[0]!.study_date
    let updatedState: ReviewState | null = null
    if (
      input.questionId &&
      (input.eventType === 'card_attempt' || input.eventType === 'reveal' || input.eventType === 'justification_probe')
    ) {
      const existing = await client.query<StateRow>(
        `
          select
            question_id, status, due_on, interval_days,
            independent_success_dates, justified, last_event_at, last_miss_date
          from review_states
          where student_id = $1 and question_id = $2
          for update
        `,
        [input.studentId, input.questionId],
      )
      const current = existing.rows[0] ? stateFromRow(existing.rows[0]) : undefined
      if (input.eventType === 'justification_probe' && current) {
        updatedState = applyJustification(current, input.correct && input.independent && input.justificationKind === 'proves', studyDate)
      } else if (input.eventType === 'card_attempt' || input.eventType === 'reveal') {
        updatedState = nextReviewState(
          current,
          {
            questionId: input.questionId,
            correct: input.correct,
            independent: input.independent,
            hintUsed: input.hintUsed ?? false,
            revealed: input.eventType === 'reveal' || Boolean(input.revealed),
            confidence: input.confidence ?? 'sure',
            justified: current?.justified ?? false,
            flaggedKey: Boolean(input.flaggedKey),
          },
          studyDate,
        )
      }

      if (updatedState) {
        await client.query(
          `
            insert into review_states (
              student_id, question_id, status, due_on, interval_days,
              independent_success_dates, justified, last_event_at, last_miss_date
            )
            values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            on conflict (student_id, question_id) do update set
              status = excluded.status,
              due_on = excluded.due_on,
              interval_days = excluded.interval_days,
              independent_success_dates = excluded.independent_success_dates,
              justified = excluded.justified,
              last_event_at = excluded.last_event_at,
              last_miss_date = excluded.last_miss_date
          `,
          [
            input.studentId,
            updatedState.questionId,
            updatedState.status,
            updatedState.dueOn,
            updatedState.intervalDays,
            updatedState.independentSuccessDates,
            updatedState.justified,
            updatedState.lastEventAt,
            updatedState.lastMissDate ?? null,
          ],
        )
      }
    }

    await client.query('commit')
    return { duplicate: false, state: updatedState }
  } catch (error) {
    await Promise.resolve(client.query('rollback')).catch(() => {})
    throw error
  } finally {
    await client.end()
  }
}

export async function saveReviewSession(
  databaseUrl: string,
  input: SaveReviewSessionInput,
): Promise<PersistedReviewSession> {
  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
    const saved = await client.query<SessionRow>(
      `
        insert into review_sessions (
          id, student_id, local_date, day_type, deck, cursor, lab_runs, completed_at, updated_at
        )
        values ($1, $2, $3, $4, $5::jsonb, $6, $7::jsonb, $8, now())
        on conflict (student_id, local_date) do update set
          deck = case when review_sessions.completed_at is null then excluded.deck else review_sessions.deck end,
          cursor = greatest(review_sessions.cursor, excluded.cursor),
          lab_runs = review_sessions.lab_runs || excluded.lab_runs || coalesce((
            select jsonb_object_agg(key, value) from jsonb_each(review_sessions.lab_runs)
            where value->'completed' = 'true' or (
              coalesce((value->>'restart')::int, 0), jsonb_array_length(value->'history')
            ) > (
              coalesce((excluded.lab_runs->key->>'restart')::int, 0), jsonb_array_length(excluded.lab_runs->key->'history')
            )
          ), '{}'::jsonb),
          completed_at = coalesce(review_sessions.completed_at, excluded.completed_at),
          updated_at = now()
        returning id, student_id, local_date, day_type, deck, cursor, lab_runs, completed_at
      `,
      [
        input.id,
        input.studentId,
        input.localDate,
        input.dayType,
        JSON.stringify(input.deck),
        input.cursor,
        JSON.stringify(input.labRuns),
        input.completedAt,
      ],
    )

    return sessionFromRow(saved.rows[0]!)
  } finally {
    await client.end()
  }
}
