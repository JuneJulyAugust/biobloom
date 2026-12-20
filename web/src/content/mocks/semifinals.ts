import type { MockQuestion } from '@/lib/study/open-mock'
import { semifinal2020, semifinal2020Key, semifinal2020Paper } from './semifinal-2020'
import { entries2021 } from './semifinal-2021'
import { entries2022 } from './semifinal-2022'
import { entries2023 } from './semifinal-2023'
import { entries2024 } from './semifinal-2024'
import { entries2025 } from './semifinal-2025'

export type SemifinalEntry = [
  page: number, points: number, format: 'single' | 'multiple' | 'true-false',
  key: string | null, optionCount: number,
]

export type SemifinalSource = {
  papers: string[]
  key?: string
  written?: string
  writtenKey?: string
}

const files = 'https://usabo-trc.org/sites/default/files/'

// Start on the shared figure or passage when it precedes the printed question.
const passageStart: Record<number, Record<number, number>> = {
  2021: { 93: 28 },
  2022: { 64: 19, 65: 19, 66: 19, 67: 19, 105: 39, 106: 39, 107: 39 },
  2023: { 70: 23 },
  2024: { 76: 34, 83: 41, 115: 61, 116: 61, 117: 61 },
  2025: { 7: 2, 8: 2 },
}

// Use the class links directly. Adobe's underlying download URLs expire.
export const semifinals = {
  'semi-2020': {
    papers: [semifinal2020Paper],
    key: semifinal2020Key,
    questions: semifinal2020,
    minutes: 90,
  },
  'semi-2021': {
    papers: ['https://acrobat.adobe.com/id/urn:aaid:sc:US:88056722-6283-49fd-843b-f0fbb8160a9d'],
    key: 'https://acrobat.adobe.com/id/urn:aaid:sc:US:81513342-3e66-4fd9-a80f-4f9fe4336f49',
    questions: answerSheet(2021, entries2021),
    minutes: 120,
    written: 'Part C, questions 5–8 on pages 44–49',
    writtenKey: 'Check the remaining 45 points with the rubric on pages 5–7 of the key.',
  },
  'semi-2022': {
    papers: [files + '2022%20USABO%20SF%20doc.pdf'],
    key: files + '2022%20SF%20Key%20doc.pdf',
    questions: answerSheet(2022, entries2022),
    minutes: 120,
    written: 'Short answers on pages 55–59',
  },
  'semi-2023': {
    papers: [files + '2023_USABO_SF_Part_1.pdf', files + '2023_USABO_SF_Part_2.pdf'],
    key: files + '2023%20USABO%20SF%20Key%20doc.pdf',
    questions: answerSheet(2023, entries2023),
    minutes: 120,
    written: 'Written responses in file 2, starting on PDF page 16 (printed page 51)',
  },
  'semi-2024': {
    papers: [files + '2024%20USABO%20SF%20shared.pdf'],
    key: files + '2024%20SF%20Key%20docs.pdf',
    questions: answerSheet(2024, entries2024),
    minutes: 120,
    written: 'Written responses on pages 68–78',
  },
  'semi-2025': {
    papers: [files + '2025_USABO_SF_Part_1.pdf', files + '2025_USABO_SF_Part_2.pdf'],
    questions: answerSheet(2025, entries2025),
    minutes: 120,
    written: 'Part C in file 2, starting on PDF page 16 (printed page 40)',
  },
} satisfies Record<string, SemifinalSource & { questions: MockQuestion[]; minutes: number }>

function answerSheet(year: number, entries: SemifinalEntry[]): MockQuestion[] {
  return entries.map(([page, points, format, key, count], index) => {
    const number = index + 1
    // The unnumbered Figure 22 question sits between printed Q21 and Q22.
    const printedNumber = year === 2025 && number >= 22 ? number === 22 ? '21b' : String(number - 1)
      : year === 2021 && number > 120 ? 'C' + (number - 120) : String(number)
    const label = printedNumber === '21b' ? 'Unnumbered question under Figure 22'
      : printedNumber.startsWith('C') ? 'Part C, question ' + (number - 120) : 'Question ' + printedNumber
    const offset = year === 2023 && number >= 102 ? 35 : year === 2025 && Number(printedNumber) >= 62 ? 24 : 0
    const start = passageStart[year]?.[number] ?? page
    const location = offset ? `File 2 · PDF page ${page} (printed page ${page + offset})`
      : year === 2023 || year === 2025 ? `File 1 · PDF page ${page}` : `Page ${page}`
    const group = format === 'true-false'
    const rubric = year === 2021 ? count === 5 ? [0, 1, 2, 3, 4, 5] : [0, 0, 1, 3, 5] : [0, 0, 0.2, 0.6, 1]
    const letters = 'abcde'.slice(0, count)
    const disputed = year === 2022 && number === 41
    const continuation = year === 2023 && number === 101
    return {
      id: `semi-${year}-Q${printedNumber.padStart(2, '0')}`,
      number, format, points,
      sheet: { page: start, part: offset ? 2 : 1, printedNumber, continuation },
      promptMarkdown: `**${location}** · ${label}`
        + (key ? ` · ${points} ${points === 1 ? 'point' : 'points'}` : '')
        + (start < page ? `. Read the shared material on page ${start} first.` : '')
        + (continuation ? '. Continue in file 2 on PDF page 1 for the table and answer choices.' : ''),
      choices: [...letters].map((id, i) => ({
        id, label: id.toUpperCase(), text: '',
        markdown: group ? `Statement ${i + 1}` : '',
      })),
      correctChoiceIds: [...(key ?? '')],
      ...(key === null ? { unscored: true as const } : group ? { pointsByCorrectCount: rubric } : {}),
      hints: [],
      explanation: key === null ? 'Use your instructor’s key to check this response.'
        : disputed ? 'The published key marks C with an asterisk. Check the intended interpretation in class.'
          : group ? 'Compare each statement in order. Credit depends on the number of matching judgments.'
            : format === 'multiple' ? 'Practice credit requires the complete set of marked answers.'
              : 'Compare your choice with the answer marked in the class key.',
    }
  })
}
