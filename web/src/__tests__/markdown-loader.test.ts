import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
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
    expect(
      content.questions.find((question) => question.id === 'ch15-AQ001')?.analysis.whatYouNeedToKnow,
    ).toContain(
      'Broader concept: Inheritance of X-Linked Genes. X-linked genes follow a distinctive pattern because males have only one X. Fathers pass X-linked alleles to all daughters, no sons; mothers pass them to both.',
    )
  })

  it('can load a small chapter 5 slice for local app testing', async () => {
    const { loadStudyContentFromMarkdown } = await import(
      '../../scripts/lib/study-content-from-markdown.mjs'
    )
    const content = await loadStudyContentFromMarkdown({
      chapterIds: ['ch05'],
      questionLimitPerChapter: 6,
    })

    expect(content.chapters.map((chapter) => chapter.id)).toEqual(['ch05'])
    expect(content.questions.map((question) => question.id)).toEqual([
      'ch05-AQ001',
      'ch05-AQ002',
      'ch05-AQ003',
      'ch05-AQ004',
      'ch05-AQ005',
      'ch05-AQ006',
    ])
  })

  it('loads chapter study-guide Markdown without figure pages', async () => {
    const { loadStudyContentFromMarkdown } = await import(
      '../../scripts/lib/study-content-from-markdown.mjs'
    )
    const content = await loadStudyContentFromMarkdown({
      chapterIds: ['ch05'],
      questionLimitPerChapter: 1,
    })
    const chapter = content.chapters[0]

    expect(chapter.studyGuide.essentials).toMatchObject({
      id: 'ch05/essentials',
      kind: 'essentials',
      title: 'Chapter 5 Essentials — The Structure and Function of Large Biological Molecules',
    })
    expect(chapter.studyGuide.essentials.markdown).toContain('## Must-know terms')
    expect(chapter.studyGuide.essentials.markdown).toContain(
      '[protein structure levels](/?chapter=ch05&guide=ch05%2Fprotein-structure-levels)',
    )
    expect(chapter.studyGuide.essentials.markdown).not.toContain(
      '[[concepts/protein-structure-levels]]',
    )
    expect(chapter.studyGuide.misconceptions).toMatchObject({
      id: 'ch05/misconceptions',
      kind: 'misconceptions',
      title: 'Chapter 5 — Misconceptions',
    })
    expect(chapter.studyGuide.concepts.map((concept) => concept.id)).toContain(
      'ch05/protein-structure-levels',
    )

    const proteinStructure = chapter.studyGuide.concepts.find(
      (concept) => concept.id === 'ch05/protein-structure-levels',
    )
    expect(proteinStructure).toMatchObject({
      kind: 'concept',
      title: 'The Four Levels of Protein Structure',
    })
    expect(proteinStructure?.summary).toContain('A functional protein is a polypeptide')
    expect(proteinStructure?.markdown).toContain('## Core Idea')
    expect(chapter.studyGuide.concepts.some((concept) => concept.id.includes('/figure-'))).toBe(false)
  })

  it('can load all chapter 5 questions and a six-question chapter 15 slice for local database testing', async () => {
    const { loadStudyContentFromMarkdown } = await import(
      '../../scripts/lib/study-content-from-markdown.mjs'
    )
    const content = await loadStudyContentFromMarkdown({
      chapterIds: ['ch05', 'ch15'],
      questionLimitByChapter: {
        ch15: 6,
      },
    })

    expect(content.chapters.map((chapter) => chapter.id)).toEqual(['ch05', 'ch15'])
    expect(content.questions.filter((question) => question.chapterId === 'ch05')).toHaveLength(67)
    expect(content.questions.filter((question) => question.chapterId === 'ch15')).toHaveLength(6)
  })

  it(
    'can discover and load authored questions from all Campbell chapters for full testing',
    async () => {
      const { loadStudyContentFromMarkdown } = await import(
        '../../scripts/lib/study-content-from-markdown.mjs'
      )
      const content = await loadStudyContentFromMarkdown({ chapterIds: 'all' })
      const authoredQuestionCount = content.chapters.reduce(
        (count, chapter) => count + chapter.authoredQuestions.length,
        0,
      )

      expect(content.chapters).toHaveLength(56)
      expect(content.chapters.map((chapter) => chapter.id).slice(0, 3)).toEqual([
        'ch01',
        'ch02',
        'ch03',
      ])
      expect(content.chapters.at(-1)?.id).toBe('ch56')
      expect(authoredQuestionCount).toBe(976)
      expect(content.questions.find((question) => question.id === 'ch56-AQ001')).toBeDefined()
    },
    20_000,
  )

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

  it('keeps A/B/C data tables in the prompt when the first column is not a choice header', async () => {
    const { parseQuestionTextMarkdown } = await import('../../scripts/lib/study-content-from-markdown.mjs')
    const parsedQuestion = parseQuestionTextMarkdown(`
### 38. Given population data for phenotypes A, B, and C, what is the relative fitness of Phenotype C?

| Phenotype | Original | 2nd Generation |
| --------- | -------- | -------------- |
| A         | 33       | 105            |
| B         | 17       | 31             |
| C         | 50       | 115            |

- [ ] **A.** 1.10.
- [ ] **B.** 0.85.
- [ ] **C.** 0.75.
- [ ] **D.** 0.72.
- [ ] **E.** 0.57.
`)

    expect(parsedQuestion.promptMarkdown).toContain('| Phenotype | Original | 2nd Generation |')
    expect(parsedQuestion.choices.map((choice) => choice.text)).toEqual(['1.10.', '0.85.', '0.75.', '0.72.', '0.57.'])
  })

  it('keeps ordinary post-choice reference tables in the prompt', async () => {
    const { parseQuestionTextMarkdown } = await import('../../scripts/lib/study-content-from-markdown.mjs')
    const parsedQuestion = parseQuestionTextMarkdown(`
### 6. Which sequence is likely for a channel? See chart below.

- [ ] **A.** ALQQMMDSILDY.
- [ ] **B.** ALILALMWWLLF.
- [ ] **C.** FPPALGGLPFAMG.
- [ ] **D.** LMQKPMDSLPDY.
- [ ] **E.** LKMELAKMILLA.

| Abbreviation | 1 letter abbreviation | Amino acid name |
| ------------ | --------------------- | --------------- |
| Ala          | A                     | Alanine         |
| Gln          | Q                     | Glutamine       |
`)

    expect(parsedQuestion.promptMarkdown).toContain('| Abbreviation | 1 letter abbreviation | Amino acid name |')
    expect(parsedQuestion.choices.at(-1)?.text).toBe('LKMELAKMILLA.')
    expect(parsedQuestion.choices.at(-1)?.markdown).not.toContain('Abbreviation')
  })

  it('keeps individual grouped-question headings out of preceding shared choices', async () => {
    const { parseQuestionTextMarkdown } = await import('../../scripts/lib/study-content-from-markdown.mjs')
    const parsedQuestion = parseQuestionTextMarkdown(`
## Questions 1 and 2. Use these choices.

- [ ] **A.** Actin.
- [ ] **B.** Myosin.

### 1. Which protein binds integrins?
`)

    expect(parsedQuestion.promptMarkdown).toContain('Which protein binds integrins?')
    expect(parsedQuestion.choices.map((choice) => choice.text)).toEqual(['Actin.', 'Myosin.'])
    expect(parsedQuestion.choices.at(-1)?.markdown).not.toContain('integrins')
  })

  it('stops official question text before top-level answer-key or explanation blocks', async () => {
    const repoRoot = await mkdtemp(path.join(tmpdir(), 'biobloom-markdown-loader-'))
    const authoredDirectory = path.join(
      repoRoot,
      'wiki/campbell-12e/ch05-the-structure-and-function-of-large-biological-molecules/authored-questions',
    )
    const questionDirectory = path.join(repoRoot, 'wiki/usabo-open-exam/questions/2099')
    await mkdir(authoredDirectory, { recursive: true })
    await mkdir(questionDirectory, { recursive: true })
    await writeFile(
      path.join(questionDirectory, 'Q50.md'),
      `# 2099-Q50

\`\`\`yaml
question_id: 2099-Q50
answer_key_status: normal
answer_key: B
primary_chapter: ch05
\`\`\`

## Official Question Text

### 50. Which statement is correct?

- [ ] **A.** First option.
- [ ] **B.** Second option.
- [ ] **C.** Third option.
- [ ] **D.** Fourth option.
- [ ] **E.** Fifth option.

# Explanations

Explanation text should not become part of the prompt or choices.

# Answer Key

| Question | Answer |
| -------- | ------ |
| 50       | B      |

## Analysis

### In plain words
Choose the correct statement.

### Core rule
Use the answer key only for grading, not as question text.

### Answer — B
Second option is correct.
`,
    )

    const { loadStudyContentFromMarkdown } = await import('../../scripts/lib/study-content-from-markdown.mjs')
    const content = await loadStudyContentFromMarkdown({ repoRoot, chapterIds: ['ch05'] })
    const question = content.questions.find((candidate) => candidate.id === '2099-Q50')

    expect(question?.choices.map((choice) => choice.text)).toEqual([
      'First option.',
      'Second option.',
      'Third option.',
      'Fourth option.',
      'Fifth option.',
    ])
    expect(question?.choices.at(-1)?.markdown).not.toContain('Answer Key')
    expect(question?.promptMarkdown).not.toContain('Explanations')
    expect(question?.promptMarkdown).not.toContain('Answer Key')
  })

  it('keeps shared grouped-question headings inside official question text', async () => {
    const repoRoot = await mkdtemp(path.join(tmpdir(), 'biobloom-markdown-loader-'))
    const authoredDirectory = path.join(
      repoRoot,
      'wiki/campbell-12e/ch05-the-structure-and-function-of-large-biological-molecules/authored-questions',
    )
    const questionDirectory = path.join(repoRoot, 'wiki/usabo-open-exam/questions/2099')
    await mkdir(authoredDirectory, { recursive: true })
    await mkdir(questionDirectory, { recursive: true })
    await writeFile(
      path.join(questionDirectory, 'Q21.md'),
      `# 2099-Q21

\`\`\`yaml
question_id: 2099-Q21
answer_key_status: normal
answer_key: C
primary_chapter: ch05
\`\`\`

## Official Question Text

## Questions 21 & 22. Shared sea urchin fertilization setup.

### 21. Which treatment still permits fertilization?

- [ ] **A.** First treatment.
- [ ] **B.** Second treatment.
- [ ] **C.** Third treatment.
- [ ] **D.** Fourth treatment.
- [ ] **E.** Fifth treatment.

## Analysis

### In plain words
Pick the treatment that does not block fertilization.

### Core rule
Shared setup belongs to every grouped question.

### Answer — C
Third treatment is correct.
`,
    )

    const { loadStudyContentFromMarkdown } = await import('../../scripts/lib/study-content-from-markdown.mjs')
    const content = await loadStudyContentFromMarkdown({ repoRoot, chapterIds: ['ch05'] })
    const question = content.questions.find((candidate) => candidate.id === '2099-Q21')

    expect(question?.promptMarkdown).toContain('Questions 21 & 22')
    expect(question?.promptMarkdown).toContain('Which treatment still permits fertilization?')
    expect(question?.choices.map((choice) => choice.text)).toEqual([
      'First treatment.',
      'Second treatment.',
      'Third treatment.',
      'Fourth treatment.',
      'Fifth treatment.',
    ])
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

  it('attaches supplemental choice-structure table rows to their matching choices', async () => {
    const { loadStudyContentFromMarkdown } = await import(
      '../../scripts/lib/study-content-from-markdown.mjs'
    )
    const content = await loadStudyContentFromMarkdown()

    const question = content.questions.find((candidate) => candidate.id === '2012-Q03')

    expect(question?.choices.map((choice) => choice.id)).toEqual(['a', 'b', 'c', 'd', 'e'])
    expect(question?.promptMarkdown).not.toContain('| Choice')
    expect(question?.choices[0].markdown).toContain(
      '![A. Isoleucine structure](/api/content-assets/raw/usabo-open-exam/markdown/2012/images/page01_image01.png)',
    )
    expect(question?.choices[4].text).toBe('Serine [Figure: E. Serine structure]')
    expect(question?.choices[4].markdown).toContain(
      '![E. Serine structure](/api/content-assets/raw/usabo-open-exam/markdown/2012/images/page01_image03.png)',
    )
    expect(question?.choices[4].markdown).not.toContain('| A. Isoleucine |')
  })

  it('synthesizes selectable choices for official figure questions whose options live in analysis', async () => {
    const { loadStudyContentFromMarkdown } = await import(
      '../../scripts/lib/study-content-from-markdown.mjs'
    )
    const content = await loadStudyContentFromMarkdown({ chapterIds: ['ch06', 'ch30'] })

    const integrinQuestion = content.questions.find((question) => question.id === '2018-Q01')
    const plantTreeQuestion = content.questions.find((question) => question.id === '2011-Q48')

    expect(integrinQuestion?.choices.map((choice) => `${choice.label}. ${choice.text}`)).toEqual([
      'A. Actin.',
      'B. Myosin.',
      'C. Dynein.',
      'D. Kinesin.',
      'E. Cyclin.',
    ])
    expect(integrinQuestion?.prompt).toContain('Integrins would most likely require firm attachment')
    expect(integrinQuestion?.correctChoiceIds).toEqual(['a'])
    expect(plantTreeQuestion?.choices.map((choice) => choice.text)).toEqual([
      'Choice A',
      'Choice B',
      'Choice C',
      'Choice D',
      'Choice E',
    ])
    expect(plantTreeQuestion?.correctChoiceIds).toEqual(['d'])
  })

  it('excludes official questions that are not ready for one-answer student practice', async () => {
    const { loadStudyContentFromMarkdown } = await import(
      '../../scripts/lib/study-content-from-markdown.mjs'
    )
    const content = await loadStudyContentFromMarkdown({ chapterIds: ['ch06', 'ch24', 'ch51'] })
    const questionIds = content.questions.map((question) => question.id)

    expect(questionIds).not.toContain('2011-Q08')
    expect(questionIds).not.toContain('2008-Q44')
    expect(questionIds).not.toContain('2013-Q33')
  })
})
