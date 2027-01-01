// @vitest-environment node

import { execFile } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { promisify } from 'node:util'
import pg from 'pg'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { GET, POST } from '@/app/api/study/review/route'
import { GET as getMocks, POST as saveMock } from '@/app/api/study/mock-attempts/route'
import type { MockAttempt } from '@/lib/study/open-mock'
import { loadStudentReviewSnapshot, recordReviewEvent } from '@/lib/review/postgres-review'
import { REVIEW_START_DATE } from '@/lib/review/scheduler'

const testDatabaseUrl = process.env.BIOBLOOM_REVIEW_TEST_DATABASE_URL
const run = promisify(execFile)
const earlyDate = '2026-11-30'
const laterDate = '2026-12-01'
const fakeStudent = 'migration-test-student'
const tables = ['review_events', 'review_sessions', 'review_states']
const apiRoles = ['anon', 'authenticated', 'service_role']

describe.skipIf(!testDatabaseUrl)('review migrations and PostgreSQL persistence', () => {
  const schema = 'review_test_' + randomBytes(6).toString('hex')
  let database: pg.Client
  let databaseUrl: string
  const addedRoles: string[] = []

  function migrate() {
    return run(process.execPath, ['scripts/db/apply-migrations.mjs'], {
      env: { ...process.env, DATABASE_URL: databaseUrl },
    })
  }

  beforeAll(async () => {
    const url = new URL(testDatabaseUrl!)
    if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
      throw new Error('The review migration test requires a local PostgreSQL database.')
    }
    url.searchParams.set('options', '-c search_path=' + schema)
    databaseUrl = url.toString()
    database = new pg.Client({ connectionString: databaseUrl })
    await database.connect()
    await database.query('create schema ' + schema)
    for (const role of apiRoles) {
      const roleExists = await database.query('select 1 from pg_roles where rolname = $1', [role])
      if (roleExists.rowCount) continue
      await database.query('create role ' + role)
      addedRoles.push(role)
    }
    await database.query('alter default privileges in schema ' + schema +
      ' grant all on tables to anon, authenticated, service_role')
    await database.query('alter default privileges in schema ' + schema +
      ' grant all on sequences to anon, authenticated, service_role')
    expect((await migrate()).stdout).toContain('Applied 008_mock_attempts.sql')
  })

  afterEach(() => vi.unstubAllEnvs())

  afterAll(async () => {
    if (!database) return
    try {
      await database.query('drop schema if exists ' + schema + ' cascade')
      for (const role of addedRoles) await database.query('drop role ' + role)
    } finally {
      await database.end()
    }
  })

  it('protects a clean installation and repairs a dev-style upgrade without removing records', async () => {
    async function verifyPrivileges() {
      const { rows } = await database.query(
        `select pg_class.relname, pg_class.relrowsecurity,
            has_table_privilege(role.name, pg_class.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE') as has_access
          from pg_class cross join unnest($1::text[]) role(name)
          where pg_class.relnamespace = $2::regnamespace and pg_class.relname = any($3::text[])`,
        [apiRoles, schema, [...tables, 'mock_attempts']],
      )
      expect(rows).toHaveLength(12)
      expect(rows.every(row => row.relrowsecurity && !row.has_access)).toBe(true)
      const sequence = await database.query(
        "select has_sequence_privilege(name, 'review_events_id_seq', 'USAGE,SELECT,UPDATE') as has_access from unnest($1::text[]) role(name)",
        [apiRoles],
      )
      expect(sequence.rows).toEqual(apiRoles.map(() => ({ has_access: false })))
    }

    await verifyPrivileges()

    await database.query("insert into review_events (student_id, client_event_id, event_type, correct, independent, local_date) values ('upgrade', 'prior-event', 'skip', false, true, '2026-11-30')")
    for (const table of tables) await database.query('alter table ' + table + ' disable row level security')
    await database.query('grant all on review_events, review_states, review_sessions to anon, authenticated, service_role')
    await database.query('grant all on sequence review_events_id_seq to anon, authenticated, service_role')
    await database.query("delete from schema_migrations where version = '007_private_review_tables.sql'")
    expect((await migrate()).stdout).toContain('Skipping 006_review_subsystem.sql')
    await verifyPrivileges()
    expect((await database.query("select client_event_id from review_events where student_id = 'upgrade'")).rows)
      .toEqual([{ client_event_id: 'prior-event' }])
    expect((await migrate()).stdout).toContain('Skipping 007_private_review_tables.sql')
  })

  it('stores a single attempt per paper and protects submitted work against stale clients', async () => {
    const url = 'http://localhost/api/study/mock-attempts?studentId=student-demo'
    const startedAt = Date.now() - 1000
    const empty = { startedAt, currentQuestionId: '2025-Q01', flagged: [], answers: {} }
    const done = { ...empty, submittedAt: Date.now(), answers: { '2025-Q01': ['c'] } }
    function save(attempt: MockAttempt | null, revision = 0, paperKey = '2025', editedAt = Date.now()) {
      return saveMock(new Request(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attempt, paperKey, revision, saveId: crypto.randomUUID(), editedAt }),
      }))
    }
    vi.stubEnv('BIOBLOOM_DATA_SOURCE', 'mock')
    expect((await save(empty)).status).toBe(503)
    expect((await getMocks(new Request(url))).status).toBe(503)
    vi.stubEnv('BIOBLOOM_DATA_SOURCE', 'postgres')
    vi.stubEnv('DATABASE_URL', databaseUrl)
    expect((await getMocks(new Request(url.replace('student-demo', 'admin-demo')))).status).toBe(400)
    expect((await saveMock(new Request(url, { method: 'POST', body: 'bad' }))).status).toBe(400)
    expect((await save(empty, 0, '2019')).status).toBe(400)
    expect((await save(empty, 0, '2024')).status).toBe(400)
    expect((await save({ ...empty, submittedAt: 1 })).status).toBe(400)
    expect((await save(empty)).status).toBe(200)
    expect((await save(null, 1)).status).toBe(200)
    expect((await save(empty, 1)).status).toBe(409)
    expect((await save(empty, 2)).status).toBe(200)
    // A completed browser-only paper takes precedence over a later empty start.
    expect(await (await save(done)).json()).toEqual({ revision: 4 })
    expect((await save(empty, 3)).status).toBe(409)
    expect((await save(null, 4)).status).toBe(409)
    expect((await save({ ...done, startedAt: 1 }, 4)).status).toBe(409)
    expect((await save({ ...done, answers: {} }, 4)).status).toBe(409)
    const loaded = await getMocks(new Request(url))
    expect(loaded.headers.get('cache-control')).toContain('no-store')
    expect(await loaded.json()).toEqual([expect.objectContaining({ paperKey: '2025', revision: 4, attempt: done })])
    const ask = { ...done, review: { '2025-paper-Q1': { retries: [], transfer: [], reflection: 'ask' as const } } }
    expect((await save(ask, 4)).status).toBe(200)
    expect((await save({ ...ask, answers: { '2025-Q01': ['d'] } }, 5)).status).toBe(409)
    const resolved = { ...done, review: { '2025-paper-Q1': { retries: [], transfer: [], reflection: 'got-it' as const } } }
    expect((await save(resolved, 5)).status).toBe(200)
    expect(await (await getMocks(new Request(url))).json()).toEqual([expect.objectContaining({ revision: 6, attempt: resolved })])
    for (const year of ['2021', '2024']) {
      const currentQuestionId = year + '-paper-Q01'
      const classroom: MockAttempt = { ...empty, currentQuestionId, edition: 'class', answers: { [currentQuestionId]: ['a'] } }
      expect((await save(classroom, 0, '2025')).status).toBe(400)
      expect((await save(classroom, 0, year)).status).toBe(200)
    }

    for (const [key, minutes] of [['2019.v2', 50], ['original-g.v2', 50], ['semi-2020', 90], ['semi-2025', 120]] as const) {
      const id = key.replace(/\.v2$/, '') + '-Q01'
      const deadline = startedAt + minutes * 60_000
      const pause = deadline - 1000
      const resume = pause + 300_000
      const active = { ...empty, currentQuestionId: id, answers: { [id]: ['a'] } }
      const paused = { ...active, pauseEvents: [pause] }
      expect((await save({ ...active, pauseEvents: [deadline] }, 0, key, deadline)).status).toBe(400)
      expect((await save(paused, 0, key, pause)).status).toBe(200)
      expect((await save({ ...paused, answers: {} }, 1, key, pause + 1)).status).toBe(409)
      expect((await save({ ...paused, submittedAt: resume }, 1, key, resume)).status).toBe(400)
      const resumed = { ...active, pauseEvents: [pause, resume] }
      expect((await save(resumed, 1, key, resume)).status).toBe(200)
      expect((await save(active, 2, key, resume)).status).toBe(409)
      expect((await save({ ...active, pauseEvents: [pause, resume, resume + 1] }, 2, key, resume + 1)).status).toBe(400)
      expect((await save({ ...resumed, answers: {} }, 2, key, resume + 999)).status).toBe(200)
      expect((await save(resumed, 3, key, resume + 1000)).status).toBe(409)
    }

    const retestId = 'dec-retest-Q2025n7'
    const retest = { ...empty, currentQuestionId: retestId }
    const resumed = { ...retest, answers: { [retestId]: ['classC'] } }
    const limit = startedAt + 110 * 60_000
    expect((await save(retest, 0, 'dec-retest')).status).toBe(200)
    expect((await save(resumed, 1, 'dec-retest', limit - 1)).status).toBe(200)
    expect((await save(retest, 2, 'dec-retest', limit)).status).toBe(409)
    const paused = { ...resumed, pauseEvents: [limit - 1] }
    expect((await save(paused, 2, 'dec-retest', limit)).status).toBe(200)
    expect((await save(resumed, 3, 'dec-retest', limit)).status).toBe(409)
    expect((await save({ ...paused, answers: {} }, 3, 'dec-retest', limit)).status).toBe(409)
    const twoBreaks = [limit - 1, limit + 5, limit + 5, limit + 10]
    for (const pauseEvents of [[limit], [limit - 1, limit - 2], [...twoBreaks, limit + 11], [limit + 30], [null]]) {
      expect((await save({ ...resumed, pauseEvents: pauseEvents as number[] }, 3, 'dec-retest', limit + 11)).status).toBe(400)
    }
    expect((await save({ ...resumed, pauseEvents: twoBreaks }, 3, 'dec-retest', limit + 10)).status).toBe(200)
    expect((await save({ ...resumed, pauseEvents: twoBreaks, answers: {} }, 4, 'dec-retest', limit + 11)).status).toBe(409)
    const latest = { ...empty, currentQuestionId: 'original-o-Q50' }
    expect((await save({ ...empty, edition: 'original-2027' })).status).toBe(400)
    expect((await save({ ...latest, edition: 'class' }, 0, 'original-o.v2')).status).toBe(400)
    expect((await save({ ...latest, edition: 'original-2027' }, 0, 'original-o.v2')).status).toBe(200)
    expect((await save(latest, 1, 'original-o.v2')).status).toBe(409)

    const id = 'semi-2023-Q01'
    const active = { ...empty, currentQuestionId: id }
    const paper = 'semi-2023'
    expect((await save(active, 0, paper)).status).toBe(200)
    const answered = { ...active, answers: { [id]: ['a'] } }
    const results = await Promise.all([save(answered, 1, paper), save(answered, 1, paper)])
    expect(results.map(response => response.status).sort()).toEqual([200, 409])
    const deadline = startedAt + 120 * 60_000
    expect((await save(active, 2, paper, deadline)).status).toBe(409)
    const review = { [id]: { retries: [], transfer: [1] } }
    expect((await save({ ...answered, review }, 2, paper, deadline)).status).toBe(200)
    expect((await save(answered, 3, paper, deadline)).status).toBe(409)
    for (const next of [{ retries: ['b'], transfer: [1] }, { retries: [], transfer: [1, 0] }, { retries: [], transfer: [0] }]) {
      expect((await save({ ...answered, review: { [id]: next } }, 3, paper, deadline)).status).toBe(409)
    }
    const reviewed = { [id]: { ...review[id]!, reflection: 'got-it' as const } }
    expect((await save({ ...answered, review: reviewed }, 3, paper, deadline)).status).toBe(200)
  })

  it('persists review state, deduplicates retries, and resumes a saved lab', async () => {
    vi.stubEnv('BIOBLOOM_DATA_SOURCE', 'postgres')
    vi.stubEnv('DATABASE_URL', databaseUrl)
    const endpoint = 'http://localhost/api/study/review'
    async function post(payload: object) {
      const response = await POST(new Request(endpoint, { method: 'POST', body: JSON.stringify(payload) }))
      expect(response.status).toBe(200)
      return response.json()
    }

    const get = (studentId: string, date?: string) =>
      GET(new Request(endpoint + '?studentId=' + studentId + (date ? '&date=' + date : ''))).then(response => response.json())
    expect(await get(fakeStudent)).toEqual({
      states: {}, session: null, events: [], dailyAnswers: {}, attemptHistory: {}, labCompletionDates: {}, savedSizes: {}, priorLabRuns: {},
    })
    const attempt = {
      action: 'record_event', studentId: fakeStudent, questionId: '2022-Q27',
      clientEventId: 'attempt', eventType: 'card_attempt', selectedChoiceIds: ['a'],
      correct: false, independent: true, localDate: earlyDate,
    }
    expect(await post({ ...attempt, clientEventId: 'early-justification', eventType: 'justification_probe' }))
      .toEqual({ duplicate: false, state: null })
    const missed = { ...attempt, studentId: 'before-after', answeredAt: '2025-12-12T03:00:00.000Z' }
    const original = await post(missed)
    const check = { ...missed, eventType: 'post_transfer', independent: false, correct: true, selectedChoiceIds: ['a', 'c'], clientEventId: 'checked' }
    for (const invalid of [{ independent: true }, { selectedChoiceIds: [] }, { selectedChoiceIds: ['a', 'a'] }]) {
      const response = await POST(new Request(endpoint, { method: 'POST', body: JSON.stringify({ ...check, ...invalid }) }))
      expect(response.status).toBe(400)
    }
    expect(await post(check)).toEqual({ duplicate: false, state: null })
    expect(await post({ ...check, clientEventId: 'another-device', selectedChoiceIds: ['d'], correct: false })).toEqual({ duplicate: true, state: null })
    const paired = await get('before-after', earlyDate)
    expect(paired.dailyAnswers[attempt.questionId]).toEqual({
      correct: false, selectedChoiceIds: ['a'], recheck: { correct: true, selectedChoiceIds: ['a', 'c'] },
    })
    expect(paired.states[attempt.questionId]).toEqual(original.state)
    expect(paired.events).toHaveLength(2)
    expect(paired.events[1].studyDate).toBe('2025-12-11')
    expect((await get('before-after', laterDate)).dailyAnswers).toEqual({})
    const syncedLate = await post({ ...attempt, studentId: 'delayed-write', answeredAt: '2026-12-02T02:00:00.000Z' })
    expect(syncedLate.state.lastMissDate).toBe('2026-12-01')
    const today = (await database.query("select (now() at time zone 'America/New_York')::date::text as date")).rows[0].date
    expect(await post(attempt)).toMatchObject({
      duplicate: false, state: { questionId: '2022-Q27', lastMissDate: today, justified: false },
    })
    expect(await post({ ...attempt, correct: true })).toEqual({ duplicate: true, state: null })
    expect(await post({
      ...attempt, clientEventId: 'reason', eventType: 'justification_probe', correct: true,
      justificationKind: 'proves', relationshipKind: 'causal',
    })).toMatchObject({ state: { justified: false } })
    expect(await post({ ...attempt, clientEventId: 'show', eventType: 'reveal' })).toMatchObject({ duplicate: false })
    await post({
      ...attempt, clientEventId: 'transfer', eventType: 'transfer_probe', selectedChoiceIds: ['b'],
      correct: true, confidence: 'unsure', hintUsed: true, contentVersion: 2,
    })
    await post({
      action: 'record_event', studentId: fakeStudent, clientEventId: 'matching', eventType: 'lab_step',
      labId: 'lab-test', stepId: 'stage-1', sessionId: 'first', claimId: 'claim', correct: true,
      independent: true, localDate: earlyDate,
    })
    await post({ ...attempt, clientEventId: 'verify', eventType: 'verify_claim', localDate: laterDate })

    const completed = {
      labId: 'lab-test', completed: true, currentStepId: 'complete',
      history: [], attemptsOnCurrentStep: 0, lastOutcome: null, lastFeedback: null,
    }
    const sessionInput = {
      action: 'save_session', id: 'first', studentId: fakeStudent,
      localDate: REVIEW_START_DATE, dayType: 'weekday',
      deck: { localDate: earlyDate, items: [{ id: 'one' }, { id: 'two' }], recommendedLabIds: ['lab-test'] },
    }
    await post({ ...sessionInput, cursor: 0, completedAt: null, labRuns: {} })
    expect(await get(fakeStudent)).toMatchObject({ session: { completedAt: null, cursor: 0 } })
    await post({
      ...sessionInput, cursor: 2, completedAt: '2026-11-30T14:00:00Z',
      labRuns: { 'lab-test': completed, 'lab-incomplete': { ...completed, labId: 'lab-incomplete', completed: false } },
    })
    await post({
      ...sessionInput, id: 'later', cursor: 1, localDate: laterDate, completedAt: null,
      deck: { ...sessionInput.deck, localDate: laterDate },
      labRuns: { 'lab-test': completed },
    })

    const partial = { ...completed, labId: 'lab-incomplete', completed: false,
      currentStepId: 's2', history: [{ stepId: 's1', response: { choiceId: 'b' } }] }
    await post({ ...sessionInput, cursor: 2, completedAt: null, labRuns: { 'lab-incomplete': partial } })
    await post({ ...sessionInput, cursor: 2, completedAt: null, labRuns: {
      'lab-incomplete': { ...partial, history: [], currentStepId: 's1' },
    } })
    expect((await get(fakeStudent, laterDate)).priorLabRuns['lab-incomplete']).toEqual(partial)
    await post({ ...sessionInput, cursor: 2, completedAt: null, labRuns: {
      'lab-incomplete': { ...partial, restart: 1, history: [], currentStepId: 's1' },
    } })
    expect((await get(fakeStudent, laterDate)).priorLabRuns['lab-incomplete'].history).toEqual([])
    for (const stepId of ['first', 'follow-up/1', 'retry', 'prediction']) {
      const choice = { ...attempt, clientEventId: 'pick-' + stepId, independent: false,
        eventType: stepId === 'prediction' ? 'lab_prediction' : 'practice_choice',
        questionId: 'lab/lab-test#1', labId: 'lab-test', stepId, selectedChoiceIds: ['b'] }
      expect(await post(choice)).toEqual({ duplicate: false, state: null })
      expect(await post(choice)).toEqual({ duplicate: true, state: null })
    }
    const saved = await database.query("select step_id, selected_choice_ids from review_events where question_id = 'lab/lab-test#1' order by id")
    expect(saved.rows).toEqual(['first', 'follow-up/1', 'retry', 'prediction'].map(step_id => ({ step_id, selected_choice_ids: ['b'] })))
    await database.query("insert into chapters (id, number, title, focus) values ('migration-chapter', 1, 'Test chapter', '')")
    await database.query(`
      insert into questions (
        id, chapter_id, kind, source_order, title, prompt, prompt_markdown, difficulty, correct_choice_ids, concept_ids,
        explanation_plain_words, explanation_core_rule, explanation_answer, read_more
      ) values ('2022-Q27', 'migration-chapter', 'official', 1, 'Fixture', 'Fixture', 'Fixture', 'medium', '{b}', '{}', '', '', '', '{}')
    `)
    for (const [number, choice, correct] of [[1, 'a', false], [2, 'b', true]] as const) {
      await database.query(
        'insert into question_attempts (question_id, student_id, selected_choice_ids, is_correct, attempt_number) values ($1, $2, $3, $4, $5)',
        ['2022-Q27', fakeStudent, [choice], correct, number],
      )
    }
    // A delayed lab autosave cannot rewind a finished deck or erase a completed run.
    await post({ ...sessionInput, cursor: 0, completedAt: null, labRuns: { 'lab-test': { ...completed, completed: false } } })
    const snapshot = await get(fakeStudent)
    expect(snapshot.session.labRuns['lab-test'].completed).toBe(true)
    expect(snapshot.savedSizes).toEqual({ [earlyDate]: 2, [laterDate]: 2 })
    expect(snapshot.session).toMatchObject({ id: 'first', cursor: 2, completedAt: '2026-11-30T14:00:00.000Z' })
    expect(snapshot.dailyAnswers).toEqual({ '2022-Q27': { correct: true, selectedChoiceIds: ['b'] } })
    expect(snapshot.attemptHistory['2022-Q27']).toMatchObject([
      { attemptNumber: 1, isCorrect: false }, { attemptNumber: 2, isCorrect: true },
    ])
    expect(snapshot.events).toContainEqual(expect.objectContaining({ eventType: 'transfer_probe', confidence: 'unsure' }))
    expect(snapshot.events.map((event: { eventType: string }) => event.eventType))
      .toEqual(['justification_probe', 'card_attempt', 'justification_probe', 'transfer_probe', 'lab_step', 'verify_claim'])
    expect(snapshot.labCompletionDates).toEqual({ 'lab-test': earlyDate })
    expect(await get('other-student', laterDate)).toMatchObject({ events: [], states: {}, session: null, labCompletionDates: {} })
  })

  it('uses actual study dates for mastery and separates browser and chapter practice', async () => {
    const studentId = 'study-dates'
    const input = { studentId, questionId: 'spaced', correct: true, independent: true, localDate: earlyDate }
    const submit = (clientEventId: string, localDate: string) => recordReviewEvent(databaseUrl, {
      ...input, clientEventId, localDate, eventType: 'card_attempt',
    })
    await submit('first', earlyDate)
    const second = await submit('second', '2026-12-23')
    expect(second.state?.independentSuccessDates).toHaveLength(1)
    await database.query(`update review_states set independent_success_dates =
      array[((now() at time zone 'America/New_York')::date - 7)::text] where student_id = $1`, [studentId])
    expect((await submit('third', laterDate)).state?.status).toBe('learning')
    expect((await recordReviewEvent(databaseUrl, {
      ...input, localDate: laterDate, clientEventId: 'justify', eventType: 'justification_probe', justificationKind: 'proves',
    })).state?.status).toBe('mastered')
    for (const eventType of ['chapter_attempt', 'browser_attempt'] as const) {
      expect((await recordReviewEvent(databaseUrl, {
        ...input, eventType, questionId: eventType, localDate: laterDate, clientEventId: eventType,
      })).state).toBeNull()
    }
    const snapshot = await loadStudentReviewSnapshot(databaseUrl, studentId, laterDate)
    expect(snapshot.dailyAnswers.spaced?.reasonAnswered).toBe(true)
    expect(snapshot.dailyAnswers.chapter_attempt?.correct).toBe(true)
    expect(snapshot.dailyAnswers.browser_attempt).toBeUndefined()
    expect(Object.keys(snapshot.states)).toEqual(['spaced'])
  })

  it('rolls back the event when its mastery state cannot be written', async () => {
    await database.query("alter table review_states add constraint reject_fixture_state check (student_id <> 'rollback-student')")
    const attempt = {
      studentId: 'rollback-student', questionId: 'review-fixture', clientEventId: 'retry-event',
      eventType: 'card_attempt' as const, correct: true, independent: true, localDate: earlyDate,
    }
    try {
      await expect(recordReviewEvent(databaseUrl, attempt)).rejects.toMatchObject({
        constraint: 'reject_fixture_state',
      })
      const event = await database.query('select id from review_events where student_id = $1', [attempt.studentId])
      expect(event.rowCount).toBe(0)
    } finally {
      await database.query('alter table review_states drop constraint reject_fixture_state')
    }
    expect(await recordReviewEvent(databaseUrl, attempt)).toMatchObject({ duplicate: false })
  })
})
