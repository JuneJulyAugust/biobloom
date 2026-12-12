import type { OriginalId } from '@/lib/study/mock-schedule'
import type { MockQuestion, OriginalLesson } from '@/lib/study/open-mock'
import { formA } from './form-a'
import { formB } from './form-b'
import { formC } from './form-c'
import { formD } from './form-d'
import { formE } from './form-e'

export type OriginalItem = [
  area: string,
  promptMarkdown: string,
  options: [string, string, string, string, string],
  key: 'A' | 'B' | 'C' | 'D' | 'E',
  explanation: string,
  lesson: OriginalLesson,
]

const forms: Record<OriginalId, OriginalItem[]> = {
  'original-a': formA,
  'original-b': formB,
  'original-c': formC,
  'original-d': formD,
  'original-e': formE,
}

export function originalQuestions(form: OriginalId): MockQuestion[] {
  return forms[form].map(([area, promptMarkdown, options, key, explanation, lesson], index) => ({
    lesson: { ...lesson, area },
    id: `${form}-Q${String(index + 1).padStart(2, '0')}`,
    number: index + 1,
    format: 'single',
    promptMarkdown,
    choices: options.map((markdown, i) => ({
      id: 'abcde'[i]!, label: 'ABCDE'[i]!, text: markdown, markdown,
    })),
    correctChoiceIds: [key.toLowerCase()],
    hints: [],
    explanation,
  }))
}
