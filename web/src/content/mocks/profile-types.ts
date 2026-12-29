import type { Contrast, FreshCheck, FreshItem, Why } from './fresh-item'

export type EvidencePlot = {
  label: string
  categories: string[]
  series: [name: string, values: number[]][]
}

export type Replacement = [
  area: 'Cell biology' | 'Plant physiology' | 'Animal physiology' | 'Genetics & evolution' | 'Behavior' | 'Ecology' | 'Systematics',
  question: FreshItem,
  check: FreshCheck,
  lesson: Why,
  reasons: Contrast,
  plot?: EvidencePlot,
]
