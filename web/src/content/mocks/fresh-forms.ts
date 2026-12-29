import type { OriginalId } from '@/lib/study/mock-schedule'
import type { OriginalItem } from './originals'
import type { Contrast, FreshCheck, FreshItem, Why } from './fresh-item'
import { animal, behavior } from './fresh-animal'
import { animalChecks, behaviorChecks } from './fresh-animal-checks'
import { cell, plant } from './fresh-cell'
import { cellChecks, plantChecks } from './fresh-cell-checks'
import { genetics, ecology, systematics } from './fresh-genetics'
import { geneticsChecks, ecologyChecks, systematicsChecks } from './fresh-genetics-checks'
import { animalWhy, behaviorWhy } from './why-animal'
import { animalContrast, behaviorContrast } from './contrast-animal'
import { cellWhy, plantWhy } from './why-cell'
import { cellContrast, plantContrast } from './contrast-cell'
import { geneticsWhy, ecologyWhy, systematicsWhy } from './why-genetics'
import { geneticsContrast, ecologyContrast, systematicsContrast } from './contrast-genetics'

const sections: [string, FreshItem[][], FreshCheck[][], Why[][], Contrast[][]][] = [
  ['Cell biology', cell, cellChecks, cellWhy, cellContrast],
  ['Plant physiology', plant, plantChecks, plantWhy, plantContrast],
  ['Animal physiology', animal, animalChecks, animalWhy, animalContrast],
  ['Behavior', behavior, behaviorChecks, behaviorWhy, behaviorContrast],
  ['Genetics & evolution', genetics, geneticsChecks, geneticsWhy, geneticsContrast],
  ['Ecology', ecology, ecologyChecks, ecologyWhy, ecologyContrast],
  ['Systematics', systematics, systematicsChecks, systematicsWhy, systematicsContrast],
]

// Position is part of a saved answer. Keep form seeds and the number of
// draws per item fixed across devices and independent of wording edits.
export function freshForm(form: OriginalId): OriginalItem[] {
  const index = 'defghijklmno'.indexOf(form.slice(-1))
  let seed = index + 1
  function draw(n: number) {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return (seed >>> 0) % n
  }
  function shuffle<T>(items: T[]) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = draw(i + 1)
      ;[items[i], items[j]] = [items[j]!, items[i]!]
    }
    return items
  }
  const slots = shuffle(Array.from({ length: 50 }, (_, i) => i % 5))
  const questions = sections.flatMap(([area, items, checks, whys, contrasts]) =>
    items[index]!.map(([stem, answer, b, c, d, e, solution], i): OriginalItem => {
      const [followUp, right, wrong, why] = checks[index]![i]!
      const [concept, bridge] = whys[index]![i]!
      const wrongReasons = contrasts[index]![i]!
      const position = slots.pop()!
      const options = shuffle<{ text: string; reason: string | null }>(
        [b, c, d, e].map((text, j) => ({ text, reason: wrongReasons[j]! })),
      )
      options.splice(position, 0, { text: answer, reason: null })
      const key = 'ABCDE'[position] as OriginalItem[3]
      const side = draw(2) as 0 | 1
      return [area, stem, options.map(option => option.text) as OriginalItem[2], key, solution, {
        concept, bridge,
        transfer: [followUp, side ? [wrong, right] : [right, wrong], side, why],
        reasons: options.map(option => option.reason) as OriginalItem[5]['reasons'],
      }]
    }))
  // Alternate between the grouped and mixed topic orders used in recent Opens.
  return index % 2 ? shuffle(questions) : questions
}
