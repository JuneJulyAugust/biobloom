import { describe, expect, it } from 'vitest'

import { mockStudyDataProvider } from '@/lib/study/mock-provider'

describe('mockStudyDataProvider', () => {
  it('returns visible chapters with progress summaries', async () => {
    const chapters = await mockStudyDataProvider.listChapters()

    expect(chapters.map((chapter) => chapter.id)).toEqual(['ch05'])
    expect(chapters[0].progress.authoredTotal).toBe(6)
  })

  it('returns the six-question chapter 5 local testing slice', async () => {
    const chapter = await mockStudyDataProvider.getChapter('ch05')

    expect(chapter.title).toContain('Large Biological Molecules')
    expect(chapter.authoredQuestions.map((question) => question.id)).toEqual([
      'ch05-AQ001',
      'ch05-AQ002',
      'ch05-AQ003',
      'ch05-AQ004',
      'ch05-AQ005',
      'ch05-AQ006',
    ])
    expect(chapter.officialQuestions).toHaveLength(0)
    expect(chapter.authoredQuestions.every((question) => question.prompt.length > 0)).toBe(true)
  })

  it('rejects unknown chapter IDs', async () => {
    await expect(mockStudyDataProvider.getChapter('ch99')).rejects.toThrow('Unknown chapter: ch99')
  })

  it('uses real ch05 authored fixture questions', async () => {
    const chapter = await mockStudyDataProvider.getChapter('ch05')

    expect(chapter.authoredQuestions).toHaveLength(6)
    expect(chapter.authoredQuestions.map((question) => question.id)).toContain('ch05-AQ006')
    expect(chapter.authoredQuestions.every((question) => question.choices.length >= 2)).toBe(true)
  })

  it('preserves rich analysis sections from source markdown', async () => {
    const chapter = await mockStudyDataProvider.getChapter('ch05')
    const firstQuestion = chapter.authoredQuestions.find((question) => question.id === 'ch05-AQ001')

    expect(firstQuestion?.analysis.whatYouNeedToKnow).toContain(
      'Primary means amino acid sequence.',
    )
    expect(firstQuestion?.analysis.reasoningWalkthrough).toContain(
      'Primary structure is the linear amino acid sequence. Secondary structure is local folding, tertiary is one chain folded fully, and quaternary is an assembly of multiple chains.',
    )
    expect(firstQuestion?.analysis.optionAnalysis).toContain(
      'A. Correct. Primary structure is amino acid sequence.',
    )
  })

  it('returns parent progress for linked students', async () => {
    const progress = await mockStudyDataProvider.getParentProgress('parent-demo')

    expect(progress.students).toHaveLength(1)
    expect(progress.students[0].chapters.map((chapter) => chapter.chapterId)).toContain('ch05')
  })

  it('returns an empty parent record for unknown parents', async () => {
    await expect(mockStudyDataProvider.getParentProgress('other-parent')).resolves.toEqual({
      parentId: 'other-parent',
      students: [],
    })
  })
})
