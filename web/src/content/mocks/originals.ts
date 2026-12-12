import type { MockQuestion } from '@/lib/study/open-mock'
import { formA } from './form-a'
import { formB } from './form-b'

export type OriginalItem = [
  area: string,
  promptMarkdown: string,
  options: [string, string, string, string, string],
  key: 'A' | 'B' | 'C' | 'D' | 'E',
  explanation: string,
]

export function originalQuestions(form: 'original-a' | 'original-b'): MockQuestion[] {
  const items = form === 'original-a' ? formA : formB
  return items.map(([area, promptMarkdown, options, key, explanation], index) => ({
    id: `${form}-Q${String(index + 1).padStart(2, '0')}`,
    number: index + 1,
    format: 'single',
    promptMarkdown,
    choices: options.map((markdown, i) => ({
      id: 'abcde'[i]!, label: 'ABCDE'[i]!, text: markdown, markdown,
    })),
    correctChoiceIds: [key.toLowerCase()],
    hints: [],
    explanation: `**${area}**\n\n${explanation}`,
  }))
}
