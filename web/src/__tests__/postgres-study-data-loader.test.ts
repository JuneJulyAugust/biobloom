import { afterEach, describe, expect, it, vi } from 'vitest'

const postgres = vi.hoisted(() => {
  const client = {
    connect: vi.fn(),
    end: vi.fn(),
    query: vi.fn(),
  }
  const Client = vi.fn(function MockClient() {
    return client
  })

  return { Client, client }
})

vi.mock('pg', () => ({
  default: {
    Client: postgres.Client,
  },
}))

afterEach(() => {
  postgres.Client.mockClear()
  postgres.client.connect.mockReset()
  postgres.client.end.mockReset()
  postgres.client.query.mockReset()
})

describe('PostgreSQL study data loader', () => {
  it('loads normalized study rows, sorts nested content, and closes the client', async () => {
    postgres.client.query
      .mockResolvedValueOnce({
        rows: [
          { focus: 'Later chapter', id: 'ch15', number: 15, title: 'Chromosomes' },
          { focus: 'Macromolecules', id: 'ch05', number: 5, title: 'Large Molecules' },
          { focus: 'Empty chapter', id: 'ch06', number: 6, title: 'Metabolism' },
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          questionRow('ch05-AQ002', 2, ['ch05/lipid']),
          questionRow('ch05-AQ001', 1, ['ch05/protein']),
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          choiceRow('ch05-AQ001', 'b', 'B', 2),
          choiceRow('ch05-AQ001', 'a', 'A', 1),
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          { body: 'Second hint', position: 2, question_id: 'ch05-AQ001', title: 'Second' },
          { body: 'First hint', position: 1, question_id: 'ch05-AQ001', title: 'First' },
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          {
            items: ['Use monomers.', 42],
            position: 1,
            question_id: 'ch05-AQ001',
            section_key: 'whatYouNeedToKnow',
            title: 'What you need to know',
          },
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          {
            body_markdown: '## Core Idea\nProteins fold by sequence.',
            chapter_id: 'ch05',
            document_id: 'ch05/protein',
            kind: 'concept',
            position: 1,
            summary: 'Proteins fold by sequence.',
            title: 'Protein Structure',
          },
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          attemptRow(1, 'ch05-AQ001', false, new Date('2026-05-29T12:00:00.000Z')),
          attemptRow(2, 'ch05-AQ002', false, '2026-05-29T12:05:00.000Z'),
        ],
      })

    const { loadPostgresStudyAppData } = await import('@/lib/study/postgres-study-data')
    const data = await loadPostgresStudyAppData('postgres://localhost/biobloom_dev')

    expect(postgres.Client).toHaveBeenCalledWith({
      connectionString: 'postgres://localhost/biobloom_dev',
    })
    expect(postgres.client.query).toHaveBeenCalledTimes(7)
    expect(data.chapters.map((chapter) => chapter.id)).toEqual(['ch05', 'ch06', 'ch15'])
    expect(data.chapters[0].studyGuide?.concepts).toEqual([
      {
        id: 'ch05/protein',
        kind: 'concept',
        markdown: '## Core Idea\nProteins fold by sequence.',
        position: 1,
        summary: 'Proteins fold by sequence.',
        title: 'Protein Structure',
      },
    ])
    expect(data.chapters[0].authoredQuestions.map((question) => question.id)).toEqual([
      'ch05-AQ001',
      'ch05-AQ002',
    ])
    expect(data.chapters[0].authoredQuestions[0].choices.map((choice) => choice.id)).toEqual([
      'a',
      'b',
    ])
    expect(data.chapters[0].authoredQuestions[0].hints.map((hint) => hint.title)).toEqual([
      'First',
      'Second',
    ])
    expect(data.chapters[0].authoredQuestions[0].analysis.whatYouNeedToKnow).toEqual([
      'Use monomers.',
    ])
    expect(data.parentProgress.students[0].chapters[1]).toMatchObject({
      activeSeconds: null,
      answered: 0,
      chapterId: 'ch06',
      firstSubmittedAt: undefined,
      latestSubmittedAt: undefined,
    })
    expect(data.parentProgress.students[0].weakConcepts).toEqual(['ch05/lipid', 'ch05/protein'])
    expect(postgres.client.end).toHaveBeenCalledTimes(1)
  })

  it('closes the client when a database query fails', async () => {
    postgres.client.query.mockRejectedValueOnce(new Error('database unavailable'))

    const { loadPostgresStudyAppData } = await import('@/lib/study/postgres-study-data')

    await expect(loadPostgresStudyAppData('postgres://localhost/biobloom_dev')).rejects.toThrow(
      'database unavailable',
    )
    expect(postgres.client.end).toHaveBeenCalledTimes(1)
  })
})

function questionRow(id: string, sourceOrder: number, conceptIds: string[]) {
  return {
    chapter_id: 'ch05',
    concept_ids: conceptIds,
    correct_choice_ids: ['a'],
    difficulty: 'foundation',
    explanation_answer: '',
    explanation_core_rule: '',
    explanation_plain_words: '',
    id,
    kind: 'authored',
    prompt: id,
    prompt_markdown: id,
    read_more: conceptIds,
    source_order: sourceOrder,
    title: id,
  }
}

function choiceRow(questionId: string, choiceId: string, label: string, position: number) {
  return {
    body: `${label} body`,
    body_markdown: `${label} body`,
    choice_id: choiceId,
    label,
    position,
    question_id: questionId,
  }
}

function attemptRow(id: number, questionId: string, isCorrect: boolean, submittedAt: string | Date) {
  return {
    id,
    is_correct: isCorrect,
    question_id: questionId,
    selected_choice_ids: ['b'],
    student_id: 'student-demo',
    submitted_at: submittedAt,
  }
}
