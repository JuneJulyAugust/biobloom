import pg from 'pg'

import type { JustificationKind, RelationshipKind } from './content-schema'
import type { LabRunState } from './lab-engine'
import { nextReviewState, type DailyDeck, type ReviewDayType, type ReviewState, type ReviewStateStatus } from './scheduler'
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
  sessionId?: string
  questionId?: string
  labId?: string
  stepId?: string
  claimId?: string
  eventType: 'card_attempt' | 'verify_claim' | 'justification_probe' | 'lab_step' | 'transfer_probe' | 'skip' | 'reveal'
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

export type StudentReviewSnapshot = {
  states: Record<string, ReviewState>
  session: PersistedReviewSession | null
  events: ReviewMetricEvent[]
  dailyAnswers: Record<string, { correct: boolean; selectedChoiceIds: string[] }>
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
  question_id: string | null
  selected_choice_ids: string[]
  correct: boolean
  independent: boolean
  relationship_kind: string | null
  justification_kind: string | null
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

export async function loadStudentReviewSnapshot(
  databaseUrl: string,
  studentId: string,
  localDate: string,
): Promise<StudentReviewSnapshot> {
  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
    // One pg client runs one query at a time, so these reads are sequential.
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
          correct,
          independent,
          relationship_kind,
          justification_kind
        from review_events
        where student_id = $1
        order by created_at asc, id asc
        limit 2000
      `,
      [studentId],
    )
    const dailyAnswersResult = await client.query<Pick<EventRow, 'question_id' | 'selected_choice_ids' | 'correct'>>(
      `
        select distinct on (question_id) question_id, selected_choice_ids, correct
        from review_events
        where student_id = $1 and local_date = $2 and question_id is not null
          and event_type in ('card_attempt', 'transfer_probe')
        order by question_id, created_at desc, id desc
      `,
      [studentId, localDate],
    )
    const attemptsResult = await client.query<AttemptRow>(
      `
        select question_id, selected_choice_ids, is_correct, attempt_number, submitted_at
        from question_attempts
        where student_id = $1
        order by question_id asc, attempt_number asc
      `,
      [studentId],
    )
    const labRunsResult = await client.query<{ local_date: string; lab_runs: Record<string, LabRunState> }>(
      `
        select local_date, lab_runs
        from review_sessions
        where student_id = $1
        order by local_date asc
      `,
      [studentId],
    )

    const states: Record<string, ReviewState> = {}
    for (const row of statesResult.rows) {
      states[row.question_id] = stateFromRow(row)
    }

    const sessionRow = sessionResult.rows[0]
    const session: PersistedReviewSession | null = sessionRow
      ? {
          id: sessionRow.id,
          studentId: sessionRow.student_id,
          localDate: sessionRow.local_date,
          dayType: sessionRow.day_type as ReviewDayType,
          deck: sessionRow.deck,
          cursor: sessionRow.cursor,
          labRuns: sessionRow.lab_runs ?? {},
          completedAt: sessionRow.completed_at ? toIso(sessionRow.completed_at) : null,
        }
      : null

    const events: ReviewMetricEvent[] = eventsResult.rows
      .filter((row) =>
        row.event_type === 'card_attempt' ||
        row.event_type === 'verify_claim' ||
        row.event_type === 'justification_probe' ||
        row.event_type === 'lab_step' ||
        row.event_type === 'transfer_probe',
      )
      .map((row) => ({
        eventType: row.event_type as ReviewMetricEvent['eventType'],
        questionId: row.question_id ?? '',
        selectedChoiceIds: row.selected_choice_ids ?? [],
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
    for (const row of labRunsResult.rows) {
      for (const run of Object.values(row.lab_runs ?? {})) {
        if (run.completed && !labCompletionDates[run.labId]) labCompletionDates[run.labId] = row.local_date
      }
    }

    const dailyAnswers = Object.fromEntries(dailyAnswersResult.rows.map((row) => [
      row.question_id!, { correct: row.correct, selectedChoiceIds: row.selected_choice_ids ?? [] },
    ]))
    return { states, session, events, dailyAnswers, attemptHistory, labCompletionDates }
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
    const inserted = await client.query<{ id: number }>(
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
          local_date
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        on conflict (student_id, client_event_id) do nothing
        returning id::int
      `,
      [
        input.studentId,
        input.clientEventId,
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
      ],
    )

    if (!inserted.rowCount) {
      await client.query('commit')
      return { duplicate: true, state: null }
    }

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
        updatedState = {
          ...current,
          justified: current.justified || input.justificationKind === 'proves',
          lastEventAt: new Date().toISOString(),
        }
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
          input.localDate,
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
    await client.query(
      `
        insert into review_sessions (
          id, student_id, local_date, day_type, deck, cursor, lab_runs, completed_at, updated_at
        )
        values ($1, $2, $3, $4, $5::jsonb, $6, $7::jsonb, $8, now())
        on conflict (student_id, local_date) do update set
          deck = excluded.deck,
          cursor = excluded.cursor,
          lab_runs = excluded.lab_runs,
          completed_at = excluded.completed_at,
          updated_at = now()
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

    return input
  } finally {
    await client.end()
  }
}
