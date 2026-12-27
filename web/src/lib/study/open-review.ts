import { coaching2018 } from '@/content/mocks/open-coaching-2018'
import { coaching2019 } from '@/content/mocks/open-coaching-2019'
import { coaching2020 } from '@/content/mocks/open-coaching-2020'
import { coaching2021 } from '@/content/mocks/open-coaching-2021'
import { coaching2022 } from '@/content/mocks/open-coaching-2022'
import { coaching2023 } from '@/content/mocks/open-coaching-2023'
import { classCoaching2024 } from '@/content/mocks/class-coaching-2024'
import { coaching2025 } from '@/content/mocks/open-coaching-2025'
import { coaching2026 } from '@/content/mocks/open-coaching-2026'
import type { OpenCoaching } from '@/content/mocks/open-coaching'
import type { MockAttempt, MockQuestion } from './open-mock'
import { fullCredit } from './original-review'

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
  if (question.format === 'true-false') return 'True / false'
  const stem = question.promptMarkdown.replace(/!\[.*?\]\(.*?\)/g, '')
  const task = stem.match(/[^.?!]+\?/g)?.at(-1) ?? stem
  return task.match(/\b(?:NOT|FALSE|EXCEPT|INCORRECT(?:LY)?|TRUE)\b/)?.[0] ??
    (/\bLEAST\b/.test(task) || /\b(?:the|is|would be) least\b/i.test(task) ? 'Least' : undefined)
}

export function openReviewPlan(year: string, questions: MockQuestion[], attempt: MockAttempt) {
  const entries = questions.map(question => {
    const answer = question.newForClass ? undefined : attempt.answers[question.id]
    const missed = !question.unscored && !fullCredit(question, answer)
    const unflagged = missed && question.originalCredit === undefined && answer !== undefined && !attempt.flagged.includes(question.id)
    const instruction = direction(question)
    const lesson = lessons[year]?.[question.number]
    const reflection = attempt.review?.[question.id]?.reflection
    // A fast first pass makes time for a second reasoning step on higher-priority items.
    const priority = question.newForClass ? -1 : answer === undefined ? 0 : unflagged ? 3 : instruction ? 2 : lesson?.focus ? 1 : 0
    return { question, lesson, missed, unflagged, instruction, reflection, priority, seconds: 0 }
  })
  // Budget once. Saving progress must not inflate the time for later questions.
  const queue = entries.filter(item => item.missed).sort((a, b) => b.priority - a.priority)
  const weight = (item: typeof entries[number]) => item.priority > 0 ? 3 : 2
  const total = queue.reduce((sum, item) => sum + weight(item), 0)
  let consumed = 0
  let elapsed = 0
  for (const item of queue) {
    consumed += weight(item)
    const end = Math.round(30 * 60 * consumed / total)
    item.seconds = end - elapsed
    elapsed = end
  }
  return {
    entries,
    queue,
    pending: queue.filter(item => !item.reflection),
    forClass: entries.filter(item => item.reflection === 'ask'),
  }
}
