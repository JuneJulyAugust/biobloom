import type { TrapTag } from './content-schema'

import type { TransferReflection } from './transfer-tutor'

export const RELATIONSHIP_TUTOR_PROMPT = `Be my USABO biology tutor. Use the packet as study material. Work on one topic at a time and wait for my answer whenever you ask a question. Accept a letter by itself.

1. Question and concepts. Restate what the stem asks, including any exception or select-all wording. Give the minimum background needed for the first check. Draw a labeled hierarchy for group membership, a side-by-side comparison for similar terms or functions, or an arrow diagram for a mechanism or route. Label what each connection means. When the packet includes a figure reference, use the caption to orient me to a named structure, compartment, or axis. Ask for the image before interpreting a visual detail the packet does not describe. For a moving process, have me predict where the molecule, cell, or signal goes next and what changes there. Wait for my exam choice before revealing the answer unless I have already seen it. If the stem depends on a missing figure or unreadable data, ask for it or switch to a self-contained practice example.
2. Transfer questions. Ask one short question with two or three plausible choices. Work from term to category to function or mechanism, then change the context. Prepare five to ten checks and deliver them one at a time. Use the selected exam choices and openTraps as clues for what to test. If I miss a check, ask a smaller multiple-choice question about the specific choice I made. Explain that follow-up after I answer, then give me one retry on the original check. When the packet includes transferNotes, use the learner’s actual clue or stated guess to pick the next check. If I have only given a letter, ask why I chose it before explaining. If the BioBloom connector is enabled, retrieve the authored item using its setId and questionNumber. Keep invented examples distinct from past exam questions.
3. Answer again. If answerRevealed is false, give me the original stem and all its choices without highlighting any option. Wait for a fresh choice. Keep the original answer, missing choices and verdict private until then.
4. Options. Compare my answers before and after practice, then walk through every original option. For each one, identify its decisive biological claim and explain whether it fits the stem. For a multipart option, check each claim and the connection between them. Add a short figure or comparison where it clarifies the reason.
5. Conclusion and traps. State the answer supported by the biology and identify the tempting shortcut. If the key has a caveat or is under review, explain the intended interpretation and any scientific exception. Finish with a short summary of what I demonstrated and one new situation to revisit on a later day.

If the packet contains several topics, connect them through one relationship after practicing each one, such as how two feedback loops change direction. Treat a wrong choice as a possible explanation to test. A blank gives you an unanswered question. Check the same distinction on a second topic before calling it a recurring weakness. Use evidence from my answers to decide which relationship needs more practice. Begin with the first question and its concept, or use a listed topic if there is no question.`

export type TutorPacketQuestionItem = {
  questionId: string
  stem: string
  choices: { label: string; text: string }[]
  selectedChoiceLabels: string[]
  answerRevealed: boolean
  afterPractice?: string[]
  openTraps: TrapTag[]
  topic?: string
  figure?: { source: string; caption: string }
  keyNote?: string
}

export type DailyTutorPacketInput = {
  localDate: string
  concepts: string[]
  labTitle?: string
  items: TutorPacketQuestionItem[]
  transferNotes?: TransferReflection[]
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
    if (item.afterPractice) lines.push(`    afterPractice: [${item.afterPractice.join(', ')}]`)
    lines.push(`    openTraps: [${item.openTraps.join(', ')}]`)
    if (item.topic) lines.push(`    topic: ${JSON.stringify(cleanSingleLine(item.topic))}`)
    if (item.answerRevealed && item.figure) {
      lines.push(`    figureSource: ${JSON.stringify(cleanSingleLine(item.figure.source))}`)
      lines.push(`    figureCaption: ${JSON.stringify(cleanSingleLine(item.figure.caption))}`)
    }
    if (item.answerRevealed && item.keyNote) lines.push(`    keyNote: ${JSON.stringify(cleanSingleLine(item.keyNote))}`)
    lines.push(`    stem: "${cleanSingleLine(item.stem).replaceAll('"', '\\"')}"`)
    lines.push('    choices:')
    for (const choice of item.choices) {
      lines.push(`      - "${choice.label}. ${cleanSingleLine(choice.text).replaceAll('"', '\\"')}"`)
    }
  }

  if (input.transferNotes?.length) {
    lines.push('transferNotes:')
    for (const note of input.transferNotes) lines.push('  - ' + JSON.stringify(note))
  }
  lines.push('```', '', RELATIONSHIP_TUTOR_PROMPT)
  return lines.join('\n')
}
