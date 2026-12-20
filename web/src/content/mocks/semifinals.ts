import type { MockQuestion } from '@/lib/study/open-mock'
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

function questions(year: number, entries: SemifinalEntry[]): MockQuestion[] {
  return entries.map((entry, index) => {
    // Keep saved responses aligned across editions, including the unnumbered item after 2025 Q21.
    const question = {
      id: `semi-${year}-Q${entry.label.padStart(2, '0')}`,
      number: index + 1, printedNumber: entry.label, promptMarkdown: entry.prompt, hints: [],
    }
    if (entry.format === 'written') {
      return {
        ...question, format: entry.format, choices: [], correctChoiceIds: [],
        unscored: true, explanation: entry.explanation,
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
      explanation: entry.explanation ?? (format === 'partial-multiple'
        ? 'One mismatch earns 70% and two earn 20%. A blank earns zero.'
        : format === 'true-false' ? 'The score counts both true and false judgments that match the published key.'
          : format === 'multiple' ? 'Full credit requires exactly the choices marked in the published key.' : ''),
    }
  })
}

export const semifinals = {
  'semi-2020': {
    questions: questions(2020, entries2020), minutes: 90,
    notice: 'Select-all questions allow partial credit. One mismatch earns 70% and two earn 20%. Blanks earn zero.',
  },
  'semi-2021': { questions: questions(2021, entries2021), minutes: 120 },
  'semi-2022': { questions: questions(2022, entries2022), minutes: 120 },
  'semi-2023': { questions: questions(2023, entries2023), minutes: 120 },
  'semi-2024': { questions: questions(2024, entries2024), minutes: 120 },
  'semi-2025': {
    questions: questions(2025, entries2025), minutes: 120,
    notice: 'Provisional practice score. The class has no published key. BioBloom suggests answers and excludes 18 disputed items from scoring. True/false groups use the printed partial-credit fractions scaled to two points. The unnumbered question after 21 is labeled 21b.',
  },
}
