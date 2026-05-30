import { describe, expect, it } from 'vitest'

import { mapPostgresStudyAppData } from '@/lib/study/postgres-study-data'

describe('PostgreSQL study data mapper', () => {
  it('handles missing attempts and official questions without fabricating progress', () => {
    const data = mapPostgresStudyAppData({
      chapters: [
        {
          focus: 'Cell structure.',
          id: 'ch06',
          number: 6,
          title: 'A Tour of the Cell',
        },
      ],
      questions: [
        {
          ...questionRow('2012-Q03', 1, ['ch06/cell-structure']),
          chapter_id: 'ch06',
          kind: 'official',
        },
      ],
      choices: [],
      hints: [],
      analysisSections: [],
    })

    expect(data.chapters[0].officialQuestions).toHaveLength(1)
    expect(data.chapters[0].progress).toMatchObject({
      authoredTotal: 0,
      officialAnswered: 0,
      officialTotal: 1,
    })
    expect(data.parentProgress.students[0].recentActivity).toEqual([])
  })

  it('keeps recent activity when an attempt references content that is no longer imported', () => {
    const data = mapPostgresStudyAppData({
      chapters: [],
      questions: [],
      choices: [],
      hints: [],
      analysisSections: [],
      attempts: [
        {
          id: 1,
          student_id: 'student-demo',
          question_id: 'old-question',
          selected_choice_ids: ['a'],
          is_correct: false,
          submitted_at: '2026-05-29T12:00:00.000Z',
          attempt_number: 1,
        },
      ],
    })

    expect(data.parentProgress.students[0].recentActivity).toEqual([
      'Needs review: old-question',
    ])
  })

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
      studyDocuments: [
        {
          body_markdown: '# Chapter 15 Essentials\n\nKey inheritance ideas.',
          chapter_id: 'ch15',
          document_id: 'ch15/essentials',
          kind: 'essentials',
          position: 1,
          summary: 'Key inheritance ideas.',
          title: 'Chapter 15 Essentials',
        },
        {
          body_markdown: '## Core Idea\nSex-linked genes are located on sex chromosomes.',
          chapter_id: 'ch15',
          document_id: 'ch15/sex-linked-inheritance',
          kind: 'concept',
          position: 1,
          summary: 'Sex-linked genes are located on sex chromosomes.',
          title: 'Sex-Linked Inheritance',
        },
        {
          body_markdown: '# Chapter 15 Misconceptions\n\nDominance is not sex linkage.',
          chapter_id: 'ch15',
          document_id: 'ch15/misconceptions',
          kind: 'misconceptions',
          position: 1,
          summary: 'Dominance is not sex linkage.',
          title: 'Chapter 15 Misconceptions',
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
          attempt_number: 1,
        },
        {
          id: 2,
          student_id: 'student-demo',
          question_id: 'ch15-AQ001',
          selected_choice_ids: ['b'],
          is_correct: false,
          submitted_at: '2026-05-28T16:00:00.000Z',
          attempt_number: 2,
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
    expect(data.chapters[0].studyGuide?.essentials.title).toBe('Chapter 15 Essentials')
    expect(data.chapters[0].studyGuide?.concepts).toEqual([
      {
        id: 'ch15/sex-linked-inheritance',
        kind: 'concept',
        markdown: '## Core Idea\nSex-linked genes are located on sex chromosomes.',
        position: 1,
        summary: 'Sex-linked genes are located on sex chromosomes.',
        title: 'Sex-Linked Inheritance',
      },
    ])
    expect(data.chapters[0].studyGuide?.misconceptions.markdown).toContain(
      'Dominance is not sex linkage.',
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

  it('uses only the demo student latest attempts for progress, timing, and weak concepts', () => {
    const data = mapPostgresStudyAppData({
      chapters: [
        {
          id: 'ch05',
          number: 5,
          title: 'Large Biological Molecules',
          focus: 'Macromolecules.',
        },
      ],
      questions: [
        questionRow('ch05-AQ001', 1, ['ch05/protein-structure-levels']),
        questionRow('ch05-AQ002', 2, ['ch05/nucleic-acids']),
      ],
      choices: [],
      hints: [],
      analysisSections: [],
      attempts: [
        {
          id: 1,
          student_id: 'student-demo',
          question_id: 'ch05-AQ001',
          selected_choice_ids: ['b'],
          is_correct: false,
          submitted_at: '2026-05-29T12:00:00.000Z',
          attempt_number: 1,
        },
        {
          id: 2,
          student_id: 'other-student',
          question_id: 'ch05-AQ002',
          selected_choice_ids: ['a'],
          is_correct: false,
          submitted_at: '2026-05-29T12:05:00.000Z',
          attempt_number: 1,
        },
        {
          id: 3,
          student_id: 'student-demo',
          question_id: 'ch05-AQ001',
          selected_choice_ids: ['a'],
          is_correct: true,
          submitted_at: '2026-05-29T12:00:00.000Z',
          attempt_number: 2,
        },
      ],
    })

    expect(data.chapters[0].authoredQuestions[0].latestAttempt).toMatchObject({
      id: 3,
      attemptNumber: 2,
      isCorrect: true,
      selectedChoiceIds: ['a'],
    })
    expect(data.chapters[0].authoredQuestions[1].latestAttempt).toBeUndefined()
    expect(data.chapters[0].progress).toMatchObject({
      authoredAnswered: 1,
      authoredTotal: 2,
      wrongQueueCount: 0,
    })
    expect(data.parentProgress.students[0].chapters[0]).toMatchObject({
      activeSeconds: 0,
      answered: 1,
      completedAt: undefined,
      firstSubmittedAt: '2026-05-29T12:00:00.000Z',
      latestSubmittedAt: '2026-05-29T12:00:00.000Z',
      total: 2,
      wrongQueueCount: 0,
    })
    expect(data.parentProgress.students[0].weakConcepts).toEqual([])
  })
})

function questionRow(id: string, sourceOrder: number, conceptIds: string[]) {
  return {
    id,
    chapter_id: 'ch05',
    kind: 'authored',
    source_order: sourceOrder,
    title: id,
    prompt: 'Prompt',
    prompt_markdown: 'Prompt',
    difficulty: 'foundation',
    correct_choice_ids: ['a'],
    concept_ids: conceptIds,
    explanation_plain_words: '',
    explanation_core_rule: '',
    explanation_answer: '',
    read_more: conceptIds,
  }
}
