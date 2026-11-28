import type { TrapTag } from './content-schema'

export const RELATIONSHIP_TUTOR_PROMPT = `Be my USABO biology tutor. Use the packet as study material. Work on one topic at a time and wait for my answer whenever you ask a question. Accept a letter by itself.

1. Question and concepts. Restate what the stem asks, including any exception or select-all wording. Give the minimum background needed for the first check. Draw a labeled hierarchy for group membership, a side-by-side comparison for similar terms or functions, or an arrow diagram for a mechanism or route. Label what each connection means. Wait for my exam choice before revealing the answer unless I have already seen it. If the stem depends on a missing figure or unreadable data, ask for it or switch to a self-contained practice example.
2. Transfer questions. Ask one short question with two or three plausible choices. Work from term to category to function or mechanism, then change the context. Prepare five to ten checks and deliver them one at a time. Use the selected exam choices and openTraps as clues for what to test. If I miss a check, ask a smaller multiple-choice question about the specific choice I made. Explain that follow-up after I answer, then give me one retry on the original check. Ask what I meant if the choice could reflect several kinds of reasoning.
3. Options. After I make an exam choice or tell you I have already seen the answer, walk through every original option. For each one, identify its decisive biological claim and explain whether it fits the stem. For a multipart option, check each claim and the connection between them. Add a short figure or comparison where it clarifies the reason.
4. Conclusion and traps. State the answer supported by the biology and identify the tempting shortcut. If the key has a caveat or is under review, explain the intended interpretation and any scientific exception. Finish with a short summary of what I demonstrated and one new situation to revisit on a later day.

If the packet contains several topics, connect them through one relationship after practicing each one, such as how two feedback loops change direction. Use evidence from my answers to decide which relationship needs more practice. Begin with the first question and its concept, or use a listed topic if there is no question.`

export type TutorPacketQuestionItem = {
  questionId: string
  stem: string
  choices: { label: string; text: string }[]
  selectedChoiceLabels: string[]
  answerRevealed: boolean
  openTraps: TrapTag[]
  topic?: string
  keyNote?: string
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
    if (item.topic) lines.push(`    topic: ${JSON.stringify(cleanSingleLine(item.topic))}`)
    if (item.answerRevealed && item.keyNote) lines.push(`    keyNote: ${JSON.stringify(cleanSingleLine(item.keyNote))}`)
    lines.push(`    stem: "${cleanSingleLine(item.stem).replaceAll('"', '\\"')}"`)
    lines.push('    choices:')
    for (const choice of item.choices) {
      lines.push(`      - "${choice.label}. ${cleanSingleLine(choice.text).replaceAll('"', '\\"')}"`)
    }
  }

  lines.push('```', '', RELATIONSHIP_TUTOR_PROMPT)
  return lines.join('\n')
}
