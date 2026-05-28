import pg from 'pg'

import type {
  ChapterDetail,
  Choice,
  Hint,
  ParentProgress,
  QuestionAnalysis,
  QuestionKind,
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

export type PostgresStudyRows = {
  chapters: ChapterRow[]
  questions: QuestionRow[]
  choices: ChoiceRow[]
  hints: HintRow[]
  analysisSections: AnalysisSectionRow[]
}

export type StudyAppData = {
  chapters: ChapterDetail[]
  parentProgress: ParentProgress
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

function questionFromRow(
  row: QuestionRow,
  choices: ChoiceRow[],
  hints: HintRow[],
  analysisSections: AnalysisSectionRow[],
): StudyQuestion {
  return {
    id: row.id,
    kind: row.kind as QuestionKind,
    title: row.title,
    prompt: row.prompt,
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
  }
}

export function mapPostgresStudyAppData(rows: PostgresStudyRows): StudyAppData {
  const chapters = rows.chapters
    .slice()
    .sort((left, right) => left.number - right.number)
    .map((chapter): ChapterDetail => {
      const chapterQuestions = rows.questions
        .filter((question) => question.chapter_id === chapter.id)
        .sort((left, right) => left.source_order - right.source_order)
        .map((question) => questionFromRow(question, rows.choices, rows.hints, rows.analysisSections))
      const authoredQuestions = chapterQuestions.filter((question) => question.kind === 'authored')
      const officialQuestions = chapterQuestions.filter((question) => question.kind === 'official')

      return {
        id: chapter.id,
        number: chapter.number,
        title: chapter.title,
        focus: chapter.focus,
        progress: {
          authoredAnswered: 0,
          authoredTotal: authoredQuestions.length,
          officialAnswered: 0,
          officialTotal: officialQuestions.length,
          wrongQueueCount: 0,
        },
        essentials: [],
        concepts: [],
        authoredQuestions,
        officialQuestions,
      }
    })

  return {
    chapters,
    parentProgress: {
      parentId: 'parent-demo',
      students: [
        {
          studentId: 'student-demo',
          studentName: 'Cindy',
          chapters: chapters.map((chapter) => ({
            chapterId: chapter.id,
            chapterTitle: chapter.title,
            answered: 0,
            total: chapter.progress.authoredTotal + chapter.progress.officialTotal,
            wrongQueueCount: 0,
          })),
          weakConcepts: [],
          recentActivity: [],
        },
      ],
    },
  }
}

export async function loadPostgresStudyAppData(databaseUrl: string): Promise<StudyAppData> {
  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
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
      'select question_id, choice_id, label, body, position from question_choices order by question_id, position',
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

    return mapPostgresStudyAppData({
      chapters: chapters.rows,
      questions: questions.rows,
      choices: choices.rows,
      hints: hints.rows,
      analysisSections: analysisSections.rows,
    })
  } finally {
    await client.end()
  }
}
