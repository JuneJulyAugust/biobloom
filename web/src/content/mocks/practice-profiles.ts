import type { OriginalId } from '@/lib/study/mock-schedule'
import type { MockQuestion, OriginalLesson } from '@/lib/study/open-mock'
import type { Replacement } from './profile-types'
import { previousOriginal } from './previous-originals'
import { cellFirst } from './profile-cell-first'
import { cellLate } from './profile-cell-late'
import { plants } from './profile-plant'
import { evidence } from './profile-evidence'
import { evolution } from './profile-evolution'
import { mechanisms } from './profile-mechanisms'
import { investigationsAD } from './investigations-ad'
import { investigationsEH } from './investigations-eh'
import { investigationsIL } from './investigations-il'
import { investigationsMO } from './investigations-mo'
import { cellContrasts } from './profile-cell-contrasts'
import { physiologyContrasts } from './profile-physiology-contrasts'
import { evolutionContrasts } from './profile-evolution-contrasts'

// Subject changes refer to the previous edition. The second pass uses the
// resulting printed numbers so a comparison stays with its intended topic.
const subjects: Record<string, Replacement> = { ...cellFirst, ...cellLate, ...plants, ...evolution }
export const investigations: Record<string, Replacement> = { ...investigationsAD, ...investigationsEH, ...investigationsIL, ...investigationsMO }
const contrasts: Record<string, Replacement> = { ...cellContrasts, ...physiologyContrasts, ...evolutionContrasts, ...mechanisms }

// Reuse the letter distribution and transfer sides, never the old reasons.
function substitute(previous: MockQuestion, [area, item, check, why, reasons, plot]: Replacement): MockQuestion {
  const [promptMarkdown, answer, b, c, d, e, explanation] = item
  const [question, right, wrong, rationale] = check
  const [concept, bridge] = why
  const side = previous.lesson!.transfer[2]
  const index = previous.choices.findIndex(choice => choice.id === previous.correctChoiceIds[0])
  const options = [b, c, d, e]
  options.splice(index, 0, answer)
  const feedback: (string | null)[] = [...reasons]
  feedback.splice(index, 0, null)
  return {
    ...previous, promptMarkdown, explanation, plot,
    choices: previous.choices.map(({ id, label }, i) => ({ id, label, markdown: options[i]!, text: options[i]! })),
    lesson: {
      area, concept, bridge, reasons: feedback as OriginalLesson['reasons'],
      transfer: [question, side ? [wrong, right] : [right, wrong], side, rationale],
    },
  }
}

export function practiceProfile(id: OriginalId, previous: MockQuestion[]) {
  const form = id.slice(-1)
  const profile: '2025' | '2026' = 'adfhjln'.includes(form) ? '2025' : '2026'
  const revised = previous.map(q => subjects[q.id] ? substitute(q, subjects[q.id]!) : q)
  if (profile === '2025') {
    // Stable sort preserves the existing order inside each subject.
    const order = Array.from(new Set(previous.map(q => q.lesson!.area)))
    revised.sort((a, b) => order.indexOf(a.lesson!.area) - order.indexOf(b.lesson!.area))
  }
  const questions = revised.map((item, index) => {
    const { id, number } = previous[index]!
    const question = item.id === id ? item : { ...item, id, number }
    const replacement = investigations[id] ?? contrasts[id]
    if (replacement) return substitute(question, replacement)
    const observation = evidence[id]
    return observation ? { ...question, promptMarkdown: observation[0], plot: observation[1] } : question
  })
  return { profile, questions, previousQuestions: previous.map(previousOriginal) }
}
