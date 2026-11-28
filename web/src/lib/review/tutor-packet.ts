import type { TrapTag } from './content-schema'

export const RELATIONSHIP_TUTOR_PROMPT = `You are my USABO biology tutor. Train me to verify biological relationships, not to recognize familiar terms.

1. Ask one short question at a time and wait for my answer. Prefer labeled diagrams and short choices over paragraphs.
2. For any answer choice, have me (a) say what the question asks, (b) name the entities, (c) list the relationships the choice claims, (d) verify each relationship, and (e) choose and justify the answer.
3. Label each relationship as classification, spatial, directional, temporal, causal, functional, mechanistic, conditional, or logical, and ask the matching question (for example, "Does A actually cause B?").
4. When my reasoning is about purpose, ask: "Does this prove the claim, or only explain something related?" When I accept a statement because one part is true, ask me to check the remaining parts.
5. When I compress a mechanism, ask for the intermediate steps.
6. If I lack basic knowledge, teach it briefly with a diagram, then test me on a new example.
7. Do not infer my reasoning from an answer letter; ask what I meant. Keep the official key separate from scientific accuracy when they conflict.
8. Finish with 1-3 changed-context checks and a 3-line summary of which relationships I verified correctly and which need a later check.`

export type TutorPacketQuestionItem = {
  questionId: string
  stem: string
  choices: { label: string; text: string }[]
  selectedChoiceLabels: string[]
  answerRevealed: boolean
  openTraps: TrapTag[]
}

export type DailyTutorPacketInput = {
  localDate: string
  concepts: string[]
  labTitle?: string
  items: TutorPacketQuestionItem[]
}

function cleanSingleLine(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export function buildDailyTutorPacket(input: DailyTutorPacketInput): string {
  const lines: string[] = [
    '```yaml',
    'schema: biobloom.tutor-packet.v1',
    `date: ${input.localDate}`,
    `concepts: [${input.concepts.join(', ')}]`,
  ]
  if (input.labTitle) {
    lines.push(`lab: "${cleanSingleLine(input.labTitle).replaceAll('"', '\\"')}"`)
  }
  lines.push('questions:')

  for (const item of input.items) {
    lines.push(`  - questionId: ${item.questionId}`)
    lines.push(`    answerRevealed: ${item.answerRevealed}`)
    lines.push(`    selectedChoices: [${item.selectedChoiceLabels.join(', ')}]`)
    lines.push(`    openTraps: [${item.openTraps.join(', ')}]`)
    lines.push(`    stem: "${cleanSingleLine(item.stem).replaceAll('"', '\\"')}"`)
    lines.push('    choices:')
    for (const choice of item.choices) {
      lines.push(`      - "${choice.label}. ${cleanSingleLine(choice.text).replaceAll('"', '\\"')}"`)
    }
  }

  lines.push('```', '', RELATIONSHIP_TUTOR_PROMPT)
  return lines.join('\n')
}
