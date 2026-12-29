import type { PlannedPaper } from './mock-plan'
import { isMockFinished, mockQuestionPoints, type MockAttempts, type MockAttempt, type MockQuestion } from './open-mock'
import { paperForAttempt } from './mock-plan'

const years = ['2018', '2019', '2024', '2025'] as const

// Sattolo's shuffle puts every option in a different slot, including two-option
// items. Only the printed labels change. Stored IDs always follow the text.
function reorder(question: MockQuestion) {
  const choices = [...question.choices]
  let seed = 1
  for (const ch of question.id) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619)
  for (let i = choices.length - 1; i > 0; i--) {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    const j = (seed >>> 0) % i
    ;[choices[i], choices[j]] = [choices[j]!, choices[i]!]
  }
  return choices.map((choice, index) => {
    // Relative references and original A/B instructions stop working after shuffling.
    const markdown = choice.markdown.replace('of the above', 'of the other statements')
      .replace(/^Choice ([A-D])$/, 'Region $1 in the figure')
      .replace(/!\[Choice [A-E]\]/g, '![Molecular structure]')
    return { ...choice, label: question.choices[index]!.label, markdown }
  })
}

export function decemberRetest(papers: PlannedPaper[], attempts: MockAttempts, now: number): MockQuestion[] {
  const result: MockQuestion[] = []
  for (const year of years) {
    const paper = papers.find(p => p.id === year)!
    const attempt = attempts[year]
    if (!paper.playable || !attempt || !isMockFinished(attempt, now, paper.minutes)) return []
    const timed = attempt.edition ? paper.questions : paper.previousQuestions ?? paper.questions
    function add(question: MockQuestion, firstAnswer?: string[]) {
      const { number, choices } = question
      const classItem = !firstAnswer || !!attempt?.edition
      const id = 'dec-retest-Q' + year + (firstAnswer ? 'r' : 'n') + number
      const promptMarkdown = question.promptMarkdown
        .replace(/^## Questions 1 and 2\..*\n+/, '')
        .replace(/^## Questions 7 to 10\..*\n+/, 'Decide whether the statement about the respiratory electron transport chain is true or false.\n\n')
        .replace('which of the above option?', 'which of the following?')
        .replace(/^## Questions 21 & 22\. /, '')
        .replace('Select the letter for the area', 'Select the labeled region in the figure')
      const shuffled = reorder({ ...question, id })
      const retestLabels = Object.fromEntries(shuffled.map(choice => [choice.id, choice.label]))
      result.push({
        ...question, id, printedNumber: undefined, number: result.length + 1, promptMarkdown,
        choices: shuffled, newForClass: undefined,
        retest: { year, number, firstAnswer, sourceChoices: choices, retestLabels, classItem },
      })
    }
    for (const question of timed) {
      const answer = attempt.answers[question.id]
      if (answer && mockQuestionPoints(question, answer) === 0) add(question, answer)
    }
    if (year === '2025') {
      for (const q of paperForAttempt(paper, attempt, now).questions) {
        if (q.newForClass) add(q)
      }
    }
  }
  return result
}

export function retestResults(questions: MockQuestion[], attempt: MockAttempt) {
  return [...years, 'new'].map(group => {
    const items = questions.filter(({ retest }) => (retest!.firstAnswer ? retest!.year : 'new') === group)
    const correct = items.filter(q => mockQuestionPoints(q, attempt.answers[q.id]) === 1).length
    return { group, correct, total: items.length }
  }).filter(item => item.total > 0)
}

// Published explanations use the paper's original letters. Restore them only
// after submission, and show both sets of letters in the review.
export function sourceOrder(question: MockQuestion) {
  if (!question.retest) return question
  return { ...question, choices: question.retest.sourceChoices }
}
