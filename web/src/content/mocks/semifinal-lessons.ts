import type { SemifinalLesson } from '@/lib/study/open-mock'
import { review2020 } from './review-2020'
import { review2021 } from './review-2021'
import { review2022 } from './review-2022'
import { review2023 } from './review-2023'
import { review2024 } from './review-2024'
import { review2025 } from './review-2025'

type Review = readonly [worked: string, prompt: string, first: string, second: string, correct: 0 | 1, reason: string, concept: string]

const reviews: Record<number, Record<string, Review>> = {
  2020: review2020, 2021: review2021, 2022: review2022,
  2023: review2023, 2024: review2024, 2025: review2025,
}

// The papers repeat these subject headings in parts A and B. Part C mixes subjects.
// The first animal question in 2025 is unnumbered, so it has its own label.
const cell = 'Cell biology'
const plant = 'Plant biology'
const animal = 'Animal physiology'
const behavior = 'Ethology'
const genetics = 'Genetics and evolution'
const ecology = 'Ecology'
const systematics = 'Biosystematics'
const areas = [cell, plant, animal, behavior, genetics, ecology, systematics]
const starts: Record<number, number[]> = {
  2020: [1, 26, 46, 66, 81, 91, 96],
  2021: [1, 13, 22, 37, 40, 52, 58, 61, 72, 82, 97, 100, 112, 118],
  2022: [1, 13, 22, 37, 41, 52, 58, 61, 73, 86, 100, 103, 113, 118],
  2023: [1, 13, 23, 36, 40, 52, 58, 61, 72, 84, 100, 103, 113, 118],
  2024: [1, 13, 22, 37, 40, 52, 58, 61, 73, 82, 97, 100, 112, 118],
  2025: [1, 13, 22, 36, 39, 51, 57, 60, 67, 72, 82, 84, 91, 94],
}

const individualSubjects: Record<number, Record<string, string>> = {
  2021: { C1: cell, C2: cell, C3: animal, C4: cell, C5: animal, C6: genetics, C7: genetics, C8: ecology },
  2022: {
    121: animal, 122: cell, 123: animal, 124: ecology, 125: ecology, 126: ecology, 127: cell, 128: cell,
    129: cell, 130: cell, 131: plant, 132: plant, 133: plant, 134: systematics,
    135: systematics, '135b': cell, 136: plant, 137: animal,
  },
  2023: { 121: cell, 122: cell, 123: animal, 124: plant, 125: systematics, C1: cell, C2: cell, C3: animal, C4: plant },
  2024: {
    121: plant, 122: cell, 123: animal, 124: systematics, 125: cell,
    C1a: cell, C1b: cell, C2: cell, C3a: animal, C3b: animal, C4: genetics,
  },
  2025: { '21b': animal, C1: animal, C2: cell, C3: 'Microbiology', C4: ecology },
}

function subject(year: number, label: string) {
  const individual = individualSubjects[year]?.[label]
  if (individual) return individual
  const sections = year === 2020 ? [animal, cell, genetics, plant, ecology, behavior, systematics] : areas
  const section = starts[year]!.filter(start => start <= Number(label)).length - 1
  return sections[section % sections.length]!
}

export function semifinalReview(year: number, label: string, minutes: number) {
  const [worked, prompt, first, second, correct, reason, concept] = reviews[year]![label]!
  const lesson: SemifinalLesson = {
    area: subject(year, label), minutes, concept, transfer: [prompt, [first, second], correct, reason],
  }
  return { worked, lesson }
}
