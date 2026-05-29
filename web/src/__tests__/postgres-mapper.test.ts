import { describe, expect, it } from 'vitest'

import { mapPostgresStudyAppData } from '@/lib/study/postgres-study-data'

describe('PostgreSQL study data mapper', () => {
  it('maps database rows into chapter details with rich question analysis', () => {
    const data = mapPostgresStudyAppData({
      chapters: [
        {
          id: 'ch15',
          number: 15,
          title: 'The Chromosomal Basis of Inheritance',
          focus: 'Sex linkage.',
        },
      ],
      questions: [
        {
          id: 'ch15-AQ001',
          chapter_id: 'ch15',
          kind: 'authored',
          source_order: 1,
          title: 'ch15-AQ001',
          prompt: 'A rare recessive allele is located on the X chromosome.',
          prompt_markdown: 'A rare recessive allele is located on the X chromosome.',
          difficulty: 'foundation',
          correct_choice_ids: ['a'],
          concept_ids: ['ch15/sex-linked-inheritance'],
          explanation_plain_words: 'One X is enough to affect a male.',
          explanation_core_rule: 'X-linked recessive traits are more common in males.',
          explanation_answer: '',
          read_more: ['ch15/sex-linked-inheritance'],
        },
      ],
      choices: [
        {
          question_id: 'ch15-AQ001',
          choice_id: 'a',
          label: 'A',
          body: 'Affected males are much more common than affected females.',
          body_markdown: 'Affected males are much more common than affected females.',
          position: 1,
        },
      ],
      hints: [
        {
          question_id: 'ch15-AQ001',
          position: 1,
          title: 'Orient',
          body: 'Ask which sex has only one X chromosome.',
        },
      ],
      analysisSections: [
        {
          question_id: 'ch15-AQ001',
          section_key: 'whatYouNeedToKnow',
          title: 'What you need to know',
          position: 1,
          items: ['Fathers pass their X chromosome to daughters, not sons.'],
        },
      ],
      attempts: [
        {
          id: 1,
          student_id: 'student-demo',
          question_id: 'ch15-AQ001',
          selected_choice_ids: ['a'],
          is_correct: true,
          submitted_at: '2026-05-28T15:55:00.000Z',
        },
        {
          id: 2,
          student_id: 'student-demo',
          question_id: 'ch15-AQ001',
          selected_choice_ids: ['b'],
          is_correct: false,
          submitted_at: '2026-05-28T16:00:00.000Z',
        },
      ],
    })

    expect(data.chapters).toHaveLength(1)
    expect(data.chapters[0].authoredQuestions[0].promptMarkdown).toBe(
      'A rare recessive allele is located on the X chromosome.',
    )
    expect(data.chapters[0].authoredQuestions[0].choices[0].text).toBe(
      'Affected males are much more common than affected females.',
    )
    expect(data.chapters[0].authoredQuestions[0].choices[0].markdown).toBe(
      'Affected males are much more common than affected females.',
    )
    expect(data.chapters[0].authoredQuestions[0].latestAttempt).toMatchObject({
      selectedChoiceIds: ['b'],
      isCorrect: false,
      attemptNumber: 2,
    })
    expect(data.chapters[0].progress).toMatchObject({
      authoredAnswered: 1,
      wrongQueueCount: 1,
    })
    expect(data.chapters[0].authoredQuestions[0].analysis.whatYouNeedToKnow).toContain(
      'Fathers pass their X chromosome to daughters, not sons.',
    )
    expect(data.parentProgress.students[0].chapters[0]).toMatchObject({
      activeSeconds: 300,
      chapterId: 'ch15',
      completedAt: '2026-05-28T16:00:00.000Z',
      answered: 1,
      firstSubmittedAt: '2026-05-28T15:55:00.000Z',
      latestSubmittedAt: '2026-05-28T16:00:00.000Z',
      total: 1,
      wrongQueueCount: 1,
    })
    expect(data.parentProgress.students[0].weakConcepts).toEqual([
      'ch15/sex-linked-inheritance',
    ])
  })
})
