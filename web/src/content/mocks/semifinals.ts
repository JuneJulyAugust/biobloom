import { semifinalMinutes, type MockQuestion } from '@/lib/study/open-mock'
import { semifinalReview } from './semifinal-lessons'
import { entries2020 } from './semifinal-2020'
import { entries2021 } from './semifinal-2021'
import { entries2022 } from './semifinal-2022'
import { entries2023 } from './semifinal-2023'
import { entries2024 } from './semifinal-2024'
import { entries2025 } from './semifinal-2025'

// Questions and illustrations are from the Center for Excellence in Education's
// 2020–2025 USABO Semifinal exams listed in the SpringLight class schedule.
// Objective keys through 2024 follow the published keys. The 2025 key is BioBloom's.
export type SemifinalEntry = { label: string; prompt: string } & (
  | { format: 'written'; explanation: string }
  | {
      format: Exclude<MockQuestion['format'], 'written'>
      points: number
      choices: string[]
      // Lowercase letters in printed order. For grouped statements these are the true ones.
      key: string
      unscored?: true
      explanation?: string
    }
)

function statementRubric(year: number, count: number, points: number) {
  if (year === 2021) return count === 5 ? [0, 1, 2, 3, 4, 5] : [0, 0, 1, 3, 5]
  return [0, 0, 0.2, 0.6, 1].map(fraction => fraction * points)
}

function paper(year: number, entries: SemifinalEntry[]) {
  const minutes = semifinalMinutes(year)
  const questions = entries.map((entry, index): MockQuestion => {
    const { lesson, worked } = semifinalReview(year, entry.label, minutes)
    // Keep saved responses aligned across editions, including the unnumbered item after 2025 Q21.
    const question = {
      id: `semi-${year}-Q${entry.label.padStart(2, '0')}`,
      number: index + 1, printedNumber: entry.label, lesson, promptMarkdown: entry.prompt, hints: [],
    }
    if (entry.format === 'written') {
      return {
        ...question, format: entry.format, choices: [], correctChoiceIds: [],
        unscored: true, explanation: entry.explanation + '\n\n' + worked,
      }
    }

    const { format, points, choices, key, unscored } = entry
    return {
      ...question, format, points, unscored,
      choices: choices.map((text, i) => {
        const id = 'abcde'[i]!
        // A standalone number like "2." would otherwise render as an empty ordered list.
        const markdown = text.replace(/^(\d+)\.$/, '$1\\.')
        return { id, label: id.toUpperCase(), markdown, text }
      }),
      correctChoiceIds: [...key],
      pointsByCorrectCount: format === 'true-false' ? statementRubric(year, choices.length, points) : undefined,
      explanation: entry.explanation ? entry.explanation + '\n\n' + worked : worked,
    }
  })
  return { minutes, questions }
}

export const semifinals = {
  'semi-2020': {
    ...paper(2020, entries2020),
    notice: 'Select-all questions allow partial credit. One mismatch earns 70% and two earn 20%. Blanks earn zero.',
  },
  'semi-2021': paper(2021, entries2021),
  'semi-2022': paper(2022, entries2022),
  'semi-2023': paper(2023, entries2023),
  'semi-2024': paper(2024, entries2024),
  'semi-2025': {
    ...paper(2025, entries2025),
    notice: 'Provisional practice score. The class has no published key. BioBloom suggests answers and excludes 20 disputed items from scoring. True/false groups use the printed partial-credit fractions scaled to two points. The unnumbered question after 21 is labeled 21b.',
  },
}
