import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const webRoot = path.resolve(scriptDirectory, '../..')
const defaultRepoRoot = path.resolve(webRoot, '..')

const chapterSources = {
  ch05: {
    number: 5,
    title: 'The Structure and Function of Large Biological Molecules',
    focus: 'Protein, lipid, carbohydrate, and nucleic acid foundations.',
    authoredDirectory:
      'wiki/campbell-12e/ch05-the-structure-and-function-of-large-biological-molecules/authored-questions',
  },
  ch15: {
    number: 15,
    title: 'The Chromosomal Basis of Inheritance',
    focus: 'Sex linkage, recombination, chromosome alterations, and inheritance patterns.',
    authoredDirectory: 'wiki/campbell-12e/ch15-the-chromosomal-basis-of-inheritance/authored-questions',
  },
}

const officialQuestionTextStopPattern = /^(?:#\s+|##\s+(?:Answer Key|Analysis|Calibration Review)\b)/m

function markdownSection(markdown, heading, options = {}) {
  const pattern = new RegExp(`^## ${escapeRegExp(heading)}\\s*$`, 'm')
  const match = markdown.match(pattern)
  if (!match || match.index === undefined) return ''
  const start = match.index + match[0].length
  const rest = markdown.slice(start)
  const next = rest.search(options.stopPattern ?? /^#{1,2} /m)
  return (next === -1 ? rest : rest.slice(0, next)).trim()
}

function markdownSubsection(markdown, heading) {
  const pattern = new RegExp(`^### ${escapeRegExp(heading)}\\s*$`, 'm')
  const match = markdown.match(pattern)
  if (!match || match.index === undefined) return ''
  const start = match.index + match[0].length
  const rest = markdown.slice(start)
  const next = rest.search(/^#{2,3} /m)
  return (next === -1 ? rest : rest.slice(0, next)).trim()
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function firstParagraph(markdown) {
  const stripped = markdown
    .split('\n')
    .filter((line) => line.trim() && !line.trim().startsWith('- **'))
    .filter((line) => !line.trim().startsWith('**Each option'))
    .join('\n')
    .split(/\n{2,}/)[0]

  return cleanInlineMarkdown(stripped || markdown)
}

function cleanInlineMarkdown(value) {
  return value
    .replace(/!\[([^\]]*)]\(([^)]+)\)/g, (_, alt) => `[Figure: ${alt || 'image'}]`)
    .replace(/\[([^\]]+)]\(([^)]+)\)/g, '$1')
    .replace(/\[\[([^\]]+)]]/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

function cleanAnalysisLine(value) {
  return cleanInlineMarkdown(
    value
      .replace(/^\s*(?:[-*]\s+|\d+\.\s+)/, '')
      .replace(/^#{1,6}\s+/, '')
      .trim(),
  )
}

function analysisLines(markdown) {
  return markdown
    .split('\n')
    .map(cleanAnalysisLine)
    .filter(Boolean)
}

function answerSection(markdown) {
  const headingMatch = markdown.match(/^### Answer\s*[-—]\s*[A-Z+]+\s*$/m)
  if (!headingMatch || headingMatch.index === undefined) return ''

  const rest = markdown.slice(headingMatch.index + headingMatch[0].length)
  const next = rest.search(/^#{2,3} /m)
  return (next === -1 ? rest : rest.slice(0, next)).trim()
}

function answerSummary(markdown) {
  const section = answerSection(markdown)
  const markerIndex = section.search(/^\*\*Each option:\*\*\s*$/m)
  return firstParagraph(markerIndex === -1 ? section : section.slice(0, markerIndex))
}

function optionAnalysisLines(markdown) {
  const section = answerSection(markdown)
  const markerMatch = section.match(/^\*\*Each option:\*\*\s*$/m)
  if (!markerMatch || markerMatch.index === undefined) return []

  return analysisLines(section.slice(markerMatch.index + markerMatch[0].length))
}

function optionChoicesFromAnswerSection(markdown, fallbackNoun) {
  const choices = []
  const seenLabels = new Set()

  for (const match of answerSection(markdown).matchAll(/^-\s+\*\*([A-Z])\.?\s*([^*]*)\*\*/gm)) {
    const label = match[1]
    if (seenLabels.has(label)) continue

    const explicitText = cleanInlineMarkdown(match[2] ?? '')
    const text = explicitText || `${fallbackNoun} ${label}`
    seenLabels.add(label)
    choices.push({
      id: label.toLowerCase(),
      label,
      text,
      markdown: text,
    })
  }

  return choices
}

function parseQuestionAnalysis(markdown) {
  return {
    whatYouNeedToKnow: analysisLines(markdownSubsection(markdown, 'What you need to know')),
    memoryHooks: analysisLines(markdownSubsection(markdown, 'Word roots / memory hooks')),
    tryItYourself: analysisLines(markdownSubsection(markdown, 'Try it yourself')),
    whyThisQuestionIsHard: analysisLines(markdownSubsection(markdown, 'Why this question is hard')),
    reasoningWalkthrough: analysisLines(markdownSubsection(markdown, 'Reasoning walkthrough')),
    optionAnalysis: optionAnalysisLines(markdown),
    gapCheck: analysisLines(markdownSubsection(markdown, 'Gap check')),
  }
}

function titleFromPrompt(questionId, prompt) {
  const compact = cleanInlineMarkdown(prompt)
    .replace(/^(Which|What|When|Where|Why|How)\s+/i, '')
    .replace(/[?.:;]\s.*$/, '')
    .slice(0, 72)
    .trim()

  return compact ? `${questionId}: ${compact}` : questionId
}

function yamlBlock(markdown) {
  return markdown.match(/```yaml\n([\s\S]*?)\n```/)?.[1] ?? ''
}

function scalar(frontMatter, key) {
  return frontMatter.match(new RegExp(`^${escapeRegExp(key)}:\\s*(.+)$`, 'm'))?.[1]?.replace(/^"|"$/g, '').trim() ?? ''
}

function frontMatterBlock(markdown) {
  return markdown.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? yamlBlock(markdown)
}

function conceptsFromFrontMatter(frontMatter, chapterId) {
  const matches = [...frontMatter.matchAll(/-\s+(ch\d+\/[^\s]+)/g)]
    .map((match) => match[1].replace(/[",]$/g, ''))
    .filter((value) => value.startsWith(`${chapterId}/`))

  return [...new Set(matches)]
}

/** @returns {{ prompt: string, promptMarkdown: string, choices: import('../../src/lib/study/types').Choice[] }} */
function parseChoiceBlock(markdown, filePath, repoRoot) {
  const lines = markdown.split('\n')
  const promptLines = []
  const choices = []
  let currentChoice = null

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const rawLine = lines[lineIndex]
    const line = rawLine.trim()
    if (!line) continue

    if (isMarkdownTableLine(line)) {
      const tableBlock = parseMarkdownTableBlock(lines, lineIndex)
      lineIndex = tableBlock.nextIndex - 1

      if (tableBlock.choiceSupplements.length && currentChoice) {
        choices.push(currentChoice)
        currentChoice = null
        appendChoiceSupplements(choices, tableBlock.choiceSupplements, filePath, repoRoot)
      } else if (tableBlock.choices.length) {
        if (currentChoice) choices.push(currentChoice)
        currentChoice = null
        choices.push(...tableBlock.choices.map((choice) => rewriteChoiceMarkdown(choice, filePath, repoRoot)))
      } else {
        if (currentChoice) {
          choices.push(currentChoice)
          currentChoice = null
        }
        promptLines.push(tableBlock.lines.join('\n'))
      }

      continue
    }

    if (/^###\s+\d+\.\s+/.test(line)) {
      if (currentChoice) {
        choices.push(currentChoice)
        currentChoice = null
      }
      promptLines.push(line.replace(/^###\s+\d+\.\s*/, ''))
      continue
    }

    const choiceMatch =
      line.match(/^(?:-\s+\[[ xX]\]\s+)?\*\*([A-H])\.\*\*\s*(.+)$/) ??
      line.match(/^([A-H])\.\s+(.+)$/)

    if (choiceMatch) {
      if (currentChoice) choices.push(currentChoice)
      currentChoice = {
        id: choiceMatch[1].toLowerCase(),
        label: choiceMatch[1],
        text: cleanInlineMarkdown(choiceMatch[2]),
        markdown: rewriteMarkdownAssetLinks(choiceMatch[2], filePath, repoRoot),
      }
      continue
    }

    if (currentChoice) {
      currentChoice.text = cleanInlineMarkdown(`${currentChoice.text} ${line}`)
      currentChoice.markdown = rewriteMarkdownAssetLinks(`${currentChoice.markdown} ${line}`, filePath, repoRoot)
    } else {
      promptLines.push(line.replace(/^###\s+\d+\.\s*/, ''))
    }
  }

  if (currentChoice) choices.push(currentChoice)
  const promptMarkdown = rewriteMarkdownAssetLinks(promptLines.join('\n\n'), filePath, repoRoot)

  return {
    prompt: cleanInlineMarkdown(promptLines.join(' ')),
    promptMarkdown,
    choices,
  }
}

export function parseQuestionTextMarkdown(markdown, options = {}) {
  const repoRoot = options.repoRoot ?? defaultRepoRoot
  const filePath = options.filePath ?? path.join(repoRoot, 'wiki/usabo-open-exam/questions/test/Q00.md')

  return parseChoiceBlock(markdown, filePath, repoRoot)
}

function isMarkdownTableLine(line) {
  return line.startsWith('|') && line.endsWith('|')
}

function parseMarkdownTableBlock(lines, startIndex) {
  const tableLines = []
  let nextIndex = startIndex

  while (nextIndex < lines.length) {
    const line = lines[nextIndex].trim()
    if (!isMarkdownTableLine(line)) break
    tableLines.push(line)
    nextIndex += 1
  }

  const contentRows = tableLines.map(tableCells).filter((row) => !isTableSeparatorRow(row))
  const firstChoiceIndex = contentRows.findIndex((row) => parseChoiceTableCell(row[0])?.label === 'A')
  const candidateRows = firstChoiceIndex === -1 ? [] : contentRows.slice(firstChoiceIndex)
  const headerRow = firstChoiceIndex > 0 ? contentRows[firstChoiceIndex - 1] : []
  const hasChoiceHeader = headerRow[0]?.toLowerCase() === 'choice'
  const usesChoiceNotation = candidateRows.every((row) => parseChoiceTableCell(row[0])?.hasChoiceNotation)
  const isChoiceTable =
    candidateRows.length >= 2 &&
    (hasChoiceHeader || usesChoiceNotation) &&
    candidateRows.every((row, index) => {
      const expectedLabel = String.fromCharCode('A'.charCodeAt(0) + index)
      return parseChoiceTableCell(row[0])?.label === expectedLabel && row.slice(1).some(Boolean)
    })

  if (!isChoiceTable) {
    return { lines: tableLines, choices: [], choiceSupplements: [], nextIndex }
  }

  const choices = candidateRows.map((row) => ({
    id: parseChoiceTableCell(row[0]).label.toLowerCase(),
    label: parseChoiceTableCell(row[0]).label,
    text: cleanInlineMarkdown(choiceTextFromTableRow(row, headerRow)),
    markdown: choiceTextFromTableRow(row, headerRow),
  }))
  const choiceSupplements = candidateRows.map((row) => ({
    id: parseChoiceTableCell(row[0]).label.toLowerCase(),
    markdown: choiceSupplementFromTableRow(row),
  }))

  return { lines: tableLines, choices, choiceSupplements, nextIndex }
}

function rewriteChoiceMarkdown(choice, filePath, repoRoot) {
  return {
    ...choice,
    markdown: rewriteMarkdownAssetLinks(choice.markdown, filePath, repoRoot),
  }
}

function appendChoiceSupplements(choices, supplements, filePath, repoRoot) {
  const choicesById = new Map(choices.map((choice) => [choice.id, choice]))

  for (const supplement of supplements) {
    const choice = choicesById.get(supplement.id)
    if (!choice || !supplement.markdown) continue

    const rewrittenMarkdown = rewriteMarkdownAssetLinks(supplement.markdown, filePath, repoRoot)
    choice.markdown = `${choice.markdown}\n\n${rewrittenMarkdown}`
    choice.text = cleanInlineMarkdown(`${choice.text} ${supplement.markdown}`)
  }
}

function tableCells(line) {
  return line
    .split('|')
    .slice(1, -1)
    .map((cell) => cell.trim())
}

function isTableSeparatorRow(row) {
  return row.every((cell) => cell === '' || /^:?-{3,}:?$/.test(cell))
}

function parseChoiceTableCell(cell = '') {
  const match = cell.trim().match(/^([A-Z])(?:\.\s*(.*))?$/i)
  if (!match) return null

  return {
    label: match[1].toUpperCase(),
    text: match[2]?.trim() ?? '',
    hasChoiceNotation: /^[A-Z]\./i.test(cell.trim()),
  }
}

function choiceTextFromTableRow(row, headerRow) {
  const choiceCell = parseChoiceTableCell(row[0])
  const values = choiceCell?.text ? [choiceCell.text, ...row.slice(1)] : row.slice(1)
  const headers = choiceCell?.text ? ['', ...headerRow.slice(1)] : headerRow.slice(1)

  return values
    .map((value, index) => {
      const header = headers[index]
      return header && value ? `${header}: ${value}` : value
    })
    .filter(Boolean)
    .join(' | ')
}

function choiceSupplementFromTableRow(row) {
  return row.slice(1).filter(Boolean).join('\n\n')
}

function rewriteMarkdownAssetLinks(markdown, filePath, repoRoot) {
  return markdown.replace(/!\[([^\]]*)]\(([^)]+)\)/g, (_match, alt, url) => {
    return `![${alt}](${contentAssetUrl(url, filePath, repoRoot)})`
  })
}

function contentAssetUrl(url, filePath, repoRoot) {
  if (/^(?:https?:|data:|\/)/i.test(url)) return url

  const resolvedPath = path.resolve(path.dirname(filePath), url)
  const relativePath = path.relative(repoRoot, resolvedPath)

  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) return url

  return `/api/content-assets/${relativePath.split(path.sep).map(encodeURIComponent).join('/')}`
}

function parseAnswerIds(answer) {
  return [...answer.toUpperCase().matchAll(/[A-Z]/g)].map((match) => match[0].toLowerCase())
}

function hasPracticeReadyOfficialAnswer(frontMatter) {
  const status = scalar(frontMatter, 'answer_key_status')
  return status === 'normal' || status === 'multi_answer'
}

function parseHints(markdown) {
  const hints = markdown
    .split('\n')
    .map((line) => line.match(/^(?:-\s+|\d+\.\s+\*\*[^*]+\*\*\s*[—-]\s*)(.+)$/)?.[1])
    .filter(Boolean)
    .slice(0, 2)
    .map((body, index) => ({
      title: index === 0 ? 'Orient' : 'Concept',
      body: cleanInlineMarkdown(body),
    }))

  return hints.length
    ? hints
    : [
        { title: 'Orient', body: 'Read the stem and identify the biological rule being tested.' },
        { title: 'Concept', body: 'Eliminate choices that violate that rule before calculating.' },
      ]
}

async function parseAuthoredQuestion(filePath, chapterId, repoRoot) {
  const markdown = await readFile(filePath, 'utf8')
  const frontMatter = yamlBlock(markdown)
  const questionId = scalar(frontMatter, 'question_id')
  const questionSection = markdownSection(markdown, 'Question')
  const parsedQuestion = parseChoiceBlock(questionSection, filePath, repoRoot)
  const answerIds = parseAnswerIds(markdown.match(/^### Answer\s*[-—]\s*([A-Z+]+)/m)?.[1] ?? '')

  validateQuestion(filePath, questionId, parsedQuestion, answerIds, repoRoot)

  return {
    id: questionId,
    kind: 'authored',
    title: titleFromPrompt(questionId, parsedQuestion.prompt),
    prompt: parsedQuestion.prompt,
    promptMarkdown: parsedQuestion.promptMarkdown,
    choices: parsedQuestion.choices,
    correctChoiceIds: answerIds,
    conceptIds: conceptsFromFrontMatter(frontMatter, chapterId),
    difficulty: scalar(frontMatter, 'difficulty') || 'authored',
    hints: parseHints(markdownSubsection(markdown, 'Hints')),
    explanation: {
      plainWords: firstParagraph(markdownSubsection(markdown, 'In plain words')),
      coreRule: firstParagraph(markdownSubsection(markdown, 'Core rule')),
      answer: answerSummary(markdown),
      readMore: conceptsFromFrontMatter(frontMatter, chapterId),
    },
    analysis: parseQuestionAnalysis(markdown),
  }
}

async function parseOfficialQuestion(filePath, chapterId, repoRoot) {
  const markdown = await readFile(filePath, 'utf8')
  const frontMatter = yamlBlock(markdown)
  const questionId = scalar(frontMatter, 'question_id')
  const officialText = markdownSection(markdown, 'Official Question Text', {
    stopPattern: officialQuestionTextStopPattern,
  })
  const answerIds = parseAnswerIds(scalar(frontMatter, 'answer_key'))
  const parsedQuestion = addSyntheticVisualChoices(
    parseChoiceBlock(officialText, filePath, repoRoot),
    markdown,
    answerIds,
  )
  const answerKeyStatus = scalar(frontMatter, 'answer_key_status')

  validateQuestion(filePath, questionId, parsedQuestion, answerIds, repoRoot)

  return {
    id: questionId,
    kind: 'official',
    title: titleFromPrompt(questionId.replace('-', ' '), parsedQuestion.prompt),
    prompt: parsedQuestion.prompt,
    promptMarkdown: parsedQuestion.promptMarkdown,
    choices: parsedQuestion.choices,
    correctChoiceIds: answerIds,
    conceptIds: conceptsFromFrontMatter(frontMatter, chapterId),
    difficulty: answerKeyStatus === 'multi_answer' ? 'USABO multi-answer' : 'USABO',
    hints: parseHints(markdownSubsection(markdown, 'Hints')),
    explanation: {
      plainWords: firstParagraph(markdownSubsection(markdown, 'In plain words')),
      coreRule: firstParagraph(markdownSubsection(markdown, 'Core rule')),
      answer: answerSummary(markdown),
      readMore: conceptsFromFrontMatter(frontMatter, chapterId),
    },
    analysis: parseQuestionAnalysis(markdown),
  }
}

/** @param {ReturnType<typeof parseChoiceBlock>} parsedQuestion */
function addSyntheticVisualChoices(parsedQuestion, markdown, answerIds) {
  const choiceIds = new Set(parsedQuestion.choices.map((choice) => choice.id))
  const needsSyntheticChoices =
    parsedQuestion.choices.length < 2 || answerIds.some((answerId) => !choiceIds.has(answerId))

  if (!needsSyntheticChoices) return parsedQuestion

  const noun = /\barrows?\b/i.test(parsedQuestion.prompt) ? 'Arrow' : 'Choice'
  const choices = optionChoicesFromAnswerSection(markdown, noun)
  if (choices.length < 2) return parsedQuestion

  return {
    ...parsedQuestion,
    choices,
  }
}

function validateQuestion(filePath, questionId, parsedQuestion, answerIds, repoRoot) {
  const relativePath = path.relative(repoRoot, filePath)

  if (!questionId) throw new Error(`${relativePath}: missing question_id`)
  if (!parsedQuestion.prompt) throw new Error(`${relativePath}: missing prompt`)
  if (parsedQuestion.choices.length < 2) throw new Error(`${relativePath}: expected at least two choices`)
  if (!answerIds.length) throw new Error(`${relativePath}: missing answer key`)

  const choiceIds = new Set(parsedQuestion.choices.map((choice) => choice.id))
  if (choiceIds.size !== parsedQuestion.choices.length) {
    throw new Error(`${relativePath}: duplicate parsed choice id`)
  }

  for (const answerId of answerIds) {
    if (!choiceIds.has(answerId)) {
      throw new Error(`${relativePath}: answer ${answerId} does not match a parsed choice`)
    }
  }
}

async function authoredQuestionsForChapter(chapterId, repoRoot, sources) {
  const chapter = sources[chapterId]
  const directory = path.join(repoRoot, chapter.authoredDirectory)
  const files = (await readdir(directory))
    .filter((file) => /^Q\d+\.md$/.test(file))
    .sort()
    .map((file) => path.join(directory, file))

  return Promise.all(files.map((file) => parseAuthoredQuestion(file, chapterId, repoRoot)))
}

async function officialQuestionsForChapter(chapterId, repoRoot) {
  const questionRoot = path.join(repoRoot, 'wiki/usabo-open-exam/questions')
  const yearDirectories = (await readdir(questionRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
  const parsedQuestions = []

  for (const year of yearDirectories) {
    const yearDirectory = path.join(questionRoot, year)
    const files = (await readdir(yearDirectory))
      .filter((file) => /^Q\d+\.md$/.test(file))
      .sort((left, right) => questionNumber(left) - questionNumber(right))

    for (const file of files) {
      const filePath = path.join(yearDirectory, file)
      const frontMatter = yamlBlock(await readFile(filePath, 'utf8'))
      if (scalar(frontMatter, 'primary_chapter') === chapterId && hasPracticeReadyOfficialAnswer(frontMatter)) {
        parsedQuestions.push(await parseOfficialQuestion(filePath, chapterId, repoRoot))
      }
    }
  }

  return parsedQuestions
}

function questionNumber(fileName) {
  return Number(fileName.match(/\d+/)?.[0] ?? 0)
}

export async function discoverChapterSources(repoRoot = defaultRepoRoot) {
  const campbellRoot = path.join(repoRoot, 'wiki/campbell-12e')
  const entries = await readdir(campbellRoot, { withFileTypes: true })
  const sources = []

  for (const entry of entries) {
    if (!entry.isDirectory()) continue

    const match = entry.name.match(/^ch(\d{2})-/)
    if (!match) continue

    const chapterId = `ch${match[1]}`
    const chapterDirectory = path.join(campbellRoot, entry.name)
    const authoredDirectory = path.join(chapterDirectory, 'authored-questions')

    try {
      await readdir(authoredDirectory)
    } catch {
      continue
    }

    const indexMarkdown = await readChapterIndexMarkdown(chapterDirectory)
    sources.push([
      chapterId,
      {
        number: Number(match[1]),
        title: chapterTitleFromIndex(indexMarkdown, Number(match[1]), entry.name),
        focus: chapterFocusFromIndex(indexMarkdown),
        authoredDirectory: path.relative(repoRoot, authoredDirectory),
      },
    ])
  }

  return Object.fromEntries(sources.sort((left, right) => left[1].number - right[1].number))
}

async function readChapterIndexMarkdown(chapterDirectory) {
  try {
    return await readFile(path.join(chapterDirectory, 'index.md'), 'utf8')
  } catch {
    return ''
  }
}

function chapterTitleFromIndex(markdown, number, fallbackName) {
  const rawTitle =
    scalar(frontMatterBlock(markdown), 'title') ||
    markdown.match(/^#\s+(.+)$/m)?.[1] ||
    fallbackName.replace(/^ch\d+-/, '').replace(/-/g, ' ')
  const title = cleanInlineMarkdown(rawTitle)
    .replace(new RegExp(`^Chapter\\s+${number}\\s+[-\\u2013\\u2014:]\\s*`, 'i'), '')
    .trim()

  return title || cleanInlineMarkdown(rawTitle)
}

function chapterFocusFromIndex(markdown) {
  const body = markdown
    .replace(/^---\n[\s\S]*?\n---\s*/, '')
    .replace(/^#\s+.+\n/, '')
    .split(/\n##\s+/)[0]
  const firstParagraphText = body
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .find(Boolean)

  return cleanInlineMarkdown(firstParagraphText ?? '')
}

function stripFrontMatter(markdown) {
  return markdown.replace(/^---\n[\s\S]*?\n---\s*/, '').trim()
}

function documentTitle(frontMatter, body, fallback) {
  return cleanInlineMarkdown(scalar(frontMatter, 'title') || body.match(/^#\s+(.+)$/m)?.[1] || fallback)
}

function summaryFromMarkdown(body) {
  const coreIdea = markdownSection(body, 'Core Idea')
  const source = coreIdea || body
  const paragraph = source
    .split(/\n{2,}/)
    .map((candidate) =>
      candidate
        .split('\n')
        .filter((line) => !line.trim().startsWith('#'))
        .join('\n')
        .trim(),
    )
    .find(Boolean)

  return firstParagraph(paragraph ?? '')
}

function titleFromSlug(slug) {
  return slug
    .replace(/\.md$/, '')
    .split('/')
    .at(-1)
    .replace(/-/g, ' ')
}

function guideUrl(chapterId, guideId, fragment) {
  const anchor = fragment ? `#${encodeURIComponent(fragment)}` : ''
  return `/?chapter=${encodeURIComponent(chapterId)}&guide=${encodeURIComponent(guideId)}${anchor}`
}

function wikiLinkTarget(chapterId, rawTarget) {
  const [rawPath, fragment] = rawTarget.trim().replace(/^\.\//, '').split('#')
  const normalizedPath = rawPath.replace(/^(\.\.\/)+/, '')

  if (normalizedPath.startsWith('figures/')) {
    return {
      href: '',
      label: titleFromSlug(normalizedPath),
    }
  }

  if (normalizedPath === 'essentials' || normalizedPath === 'misconceptions') {
    return {
      href: guideUrl(chapterId, `${chapterId}/${normalizedPath}`, fragment),
      label: titleFromSlug(normalizedPath),
    }
  }

  const conceptSlug = normalizedPath.startsWith('concepts/')
    ? normalizedPath.replace(/^concepts\//, '')
    : normalizedPath

  return {
    href: guideUrl(chapterId, `${chapterId}/${conceptSlug}`, fragment),
    label: titleFromSlug(conceptSlug),
  }
}

function rewriteWikiLinks(markdown, chapterId) {
  return markdown.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?]]/g, (_match, target, explicitLabel) => {
    const link = wikiLinkTarget(chapterId, target)
    const label = explicitLabel?.trim() || link.label

    return link.href ? `[${label}](${link.href})` : label
  })
}

async function parseChapterDocument(filePath, chapterId, kind, fallbackTitle, position) {
  const markdown = await readFile(filePath, 'utf8')
  const frontMatter = frontMatterBlock(markdown)
  const body = rewriteWikiLinks(stripFrontMatter(markdown), chapterId)
  const rawId = kind === 'concept'
    ? scalar(frontMatter, 'id') || path.basename(filePath, '.md')
    : kind

  return {
    id: `${chapterId}/${rawId}`,
    kind,
    title: documentTitle(frontMatter, body, fallbackTitle),
    summary: summaryFromMarkdown(body),
    markdown: body,
    position,
  }
}

async function parseOptionalChapterDocument(filePath, chapterId, kind, fallbackTitle, position) {
  try {
    return await parseChapterDocument(filePath, chapterId, kind, fallbackTitle, position)
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error

    return {
      id: `${chapterId}/${kind}`,
      kind,
      title: fallbackTitle,
      summary: '',
      markdown: '',
      position,
    }
  }
}

async function parseChapterStudyGuide(chapterDirectory, chapterId) {
  const conceptsDirectory = path.join(chapterDirectory, 'concepts')
  let conceptFiles = []

  try {
    conceptFiles = (await readdir(conceptsDirectory))
      .filter((file) => file.endsWith('.md'))
      .sort()
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error
  }

  return {
    essentials: await parseOptionalChapterDocument(
      path.join(chapterDirectory, 'essentials.md'),
      chapterId,
      'essentials',
      'Essentials',
      1,
    ),
    concepts: await Promise.all(
      conceptFiles.map((file, index) =>
        parseChapterDocument(
          path.join(conceptsDirectory, file),
          chapterId,
          'concept',
          file.replace(/-/g, ' ').replace(/\.md$/, ''),
          index + 1,
        ),
      ),
    ),
    misconceptions: await parseOptionalChapterDocument(
      path.join(chapterDirectory, 'misconceptions.md'),
      chapterId,
      'misconceptions',
      'Misconceptions',
      1,
    ),
  }
}

async function chapterSourcesForOptions(repoRoot, chapterIds) {
  if (chapterIds === 'all') return discoverChapterSources(repoRoot)
  if (Array.isArray(chapterIds) && chapterIds.some((chapterId) => !chapterSources[chapterId])) {
    return { ...chapterSources, ...(await discoverChapterSources(repoRoot)) }
  }

  return chapterSources
}

export async function loadStudyContentFromMarkdown(options = {}) {
  const repoRoot = options.repoRoot ?? defaultRepoRoot
  const sources = await chapterSourcesForOptions(repoRoot, options.chapterIds)
  const chapterIds = options.chapterIds === 'all'
    ? Object.keys(sources)
    : options.chapterIds ?? Object.keys(chapterSources)
  const questionLimitPerChapter = options.questionLimitPerChapter
  const questionLimitByChapter = options.questionLimitByChapter ?? {}
  const chapters = []
  const questions = []

  for (const chapterId of chapterIds) {
    const source = sources[chapterId]
    if (!source) throw new Error(`Unknown chapter: ${chapterId}`)
    const questionLimit = questionLimitByChapter[chapterId] ?? questionLimitPerChapter
    const chapterDirectory = path.dirname(path.join(repoRoot, source.authoredDirectory))

    const authoredQuestions = await authoredQuestionsForChapter(chapterId, repoRoot, sources)
    const officialQuestions = await officialQuestionsForChapter(chapterId, repoRoot)
    const studyGuide = await parseChapterStudyGuide(chapterDirectory, chapterId)
    const chapterQuestions = [...authoredQuestions, ...officialQuestions]
      .slice(0, questionLimit)
      .map((question, index) => ({
        ...question,
        chapterId,
        sourceOrder: index + 1,
      }))
    const visibleAuthoredQuestions = chapterQuestions.filter((question) => question.kind === 'authored')
    const visibleOfficialQuestions = chapterQuestions.filter((question) => question.kind === 'official')

    chapters.push({
      id: chapterId,
      number: source.number,
      title: source.title,
      focus: source.focus,
      studyGuide,
      authoredQuestions: visibleAuthoredQuestions,
      officialQuestions: visibleOfficialQuestions,
    })
    questions.push(...chapterQuestions)
  }

  return { chapters, questions }
}
