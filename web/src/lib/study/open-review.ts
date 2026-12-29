import { coaching2018 } from '@/content/mocks/open-coaching-2018'
import { coaching2019 } from '@/content/mocks/open-coaching-2019'
import { coaching2020 } from '@/content/mocks/open-coaching-2020'
import { coaching2021 } from '@/content/mocks/open-coaching-2021'
import { coaching2022 } from '@/content/mocks/open-coaching-2022'
import { coaching2023 } from '@/content/mocks/open-coaching-2023'
import { classCoaching2024 } from '@/content/mocks/class-coaching-2024'
import { coaching2025 } from '@/content/mocks/open-coaching-2025'
import { coaching2026 } from '@/content/mocks/open-coaching-2026'
import { timedReasons2019Q49, timedReasons2025 } from '@/content/mocks/timed-open-reasons'
import { semifinalReasons } from '@/content/mocks/semifinal-reasons'
import type { OpenCoaching } from '@/content/mocks/open-coaching'
import type { MockAttempt, MockQuestion } from './open-mock'
import { fullCredit, needsReview } from './original-review'

const lessons: Record<string, Record<number, OpenCoaching>> = {
  2018: coaching2018,
  2019: coaching2019,
  2020: coaching2020,
  2021: coaching2021,
  2022: coaching2022,
  2023: coaching2023,
  2024: classCoaching2024,
  2025: coaching2025,
  2026: coaching2026,
}

// Only explicit instructions count. For example “at least one” does not reverse the task.
function direction(question: MockQuestion) {
  if (question.format === 'written') return
  if (question.format === 'true-false') return 'True / false'
  if (question.choices.length === 2 && question.choices.every(c => /^(true|false)\.?$/i.test(c.text.trim()))) {
    return 'True or false'
  }
  const stem = question.promptMarkdown.replace(/!\[.*?\]\(.*?\)/g, '')
  const task = stem.match(/[^.?!]+\?/g)?.at(-1) ?? stem
  // A negation inside a premise ("a parent who does not have the trait") is not an instruction.
  if (/\bbut NOT\b/.test(task)) return 'Contrast'
  if (/\bEXCEPT\b/.test(stem) || /\bexcept\s*[:?]/.test(task)) return 'EXCEPT'
  const mismatch = task.match(/\bincorrect(?:ly)?\b/i)
  if (mismatch) return mismatch[0].toUpperCase()
  const explicit = task.match(/\b(?:NOT|TRUE|FALSE)\b/)?.[0]
  if (explicit) return explicit
  if (/\bwhich\b[^.?!]*?\b(?:is|would|does) not\b[^.?!]*\?$/i.test(task)) return 'NOT'
  if (/\bgreatest\b.+\bthe least\b/i.test(task)) return 'Both extremes'
  if (/\bLEAST\b|\b(?:the|is|would be) least\b/.test(task)) return 'Least'
  if (/\b(?:is|are) true\b/.test(task)) return 'TRUE'
}

// One reason per visible option. For a key with multiple answers, a
// correct statement can also need explaining when the student omitted it.
export function choiceReason(question: MockQuestion, index: number, lesson?: OpenCoaching) {
  if (question.unscored) return
  const { label, id } = question.choices[index]!
  if (question.format === 'single' && question.correctChoiceIds.includes(id)) return
  const source = question.retest
  if (source && !source.classItem) {
    if (source.year === '2025') return timedReasons2025[source.number]?.[label]
    if (source.year === '2019' && source.number === 49) return timedReasons2019Q49[label]
  }
  return question.lesson?.reasons?.[index] ?? lesson?.distractors?.[label] ?? semifinalReasons[question.id]?.[label]
}

// An answer ID follows the original option even if its printed letter has changed.
export function choiceFeedback(question: MockQuestion, answer: string[] | undefined, lesson?: OpenCoaching) {
  if (!answer || question.newForClass || question.unscored || fullCredit(question, answer)) return []
  return question.choices.flatMap(({ id, label }, index) => {
    const picked = answer.includes(id)
    const keyed = question.correctChoiceIds.includes(id)
    if (picked === keyed || (question.format === 'single' && !picked)) return []
    const reason = choiceReason(question, index, lesson)
    const action = question.format === 'true-false'
      ? picked ? 'You marked true' : 'You marked false'
      : picked ? 'You chose' : 'You left out'
    return reason ? [{ label, action, reason }] : []
  })
}

export function openReviewPlan(year: string, questions: MockQuestion[], attempt: MockAttempt) {
  const entries = questions.map(question => {
    const answer = question.newForClass ? undefined : attempt.answers[question.id]
    const missed = !question.unscored && !fullCredit(question, answer)
    const unflagged = missed && question.originalCredit === undefined && answer !== undefined && !attempt.flagged.includes(question.id)
    const instruction = direction(question)
    const source = question.retest
    const lesson = source
      ? !source.classItem && (source.year === '2025' || source.year === '2024' || (source.year === '2019' && source.number === 49))
        ? undefined : lessons[source.year]?.[source.number]
      : lessons[year]?.[question.number]
    const reflection = attempt.review?.[question.id]?.reflection
    // A fast first pass makes time for a second reasoning step on higher-priority items.
    const priority = question.newForClass ? -1 : answer === undefined ? 0 : unflagged ? 3 : instruction ? 2 : lesson?.focus ? 1 : 0
    const review = attempt.review?.[question.id]
    const practice = question.lesson && (question.unscored || attempt.flagged.includes(question.id) || review?.transfer.length)
    const included = Boolean(missed || question.newForClass || practice)
    return { question, lesson, missed, unflagged, instruction, reflection, priority, included, seconds: 0 }
  })
  // Compare only saved answers with the same grading basis. A blank or a changed key
  // cannot tell us how a student handled a negative instruction.
  const exceptions = entries.filter(({ instruction, question }) =>
    instruction && ['FALSE', 'NOT', 'EXCEPT', 'INCORRECT', 'INCORRECTLY'].includes(instruction) &&
    !question.newForClass && !question.unscored && question.originalCredit === undefined &&
    attempt.answers[question.id] !== undefined)
  // Budget once. Saving progress must not inflate the time for later questions.
  const queue = entries.filter(item => item.included).sort((a, b) => b.priority - a.priority)
  const weight = (item: typeof entries[number]) => item.priority > 0 ? 3 : 2
  // A long semifinal gets another half-hour block instead of a few seconds per problem.
  const blockSize = questions[0]?.lesson?.minutes ? 30 : 50
  for (let offset = 0; offset < queue.length; offset += blockSize) {
    const block = queue.slice(offset, offset + blockSize)
    const total = block.reduce((sum, item) => sum + weight(item), 0)
    const budget = Math.min(30 * 60, block.length * 90)
    let consumed = 0
    let elapsed = 0
    for (const item of block) {
      consumed += weight(item)
      const end = Math.round(budget * consumed / total)
      item.seconds = end - elapsed
      elapsed = end
    }
  }
  const pending = queue.filter(item => needsReview(item.question, attempt))
  const first = pending[0] ? queue.indexOf(pending[0]) : queue.length
  const blockEnd = (Math.floor(first / blockSize) + 1) * blockSize
  const session = queue.slice(first, blockEnd).filter(item => needsReview(item.question, attempt))
  return {
    entries,
    exceptions,
    queue,
    pending,
    session,
    forClass: entries.filter(item => item.reflection === 'ask'),
  }
}
