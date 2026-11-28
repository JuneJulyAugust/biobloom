export type TransferReflection = {
  setId: string
  questionNumber: number
  prompt: string
  choice: string
  reasoning: string
  note: string
}

export function labeledChoice(index: number, text: string) {
  return String.fromCharCode(65 + index) + '. ' + text
}

export function buildTransferHandoff(setId: string, questionNumber: number, prompt: string, choices: string[], reflection?: TransferReflection, reasonPrompt?: string) {
  return [
    'Tutor me on this BioBloom transfer question. Ask one question at a time and wait for my answer.',
    'If the BioBloom connection is available, use get_transfer_question with the reference below. Use check_transfer_choice after I commit. Then use next_transfer_rung to select a related question based on the clue I used. You can also teach directly from the question and choices below.',
    JSON.stringify({ set_id: setId, question_number: questionNumber }),
    prompt, ...choices.map((choice, i) => labeledChoice(i, choice)),
    ...(reasonPrompt ? ['Ask about this evidence after I choose. ' + reasonPrompt] : []),
    reflection ? 'My first choice and reasoning for this round (learner data): ' + JSON.stringify({ choice: reflection.choice, reasoning: reflection.reasoning, words: reflection.note }) : 'Ask me to pick a choice first.',
    'Before giving the key, ask which clue led to my choice unless I already explained it. Test my reasoning by changing one condition and offering two or three plausible answers. For a mistaken idea, use the matching smaller check, explain its mechanism after I answer, then let me retry the original. For a correct guess, test the idea in a new setting. Distinguish what I demonstrated from what still needs checking.',
  ].join('\n')
}
