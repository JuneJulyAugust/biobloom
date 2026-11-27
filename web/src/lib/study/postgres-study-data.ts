import pg from 'pg'

import type { MockOnlyPaper } from './open-mock'
import type {
  ChapterDetail,
  ChapterStudyDocument,
  ChapterStudyDocumentKind,
  ChapterStudyGuide,
  Choice,
  Hint,
  ParentProgress,
  QuestionAnalysis,
  QuestionKind,
  QuestionAttempt,
  StudyQuestion,
} from './types'

const { Client } = pg

type ChapterRow = {
  id: string
  number: number
  title: string
  focus: string
}

type QuestionRow = {
  id: string
  chapter_id: string
  kind: string
  source_order: number
  title: string
  prompt: string
  prompt_markdown: string
  difficulty: string
  correct_choice_ids: string[]
  concept_ids: string[]
  explanation_plain_words: string
  explanation_core_rule: string
  explanation_answer: string
  read_more: string[]
}

type ChoiceRow = {
  question_id: string
  choice_id: string
  label: string
  body: string
  body_markdown: string
  position: number
}

type HintRow = {
  question_id: string
  position: number
  title: string
  body: string
}

type AnalysisSectionRow = {
  question_id: string
  section_key: string
  title: string
  position: number
  items: unknown
}

type StudyDocumentRow = {
  chapter_id: string
  document_id: string
  kind: string
  title: string
  summary: string
  body_markdown: string
  position: number
}

type AttemptRow = {
  id: number
  student_id: string
  question_id: string
  selected_choice_ids: string[]
  is_correct: boolean
  submitted_at: string | Date
  attempt_number: number
}

type ContentScopeRow = {
  id: string
}

type StaticContentScope = {
  chapterIds: Set<string>
  questionIds: Set<string>
}

type AttemptWithNumber = AttemptRow & {
  attemptNumber: number
}

export type PostgresStudyRows = {
  chapters: ChapterRow[]
  questions: QuestionRow[]
  choices: ChoiceRow[]
  hints: HintRow[]
  analysisSections: AnalysisSectionRow[]
  studyDocuments?: StudyDocumentRow[]
  attempts?: AttemptRow[]
}

export type StudyAppData = {
  chapters: ChapterDetail[]
  parentProgress: ParentProgress
  mockOnlyPapers?: MockOnlyPaper[]
}

const analysisKeys = [
  'whatYouNeedToKnow',
  'memoryHooks',
  'tryItYourself',
  'whyThisQuestionIsHard',
  'reasoningWalkthrough',
  'optionAnalysis',
  'gapCheck',
] as const

function emptyAnalysis(): QuestionAnalysis {
  return {
    whatYouNeedToKnow: [],
    memoryHooks: [],
    tryItYourself: [],
    whyThisQuestionIsHard: [],
    reasoningWalkthrough: [],
    optionAnalysis: [],
    gapCheck: [],
  }
}

function stringItems(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

function choicesForQuestion(questionId: string, rows: ChoiceRow[]): Choice[] {
  return rows
    .filter((row) => row.question_id === questionId)
    .sort((left, right) => left.position - right.position)
    .map((row) => ({
      id: row.choice_id,
      label: row.label,
      text: row.body,
      markdown: row.body_markdown,
    }))
}

function hintsForQuestion(questionId: string, rows: HintRow[]): Hint[] {
  return rows
    .filter((row) => row.question_id === questionId)
    .sort((left, right) => left.position - right.position)
    .map((row) => ({
      title: row.title,
      body: row.body,
    }))
}

function analysisForQuestion(questionId: string, rows: AnalysisSectionRow[]): QuestionAnalysis {
  const analysis = emptyAnalysis()
  const sections = rows.filter((row) => row.question_id === questionId)

  for (const key of analysisKeys) {
    const section = sections.find((row) => row.section_key === key)
    analysis[key] = stringItems(section?.items)
  }

  return analysis
}

function emptyStudyDocument(
  chapterId: string,
  kind: Exclude<ChapterStudyDocumentKind, 'concept'>,
): ChapterStudyDocument {
  return {
    id: `${chapterId}/${kind}`,
    kind,
    title: '',
    summary: '',
    markdown: '',
    position: 1,
  }
}

function studyDocumentFromRow(row: StudyDocumentRow): ChapterStudyDocument {
  return {
    id: row.document_id,
    kind: row.kind as ChapterStudyDocumentKind,
    title: row.title,
    summary: row.summary,
    markdown: row.body_markdown,
    position: row.position,
  }
}

function studyGuideForChapter(chapterId: string, rows: StudyDocumentRow[]): ChapterStudyGuide {
  const documents = rows
    .filter((row) => row.chapter_id === chapterId)
    .sort((left, right) => left.position - right.position)
  const essentials = documents.find((row) => row.kind === 'essentials')
  const misconceptions = documents.find((row) => row.kind === 'misconceptions')
  const concepts = documents
    .filter((row) => row.kind === 'concept')
    .map(studyDocumentFromRow)

  return {
    essentials: essentials
      ? studyDocumentFromRow(essentials)
      : emptyStudyDocument(chapterId, 'essentials'),
    concepts,
    misconceptions: misconceptions
      ? studyDocumentFromRow(misconceptions)
      : emptyStudyDocument(chapterId, 'misconceptions'),
  }
}

function questionFromRow(
  row: QuestionRow,
  choices: ChoiceRow[],
  hints: HintRow[],
  analysisSections: AnalysisSectionRow[],
  latestAttempt?: AttemptWithNumber,
  lastIncorrectAttempt?: AttemptWithNumber,
): StudyQuestion {
  return {
    id: row.id,
    kind: row.kind as QuestionKind,
    title: row.title,
    prompt: row.prompt,
    promptMarkdown: row.prompt_markdown,
    choices: choicesForQuestion(row.id, choices),
    correctChoiceIds: row.correct_choice_ids,
    conceptIds: row.concept_ids,
    difficulty: row.difficulty,
    hints: hintsForQuestion(row.id, hints),
    explanation: {
      plainWords: row.explanation_plain_words,
      coreRule: row.explanation_core_rule,
      answer: row.explanation_answer,
      readMore: row.read_more,
    },
    analysis: analysisForQuestion(row.id, analysisSections),
    latestAttempt: latestAttempt && questionAttemptFromRow(latestAttempt),
    ...(row.kind === 'official' && lastIncorrectAttempt
      ? { lastIncorrectAttempt: questionAttemptFromRow(lastIncorrectAttempt) }
      : {}),
  }
}

export function mapPostgresStudyAppData(rows: PostgresStudyRows): StudyAppData {
  const studentAttempts = (rows.attempts ?? []).filter(
    (attempt) => attempt.student_id === 'student-demo',
  )
  const latestAttempts = latestAttemptsByQuestion(rows.attempts ?? [], 'student-demo')
  const lastIncorrectAttempts = latestAttemptsByQuestion(
    studentAttempts.filter((attempt) => !attempt.is_correct), 'student-demo',
  )
  const chapters = rows.chapters
    .slice()
    .sort((left, right) => left.number - right.number)
    .map((chapter): ChapterDetail => {
      const chapterQuestions = rows.questions
        .filter((question) => question.chapter_id === chapter.id)
        .sort((left, right) => left.source_order - right.source_order)
        .map((question) =>
          questionFromRow(
            question,
            rows.choices,
            rows.hints,
            rows.analysisSections,
            latestAttempts.get(question.id),
            lastIncorrectAttempts.get(question.id),
          ),
        )
      const authoredQuestions = chapterQuestions.filter((question) => question.kind === 'authored')
      const officialQuestions = chapterQuestions.filter((question) => question.kind === 'official')
      const authoredAnswered = authoredQuestions.filter((question) => question.latestAttempt).length
      const officialAnswered = officialQuestions.filter((question) => question.latestAttempt).length
      const wrongQueueCount = chapterQuestions.filter(
        (question) => question.latestAttempt && !question.latestAttempt.isCorrect,
      ).length

      return {
        id: chapter.id,
        number: chapter.number,
        title: chapter.title,
        focus: chapter.focus,
        progress: {
          authoredAnswered,
          authoredTotal: authoredQuestions.length,
          officialAnswered,
          officialTotal: officialQuestions.length,
          wrongQueueCount,
        },
        essentials: [],
        concepts: [],
        studyGuide: studyGuideForChapter(chapter.id, rows.studyDocuments ?? []),
        authoredQuestions,
        officialQuestions,
      }
    })

  const latestAttemptQuestions = new Map(
    chapters.flatMap((chapter) =>
      [...chapter.authoredQuestions, ...chapter.officialQuestions]
        .filter((question) => question.latestAttempt)
        .map((question) => [question.id, question]),
    ),
  )
  const recentActivity = [...latestAttempts.values()]
    .sort(compareAttemptDescending)
    .slice(0, 5)
    .map((attempt) => {
      const question = latestAttemptQuestions.get(attempt.question_id)
      const result = attempt.is_correct ? 'Correct' : 'Needs review'
      return `${result}: ${question?.title ?? attempt.question_id}`
    })
  const weakConcepts = topWeakConcepts(chapters)

  return {
    chapters,
    parentProgress: {
      parentId: 'parent-demo',
      students: [
        {
          studentId: 'student-demo',
          studentName: 'Cindy',
          chapters: chapters.map((chapter) => {
            const chapterQuestions = [...chapter.authoredQuestions, ...chapter.officialQuestions]
            const answered = chapter.progress.authoredAnswered + chapter.progress.officialAnswered
            const timing = chapterTimingForQuestions(chapterQuestions, studentAttempts, answered)

            return {
              ...timing,
              chapterId: chapter.id,
              chapterTitle: chapter.title,
              answered,
              total: chapter.progress.authoredTotal + chapter.progress.officialTotal,
              wrongQueueCount: chapter.progress.wrongQueueCount,
            }
          }),
          weakConcepts,
          recentActivity,
        },
      ],
    },
  }
}

function chapterTimingForQuestions(
  questions: StudyQuestion[],
  attempts: AttemptRow[],
  answered: number,
) {
  const questionIds = new Set(questions.map((question) => question.id))
  const chapterAttempts = attempts
    .filter((attempt) => questionIds.has(attempt.question_id))
    .sort(compareAttemptAscending)

  if (!chapterAttempts.length) {
    return {
      activeSeconds: null,
      completedAt: undefined,
      firstSubmittedAt: undefined,
      latestSubmittedAt: undefined,
    }
  }

  const firstSubmittedAt = toIsoString(chapterAttempts[0].submitted_at)
  const latestSubmittedAt = toIsoString(chapterAttempts[chapterAttempts.length - 1].submitted_at)
  const activeSeconds = Math.max(
    0,
    Math.round((new Date(latestSubmittedAt).getTime() - new Date(firstSubmittedAt).getTime()) / 1000),
  )
  const completedAt = answered === questions.length ? latestSubmittedAt : undefined

  return {
    activeSeconds,
    completedAt,
    firstSubmittedAt,
    latestSubmittedAt,
  }
}

function latestAttemptsByQuestion(attempts: AttemptRow[], studentId: string) {
  const latestAttempts = new Map<string, AttemptWithNumber>()
  const studentAttempts = attempts
    .filter((row) => row.student_id === studentId)
    .sort(compareAttemptDescending)

  for (const attempt of studentAttempts) {
    if (!latestAttempts.has(attempt.question_id)) {
      latestAttempts.set(attempt.question_id, {
        ...attempt,
        attemptNumber: attempt.attempt_number,
      })
    }
  }

  return latestAttempts
}

function compareAttemptDescending(left: AttemptRow, right: AttemptRow) {
  const leftTime = new Date(left.submitted_at).getTime()
  const rightTime = new Date(right.submitted_at).getTime()
  return rightTime - leftTime || right.id - left.id
}

function compareAttemptAscending(left: AttemptRow, right: AttemptRow) {
  const leftTime = new Date(left.submitted_at).getTime()
  const rightTime = new Date(right.submitted_at).getTime()
  return leftTime - rightTime || left.id - right.id
}

function toIsoString(value: string | Date) {
  return value instanceof Date ? value.toISOString() : value
}

function topWeakConcepts(chapters: ChapterDetail[]) {
  const counts = new Map<string, number>()

  for (const chapter of chapters) {
    for (const question of [...chapter.authoredQuestions, ...chapter.officialQuestions]) {
      if (!question.latestAttempt || question.latestAttempt.isCorrect) continue

      for (const conceptId of question.conceptIds) {
        counts.set(conceptId, (counts.get(conceptId) ?? 0) + 1)
      }
    }
  }

  return [...counts.entries()]
    .sort(([leftId, leftCount], [rightId, rightCount]) => rightCount - leftCount || leftId.localeCompare(rightId))
    .slice(0, 5)
    .map(([conceptId]) => conceptId)
}

function questionWithLatestAttempt(
  question: StudyQuestion,
  latestAttempt?: AttemptWithNumber,
  lastIncorrectAttempt?: AttemptWithNumber,
): StudyQuestion {
  const {
    latestAttempt: _existingLatestAttempt,
    lastIncorrectAttempt: _existingLastIncorrectAttempt,
    ...questionWithoutAttempt
  } = question
  void _existingLatestAttempt
  void _existingLastIncorrectAttempt

  return latestAttempt
    ? {
        ...questionWithoutAttempt,
        latestAttempt: questionAttemptFromRow(latestAttempt),
        ...(lastIncorrectAttempt
          ? { lastIncorrectAttempt: questionAttemptFromRow(lastIncorrectAttempt) }
          : {}),
      }
    : questionWithoutAttempt
}

function allChapterQuestions(chapter: ChapterDetail) {
  return [...chapter.authoredQuestions, ...chapter.officialQuestions]
}

function filterStaticStudyAppDataByScope(
  staticData: StudyAppData,
  scope: StaticContentScope,
): StudyAppData {
  return {
    ...staticData,
    chapters: staticData.chapters
      .filter((chapter) => scope.chapterIds.has(chapter.id))
      .map((chapter) => ({
        ...chapter,
        authoredQuestions: chapter.authoredQuestions.filter((question) =>
          scope.questionIds.has(question.id),
        ),
        officialQuestions: chapter.officialQuestions.filter((question) =>
          scope.questionIds.has(question.id),
        ),
      })),
  }
}

function questionAttemptFromRow(attempt: AttemptWithNumber): QuestionAttempt {
  return {
    id: attempt.id,
    questionId: attempt.question_id,
    selectedChoiceIds: attempt.selected_choice_ids,
    isCorrect: attempt.is_correct,
    submittedAt: toIsoString(attempt.submitted_at),
    attemptNumber: attempt.attemptNumber,
  }
}

export function hydrateStaticStudyAppDataWithAttempts(
  staticData: StudyAppData,
  attempts: AttemptRow[],
  studentId = 'student-demo',
): StudyAppData {
  const visibleQuestionIds = new Set(
    staticData.chapters.flatMap((chapter) =>
      allChapterQuestions(chapter).map((question) => question.id),
    ),
  )
  const visibleAttempts = attempts.filter((attempt) => visibleQuestionIds.has(attempt.question_id))
  const latestAttempts = latestAttemptsByQuestion(visibleAttempts, studentId)
  const studentAttempts = visibleAttempts.filter((attempt) => attempt.student_id === studentId)
  const lastIncorrectAttempts = latestAttemptsByQuestion(
    studentAttempts.filter((attempt) => !attempt.is_correct), studentId,
  )
  const chapters = staticData.chapters.map((chapter): ChapterDetail => {
    const authoredQuestions = chapter.authoredQuestions.map((question) =>
      questionWithLatestAttempt(question, latestAttempts.get(question.id)),
    )
    const officialQuestions = chapter.officialQuestions.map((question) =>
      questionWithLatestAttempt(question, latestAttempts.get(question.id), lastIncorrectAttempts.get(question.id)),
    )
    const authoredAnswered = authoredQuestions.filter((question) => question.latestAttempt).length
    const officialAnswered = officialQuestions.filter((question) => question.latestAttempt).length
    const chapterQuestions = [...authoredQuestions, ...officialQuestions]
    const wrongQueueCount = chapterQuestions.filter(
      (question) => question.latestAttempt && !question.latestAttempt.isCorrect,
    ).length

    return {
      ...chapter,
      progress: {
        authoredAnswered,
        authoredTotal: authoredQuestions.length,
        officialAnswered,
        officialTotal: officialQuestions.length,
        wrongQueueCount,
      },
      authoredQuestions,
      officialQuestions,
    }
  })
  const latestAttemptQuestions = new Map(
    chapters.flatMap((chapter) =>
      allChapterQuestions(chapter)
        .filter((question) => question.latestAttempt)
        .map((question) => [question.id, question]),
    ),
  )
  const recentActivity = [...latestAttempts.values()]
    .sort(compareAttemptDescending)
    .slice(0, 5)
    .map((attempt) => {
      const question = latestAttemptQuestions.get(attempt.question_id)!
      const result = attempt.is_correct ? 'Correct' : 'Needs review'
      return `${result}: ${question.title}`
    })
  const weakConcepts = topWeakConcepts(chapters)
  const baseStudent = staticData.parentProgress.students[0]

  return {
    chapters,
    parentProgress: {
      parentId: staticData.parentProgress.parentId,
      students: [
        {
          studentId,
          studentName: baseStudent?.studentName ?? 'Cindy',
          chapters: chapters.map((chapter) => {
            const chapterQuestions = allChapterQuestions(chapter)
            const answered = chapter.progress.authoredAnswered + chapter.progress.officialAnswered
            const timing = chapterTimingForQuestions(chapterQuestions, studentAttempts, answered)

            return {
              ...timing,
              chapterId: chapter.id,
              chapterTitle: chapter.title,
              answered,
              total: chapter.progress.authoredTotal + chapter.progress.officialTotal,
              wrongQueueCount: chapter.progress.wrongQueueCount,
            }
          }),
          weakConcepts,
          recentActivity,
        },
      ],
    },
  }
}

async function loadPostgresAttempts(client: InstanceType<typeof Client>) {
  const attempts = await client.query<AttemptRow>(
    `
      select
        id::int,
        student_id,
        question_id,
        selected_choice_ids,
        is_correct,
        submitted_at,
        attempt_number
      from question_attempts
      order by submitted_at desc, id desc
    `,
  )

  return attempts.rows
}

async function loadPostgresStaticContentScope(client: InstanceType<typeof Client>) {
  const chapters = await client.query<ContentScopeRow>('select id from chapters order by number')
  const questions = await client.query<ContentScopeRow>(
    'select id from questions order by chapter_id, source_order',
  )

  return {
    chapterIds: new Set(chapters.rows.map((row) => row.id)),
    questionIds: new Set(questions.rows.map((row) => row.id)),
  }
}

export async function loadPostgresStudyAppData(
  databaseUrl: string,
  staticData?: StudyAppData,
): Promise<StudyAppData> {
  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
    if (staticData) {
      const scope = await loadPostgresStaticContentScope(client)
      const attempts = await loadPostgresAttempts(client)
      const data = hydrateStaticStudyAppDataWithAttempts(
        filterStaticStudyAppDataByScope(staticData, scope),
        attempts,
      )
      const mockOnlyPapers = await client.query<MockOnlyPaper>('select year, questions from open_mock_papers')
      return { ...data, mockOnlyPapers: mockOnlyPapers.rows }
    }

    const chapters = await client.query<ChapterRow>(
      'select id, number, title, focus from chapters order by number',
    )
    const questions = await client.query<QuestionRow>(
      `
        select
          id,
          chapter_id,
          kind,
          source_order,
          title,
          prompt,
          prompt_markdown,
          difficulty,
          correct_choice_ids,
          concept_ids,
          explanation_plain_words,
          explanation_core_rule,
          explanation_answer,
          read_more
        from questions
        order by chapter_id, source_order
      `,
    )
    const choices = await client.query<ChoiceRow>(
      'select question_id, choice_id, label, body, body_markdown, position from question_choices order by question_id, position',
    )
    const hints = await client.query<HintRow>(
      'select question_id, position, title, body from question_hints order by question_id, position',
    )
    const analysisSections = await client.query<AnalysisSectionRow>(
      `
        select question_id, section_key, title, position, items
        from question_analysis_sections
        order by question_id, position
      `,
    )
    const studyDocuments = await client.query<StudyDocumentRow>(
      `
        select chapter_id, document_id, kind, title, summary, body_markdown, position
        from chapter_study_documents
        order by chapter_id, kind, position
      `,
    )
    const attempts = await loadPostgresAttempts(client)
    const mockOnlyPapers = await client.query<MockOnlyPaper>('select year, questions from open_mock_papers')

    const data = mapPostgresStudyAppData({
      chapters: chapters.rows,
      questions: questions.rows,
      choices: choices.rows,
      hints: hints.rows,
      analysisSections: analysisSections.rows,
      studyDocuments: studyDocuments.rows,
      attempts,
    })
    return { ...data, mockOnlyPapers: mockOnlyPapers.rows }
  } finally {
    await client.end()
  }
}
