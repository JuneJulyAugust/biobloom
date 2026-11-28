import { conceptLessonFor, type ConceptMap, type GuidedQuestion, type ReviewCorpus } from './content-schema.ts'
import { transferSkills } from './transfer-skills.ts'

export type TransferAddress = { set_id: string; question_number: number }
export type LadderAim = 'repair' | 'confirm' | 'extend'
export type TransferSet = {
  source: string
  title: string
  questions: GuidedQuestion[]
  maps?: ConceptMap[]
  skills: Map<string, number>[]
  linkedLab?: string
}

export function indexTransferSets(corpus: ReviewCorpus) {
  const sets = new Map<string, TransferSet>()
  const levelsBySource = new Map<string, Map<number, Map<string, number>>>()
  for (const [skill, objective] of Object.entries(transferSkills)) {
    for (const [source, numbers] of Object.entries(objective.members)) {
      const items = levelsBySource.get(source) ?? new Map<number, Map<string, number>>()
      numbers.forEach((number, i) => {
        const levels = items.get(number) ?? new Map<string, number>()
        levels.set(skill, numbers.length === 1 ? 0.5 : i / (numbers.length - 1))
        items.set(number, levels)
      })
      levelsBySource.set(source, items)
    }
  }
  function add(id: string, set: Omit<TransferSet, 'skills'>) {
    const levels = levelsBySource.get(set.source)
    sets.set(id, { ...set, skills: set.questions.map((_, i) => levels?.get(i + 1) ?? new Map()) })
  }
  for (const card of corpus.cards) {
    const concept = conceptLessonFor(card, corpus.concepts)
    if (!concept) continue
    add('review/' + card.questionId, {
      source: card.lesson?.practice ? card.questionId : corpus.concepts.assignments[card.questionId] ?? card.diagramSpecId,
      title: concept.title, maps: [concept.map, ...card.lesson?.additionalMaps ?? []], questions: card.lesson?.practice ?? concept.practice,
    })
  }
  for (const lab of corpus.labs) add('lab/' + lab.id, {
    source: lab.id, title: lab.title, maps: lab.model ? [lab.model] : undefined, questions: lab.practice ?? [],
  })
  for (const probe of corpus.transferProbes) add('probe/' + probe.id, {
    source: probe.id, title: 'Delayed transfer', linkedLab: 'lab/' + probe.linkedLabId, questions: [{
      prompt: probe.prompt, relationship: probe.relationship, hint: '',
      choices: probe.choices.map(({ text, explanation }) => ({ text, feedback: explanation })),
      answerIndex: probe.choices.findIndex((choice) => choice.correct),
    }],
  })
  return sets
}

export function transferReasonPrompt(set: TransferSet | undefined, questionNumber: number) {
  const levels = set?.skills[questionNumber - 1]
  const skill = levels && [...levels.keys()].at(-1)
  return skill ? transferSkills[skill].reasonPrompt : 'Which detail in the question supports your choice?'
}

export function nextTransferRung(sets: Map<string, TransferSet>, originId: string, current: TransferAddress, seen: TransferAddress[], aim: LadderAim) {
  const origin = sets.get(originId)
  const active = sets.get(current.set_id)
  const currentQuestion = active?.questions[current.question_number - 1]
  if (!origin || !active || !currentQuestion) return
  const originSkills = new Set(origin.skills.flatMap((levels) => [...levels.keys()]))
  const currentSkills = active.skills[current.question_number - 1]
  const sharedSkills = [...currentSkills.keys()].filter((skill) => originSkills.has(skill))
  if (current.set_id !== originId && !sharedSkills.length && origin.linkedLab !== current.set_id) return
  const usedPrompts = new Set([currentQuestion.prompt, ...seen.map((item) => sets.get(item.set_id)?.questions[item.question_number - 1]?.prompt)])
  const desiredLevel = { repair: 0, confirm: 0.5, extend: 1 }[aim]
  type Candidate = TransferAddress & { skill: string; distance: number; contextRank: number }
  const candidates: Candidate[] = []
  for (const [id, set] of sets) {
    // Several exam cards share a lesson. Switching between aliases adds no new context.
    if (id.startsWith('probe/') || (set.source === origin.source && id !== originId)) continue
    if (set.source === active.source && id !== current.set_id) continue
    set.questions.forEach((question, index) => {
      if (usedPrompts.has(question.prompt)) return
      for (const skill of sharedSkills) {
        const level = set.skills[index].get(skill)
        if (level === undefined) continue
        const otherSource = set.source !== active.source
        candidates.push({ set_id: id, question_number: index + 1, skill, distance: Math.abs(level - desiredLevel),
          contextRank: Number(aim === 'extend' ? !otherSource : id !== originId) })
      }
    })
  }
  candidates.sort((a, b) => a.contextRank - b.contextRank || a.distance - b.distance || a.question_number - b.question_number || a.set_id.localeCompare(b.set_id))
  const next = candidates[0]
  if (next) return { set_id: next.set_id, question_number: next.question_number, topic: next.skill, aim,
    cue: { repair: 'Rebuild the idea', confirm: 'Check your reasoning', extend: 'Apply the idea' }[aim] + ' · ' + next.skill }
  // Some specialist topics have no curated cross-topic bridge. Preserve the lesson’s own sequence there.
  const fallbackId = origin.linkedLab ?? originId
  const fallback = sets.get(fallbackId)
  const index = fallback?.questions.findIndex((question) => !usedPrompts.has(question.prompt)) ?? -1
  if (fallback && index >= 0) return { set_id: fallbackId, question_number: index + 1, topic: fallback.title, aim, cue: 'Continue with ' + fallback.title }
}
