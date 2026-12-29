import type { OriginalId } from '@/lib/study/mock-schedule'
import type { MockQuestion, OriginalLesson } from '@/lib/study/open-mock'
import { formA } from './form-a'
import { formB } from './form-b'
import { formC } from './form-c'
import type { Why } from './fresh-item'
import { aWhy } from './why-animal'
import { bWhy } from './why-cell'
import { cWhy } from './why-genetics'
import { freshForm } from './fresh-forms'

export type OriginalItem = [
  area: string,
  promptMarkdown: string,
  options: [string, string, string, string, string],
  key: 'A' | 'B' | 'C' | 'D' | 'E',
  explanation: string,
  lesson: OriginalLesson,
]

const forms: Partial<Record<OriginalId, OriginalItem[]>> = {
  'original-a': formA,
  'original-b': formB,
  'original-c': formC,
}

const context: Partial<Record<OriginalId, Why[]>> = {
  'original-a': aWhy,
  'original-b': bWhy,
  'original-c': cWhy,
}

export function originalQuestions(form: OriginalId): MockQuestion[] {
  return (forms[form] ?? freshForm(form)).map(([area, promptMarkdown, options, key, explanation, lesson], index) => ({
    lesson: {
      ...lesson, area,
      foundation: context[form]?.[index]?.[0],
      bridge: context[form]?.[index]?.[1] ?? lesson.bridge,
    },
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
