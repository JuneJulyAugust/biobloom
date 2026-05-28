import { describe, expect, it } from 'vitest'

import { mockStudyDataProvider } from '@/lib/study/mock-provider'

describe('mockStudyDataProvider', () => {
  it('returns visible chapters with progress summaries', async () => {
    const chapters = await mockStudyDataProvider.listChapters()

    expect(chapters.map((chapter) => chapter.id)).toEqual(['ch05', 'ch15'])
    expect(chapters[0].progress.authoredAnswered).toBeGreaterThan(0)
  })

  it('returns a chapter detail with authored and official questions', async () => {
    const chapter = await mockStudyDataProvider.getChapter('ch15')

    expect(chapter.title).toContain('Chromosomal Basis')
    expect(chapter.authoredQuestions).toHaveLength(30)
    expect(chapter.officialQuestions).toHaveLength(39)
    expect(chapter.authoredQuestions.map((question) => question.id)).toContain('ch15-AQ030')
    expect(chapter.officialQuestions.map((question) => question.id)).toContain('2024-Q35')
    expect(chapter.officialQuestions.every((question) => question.prompt.length > 0)).toBe(true)
  })

  it('uses real ch05 authored and official fixture questions', async () => {
    const chapter = await mockStudyDataProvider.getChapter('ch05')

    expect(chapter.authoredQuestions).toHaveLength(30)
    expect(chapter.officialQuestions).toHaveLength(37)
    expect(chapter.authoredQuestions.map((question) => question.id)).toContain('ch05-AQ030')
    expect(chapter.officialQuestions.map((question) => question.id)).toContain('2024-Q02')
    expect(chapter.officialQuestions.every((question) => question.choices.length >= 2)).toBe(true)
  })

  it('preserves multi-answer official questions from source markdown', async () => {
    const chapter = await mockStudyDataProvider.getChapter('ch05')
    const multiAnswer = chapter.officialQuestions.find((question) => question.id === '2010-Q01')

    expect(multiAnswer?.correctChoiceIds).toEqual(['c', 'e'])
  })

  it('preserves rich analysis sections from source markdown', async () => {
    const chapter = await mockStudyDataProvider.getChapter('ch15')
    const firstQuestion = chapter.authoredQuestions.find((question) => question.id === 'ch15-AQ001')

    expect(firstQuestion?.analysis.whatYouNeedToKnow).toContain(
      'Fathers pass their X chromosome to daughters, not sons.',
    )
    expect(firstQuestion?.analysis.reasoningWalkthrough).toContain(
      "A male receives his X chromosome from his mother and has no second X allele to mask a recessive allele. That makes affected males more frequent than affected females. Father-to-son X transmission is impossible because sons receive the father's Y chromosome.",
    )
    expect(firstQuestion?.analysis.optionAnalysis).toContain(
      'A. Correct. Male bias is a classic clue for X-linked recessive inheritance.',
    )
  })

  it('returns parent progress for linked students', async () => {
    const progress = await mockStudyDataProvider.getParentProgress('parent-demo')

    expect(progress.students).toHaveLength(1)
    expect(progress.students[0].chapters.map((chapter) => chapter.chapterId)).toContain('ch05')
  })
})
