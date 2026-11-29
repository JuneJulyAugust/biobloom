import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import type { ChoiceQuestion } from './content-schema.ts'
import { nextTransferRung, transferReasonPrompt, type TransferAddress, type TransferSet } from './transfer-ladder.ts'

const letter = z.enum(['A', 'B', 'C', 'D', 'E'])
const reference = {
  set_id: z.string().max(100).describe('Exact review/, lab/, or probe/ reference from BioBloom'),
  question_number: z.number().int().positive().describe('One-based authored question number'),
}
const address = { ...reference, follow_up_for: letter.optional().describe('Original distractor letter for a smaller question') }
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
const choiceLetter = (index: number) => String.fromCharCode(65 + index)
const result = (value: Record<string, unknown>) => ({ structuredContent: value, content: [{ type: 'text' as const, text: JSON.stringify(value) }] })
const missing = (message: string) => ({ isError: true, content: [{ type: 'text' as const, text: message }] })
function present(question: ChoiceQuestion) {
  return { prompt: question.prompt, choices: question.choices.map(({ text }, i) => ({ letter: choiceLetter(i), text })) }
}

export function createTransferMcpServer(sets: Map<string, TransferSet>) {
  const server = new McpServer({ name: 'biobloom-transfer-tutor', version: '1.0.0' }, {
    instructions: 'Present one question at a time. Ask which clue supports the learner’s choice before explaining it. For a miss, ask the supplied smaller question and offer a retry. Then use next_transfer_rung for a fresh example based on the learner’s reasoning.',
  })
  function locate({ set_id, question_number, follow_up_for }: TransferAddress & { follow_up_for?: string }) {
    const set = sets.get(set_id)
    const original = set?.questions[question_number - 1]
    return { set, question: follow_up_for ? original?.choices[follow_up_for.charCodeAt(0) - 65]?.followUp : original }
  }
  server.registerTool('get_transfer_question', {
    description: 'Read an authored biology question or the smaller question for a specific distractor. Withholds the key.',
    inputSchema: address, annotations,
  }, async (input) => {
    const { set, question } = locate(input)
    if (!set || !question) return missing('Unknown question or follow-up. Copy its reference from BioBloom.')
    return result({ topic: set.title, questions_in_set: set.questions.length, ...present(question),
      ...(!input.follow_up_for && { reason_prompt: transferReasonPrompt(set, input.question_number) }) })
  })
  server.registerTool('check_transfer_choice', {
    description: 'Check a committed choice. Return its smaller question when available. Reads only the authored curriculum.',
    inputSchema: { ...address, selected_choice: letter }, annotations,
  }, async (input) => {
    const { question } = locate(input)
    const index = input.selected_choice.charCodeAt(0) - 65
    const selected = question?.choices[index]
    if (!question || !selected) return missing('Unknown question, follow-up, or choice letter.')
    const original = sets.get(input.set_id)!.questions[input.question_number - 1]
    const followUp = input.follow_up_for ? undefined : original.choices[index].followUp
    if (followUp) return result({ correct: false, follow_up_for: input.selected_choice, follow_up: present(followUp) })
    return result({ correct: index === question.answerIndex, selected_feedback: selected.feedback,
      correct_choice: choiceLetter(question.answerIndex), explanation: question.choices[question.answerIndex].feedback })
  })
  server.registerTool('next_transfer_rung', {
    description: 'Choose the next unseen question for this round. Repair after a miss, confirm a guess or elimination, or extend a confident correct answer to a related case. Keeps scheduled delayed probes in reserve.',
    inputSchema: { origin_id: reference.set_id, current: z.object(reference), seen: z.array(z.object(reference)).max(32), aim: z.enum(['repair', 'confirm', 'extend']) },
    annotations,
  }, async ({ origin_id, current, seen, aim }) => {
    const next = nextTransferRung(sets, origin_id, current, seen, aim)
    return next ? result(next) : missing('No further related question is available for these references.')
  })
  return server
}
