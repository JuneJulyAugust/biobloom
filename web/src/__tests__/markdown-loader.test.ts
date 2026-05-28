import { describe, expect, it } from 'vitest'

describe('Markdown study content loader', () => {
  it('loads ch05 and ch15 questions with rich analysis from Markdown', async () => {
    const { loadStudyContentFromMarkdown } = await import(
      '../../scripts/lib/study-content-from-markdown.mjs'
    )
    const content = await loadStudyContentFromMarkdown()

    expect(content.chapters.map((chapter) => chapter.id)).toEqual(['ch05', 'ch15'])
    expect(content.questions.filter((question) => question.chapterId === 'ch05')).toHaveLength(67)
    expect(content.questions.filter((question) => question.chapterId === 'ch15')).toHaveLength(69)
    expect(content.questions.find((question) => question.id === 'ch15-AQ001')?.analysis.whatYouNeedToKnow).toContain(
      'Fathers pass their X chromosome to daughters, not sons.',
    )
  })

  it('keeps data tables in the prompt instead of parsing them as choices', async () => {
    const { loadStudyContentFromMarkdown } = await import(
      '../../scripts/lib/study-content-from-markdown.mjs'
    )
    const content = await loadStudyContentFromMarkdown()

    const question = content.questions.find((candidate) => candidate.id === '2013-Q40')

    expect(question?.prompt).toContain('Which of the following expresses the gene sequence')
    expect(question?.promptMarkdown).toContain('|     | F   | G   | H   |\n| --- | --- | --- | --- |')
    expect(question?.promptMarkdown).toContain('| E   | 22  | 17  | 12  |')
    expect(question?.promptMarkdown).toContain('Which of the following expresses the gene sequence')
    expect(question?.choices.map((choice) => choice.id)).toEqual(['a', 'b', 'c', 'd', 'e'])
    expect(question?.choices.at(-1)?.text).toBe('EFHG')
  })

  it('rewrites figure links to app-served asset URLs', async () => {
    const { loadStudyContentFromMarkdown } = await import(
      '../../scripts/lib/study-content-from-markdown.mjs'
    )
    const content = await loadStudyContentFromMarkdown()

    const question = content.questions.find((candidate) => candidate.id === '2013-Q08')

    expect(question?.choices[0].text).toBe('Structure: [Figure: Question 8 figure 1]')
    expect(question?.choices[0].markdown).toBe(
      'Structure: ![Question 8 figure 1](/api/content-assets/raw/usabo-open-exam/markdown/2013/images/page02_image01.png)',
    )
  })
})
