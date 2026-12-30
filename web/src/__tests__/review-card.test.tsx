import { act, render, renderHook, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { DecemberReviewWorkspace } from '@/components/december-review/december-review-workspace'
import { ReviewDrafts } from '@/components/december-review/review-drafts'
import { GuidedPractice } from '@/components/december-review/guided-practice'
import { TransferNotebook } from '@/components/december-review/transfer-reason'
import { TransferProbeCard } from '@/components/december-review/transfer-probe-card'
import { GuidedLabPlayer } from '@/components/december-review/guided-lab-player'
import { useLabSound } from '@/components/december-review/lab-sound'
import { ReviewQuestionCard } from '@/components/december-review/review-card'
import { VerifyMode, verifyTargetChoiceId } from '@/components/december-review/verify-mode'
import circulationCards from '@/content/review/cards/batch-03-ch42-circulation.json'
import immuneCards from '@/content/review/cards/batch-01-ch43-immune.json'
import conceptData from '@/content/review/concept-lessons.json'
import inflammationLab from '@/content/review/labs/lab-acute-inflammation.json'
import complementLab from '@/content/review/labs/lab-complement-antibodies.json'
import { conceptLessonFor, labTitleWithNumber, type ConceptCatalog, type GuidedLab, type ReviewCard, type ReviewCorpus, type TransferProbe } from '@/lib/review/content-schema'
import { createLabRun, type LabRunState } from '@/lib/review/lab-engine'
import type { HistoricalAttempt } from '@/lib/review/postgres-review'
import { fetchReviewCorpus, fetchReviewSnapshot, postReviewEvent, postReviewSession } from '@/lib/review/review-client'
import { decemberDayPlan, type DailyDeck } from '@/lib/review/scheduler'
import { ch05AuthoredQuestions } from '@/lib/study/generated-question-fixtures'
import { mockChapters } from '@/lib/study/mock-data'
import type { StudyQuestion } from '@/lib/study/types'

vi.mock('@/lib/review/review-client', () => ({
  fetchReviewCorpus: vi.fn(), fetchReviewSnapshot: vi.fn(), postReviewEvent: vi.fn(), postReviewSession: vi.fn(),
}))

const card = (immuneCards as ReviewCard[]).find((entry) => entry.questionId === '2022-Q27')!
const concepts = conceptData as ConceptCatalog

const question = {
  ...ch05AuthoredQuestions[0],
  id: card.questionId,
  kind: 'official',
  title: card.questionId,
  explanation: { ...ch05AuthoredQuestions[0].explanation, answer: 'B is the first event.' },
  prompt: 'Which molecular event will most likely occur?',
  promptMarkdown: 'Which molecular event will most likely occur?',
  choices: card.options.map((option) => ({
    id: option.choiceId,
    label: option.choiceId.toUpperCase(),
    text: `Choice ${option.choiceId}`,
    markdown: `Choice ${option.choiceId}`,
  })),
  correctChoiceIds: ['b'],
  conceptIds: [],
} as unknown as StudyQuestion

function renderCard(needsJustification: boolean, spec = card, history: HistoricalAttempt[] = []) {
  const handlers = { onAttempt: vi.fn(), onRecheck: vi.fn(), onJustify: vi.fn(), onVerifyClaim: vi.fn(), onOpenLab: vi.fn() }
  render(
    <ReviewQuestionCard
      question={question}
      card={spec}
      concept={conceptLessonFor(spec, concepts)}
      history={history}
      labTitles={{}}
      needsJustification={needsJustification}
      handlers={handlers}
    />,
  )
  return handlers
}

describe('December review card', () => {
  it('shows no takeaway before the student commits to an answer', () => {
    renderCard(true)
    expect(screen.queryByText(card.takeaway)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Submit · sure' })).toBeDisabled()
  })

  it('shows an extra choice and a missing choice and starts with their contrasting mechanism', async () => {
    const user = userEvent.setup()
    const circulation = (circulationCards as ReviewCard[]).find(entry => entry.questionId === '2017-Q27')!
    const check = conceptLessonFor(circulation, concepts)!.practice.find(item => item.reviewsQuestionId === '2017-Q27')!
    const spec = { ...circulation, lesson: { ...card.lesson!, practice: [check] } }
    const handlers = renderCard(false, spec, [{ selectedChoiceIds: ['a', 'b', 'd', 'e'], isCorrect: false, attemptNumber: 1, submittedAt: '2026-12-07' }])
    expect(screen.queryByText(/A\+B\+D\+E/)).not.toBeInTheDocument()
    for (const letter of ['a', 'b', 'd', 'e']) await user.click(screen.getByRole('checkbox', { name: new RegExp('Choice ' + letter) }))
    await user.click(screen.getByRole('button', { name: 'Submit · sure' }))
    expect(screen.queryByText('You chose B.')).toBeNull()
    expect(screen.queryByText('You left out C.')).toBeNull()
    expect(verifyTargetChoiceId(spec, ['a', 'd', 'e'])).toBe('c')
    await user.click(screen.getByRole('tab', { name: '2 Transfer questions' }))
    expect(screen.getByRole('heading', { name: /Two capillary beds/ })).toBeVisible()
    await user.click(screen.getByRole('button', { name: check.choices[check.answerIndex].text }))
    await user.click(screen.getByRole('button', { name: 'I used a clue' }))
    await user.click(screen.getByRole('button', { name: 'Finish practice' }))
    expect(screen.getByRole('button', { name: 'Check my answer' })).toBeDisabled()
    for (const letter of ['a', 'b', 'd', 'e']) await user.click(screen.getByRole('checkbox', { name: new RegExp('Choice ' + letter) }))
    await user.click(screen.getByRole('button', { name: 'Check my answer' }))
    expect(handlers.onRecheck).toHaveBeenCalledWith({ correct: false, selectedChoiceIds: ['a', 'b', 'd', 'e'] })
    expect(screen.getByText('You chose B.')).toBeVisible()
    expect(screen.getByText('You left out C.')).toBeVisible()
    expect(screen.getByRole('tab', { name: '4 Options' })).toBeEnabled()
  })

  it('withholds solutions through a transfer retry and compares both answers before unlocking explanations', async () => {
    const user = userEvent.setup()
    const handlers = renderCard(true, { ...card, lesson: { ...card.lesson!, practice: card.lesson!.practice.slice(0, 2) } })
    await user.click(screen.getByRole('radio', { name: /Choice a/ }))
    await user.click(screen.getByRole('button', { name: 'Submit · unsure' }))

    expect(handlers.onAttempt).toHaveBeenCalledWith({ correct: false, selectedChoiceIds: ['a'], confidence: 'unsure' })
    const [conceptsTab, transferTab, checkTab, optionsTab, conclusionTab] = screen.getAllByRole('tab')
    expect(conceptsTab).toHaveAccessibleName('1 Question & concepts')
    expect(transferTab).toHaveAccessibleName('2 Transfer questions')
    expect(checkTab).toHaveAccessibleName('3 Answer again')
    expect(optionsTab).toHaveAccessibleName('4 Options')
    expect(conclusionTab).toHaveAccessibleName('5 Conclusion & traps')
    for (const tab of [checkTab, optionsTab, conclusionTab]) expect(tab).toBeDisabled()
    expect(conceptsTab).toHaveFocus()
    expect(screen.queryByText('Answer B.')).toBeNull()
    expect(screen.queryByText('Keep B')).toBeNull()
    expect(screen.getByRole('figure', { name: 'Recruitment, drainage, and sealing at a wound' })).toBeVisible()
    expect(screen.getAllByRole('img')).toHaveLength(1)
    expect(screen.getByRole('img')).toBeVisible()
    await user.click(conceptsTab)
    const reference = screen.getByRole('complementary', { name: 'Exam question' })
    const expectOriginalChoices = () => expect(within(reference).getByRole('list', { name: 'Original answer choices' }).children).toHaveLength(5)
    expectOriginalChoices()

    await user.keyboard('{ArrowRight}')
    expect(transferTab).toHaveFocus()
    expect(transferTab).toHaveAttribute('aria-selected', 'true')
    expectOriginalChoices()

    const practice = screen.getByRole('region', { name: 'Guided transfer practice' })
    const [first, second] = card.lesson!.practice
    const correct = first.choices[first.answerIndex]
    const wrong = first.choices.find((_, index) => index !== first.answerIndex)!
    const followUp = wrong.followUp!
    expect(within(practice).getByRole('heading', { name: first.prompt })).toBeInTheDocument()
    expect(within(practice).queryByText(correct.feedback!)).not.toBeInTheDocument()
    await user.click(within(practice).getByRole('button', { name: 'Show a hint' }))
    expect(within(practice).getByText(first.hint)).toBeInTheDocument()
    await user.click(within(practice).getByRole('button', { name: wrong.text }))
    expect(within(practice).getByRole('region', { name: 'Your reasoning' })).toBeVisible()
    expect(within(practice).queryByText(correct.feedback!)).not.toBeInTheDocument()
    await user.click(within(practice).getByRole('button', { name: 'I ruled out another choice' }))
    expect(within(practice).getByRole('heading', { name: followUp.prompt })).toHaveFocus()
    expect(within(practice).queryByText(correct.feedback!)).not.toBeInTheDocument()
    expect(within(practice).getByRole('figure', { name: 'Recruitment, drainage, and sealing at a wound' })).toBeVisible()
    await user.click(conclusionTab)
    expect(screen.queryByText('Answer B.')).toBeNull()
    await user.click(conceptsTab)
    await user.keyboard('{End}')
    expect(transferTab).toHaveFocus()
    await user.click(transferTab)
    expect(within(practice).getByRole('heading', { name: followUp.prompt })).toBeVisible()
    await user.click(within(practice).getByRole('button', { name: followUp.choices[followUp.answerIndex].text }))
    await user.click(within(practice).getByRole('button', { name: 'Try the original again' }))
    expect(within(practice).getByRole('heading', { name: first.prompt })).toHaveFocus()
    await user.click(within(practice).getByRole('button', { name: correct.text }))
    expect(within(practice).getByRole('status')).toHaveTextContent(correct.feedback!)
    await user.click(within(practice).getByRole('button', { name: 'Next practice question' }))
    expect(within(practice).getByRole('heading', { name: second.prompt })).toBeVisible()
    await user.click(within(practice).getByRole('button', { name: second.choices[second.answerIndex].text }))
    await user.click(screen.getByRole('button', { name: 'I used a clue' }))
    await user.click(screen.getByRole('button', { name: 'Finish practice' }))
    expect(checkTab).toHaveFocus()
    expect(optionsTab).toBeDisabled()
    expect(conclusionTab).toBeDisabled()
    expect(screen.getByText(question.prompt)).toBeVisible()
    for (const radio of screen.getAllByRole('radio')) expect(radio).not.toBeChecked()
    await user.click(screen.getByRole('radio', { name: /Choice b/ }))
    await user.click(screen.getByRole('button', { name: 'Check my answer' }))
    expect(screen.getByText('Before practice · A · Incorrect')).toBeVisible()
    expect(screen.getByText('After practice · B · Correct')).toBeVisible()
    expect(handlers.onRecheck).toHaveBeenCalledWith({ selectedChoiceIds: ['b'], correct: true })
    expect(handlers.onAttempt).toHaveBeenCalledTimes(1)
    expect(handlers.onJustify).not.toHaveBeenCalled()
    const restored = screen.getByRole('complementary', { name: 'Exam question' })
    await user.click(conclusionTab)
    expect(screen.getByRole('heading', { name: 'Answer B.' })).toBeVisible()
    expect(screen.getByText(card.lesson!.examTrap)).toBeVisible()
    expect(within(restored).getByRole('list')).toBeVisible()
    await user.click(optionsTab)
    expect(screen.getAllByRole('img')).toHaveLength(5)
    expect(screen.getByText('Keep B')).toBeVisible()
    expect(within(restored).queryByRole('list', { name: 'Original answer choices' })).not.toBeInTheDocument()
    expect(screen.getByRole('tabpanel', { name: '4 Options' }).querySelector('.decemberOptions')?.children).toHaveLength(5)
    await user.click(checkTab)
    expect(screen.queryByRole('button', { name: 'Check my answer' })).toBeNull()
    expect(handlers.onRecheck).toHaveBeenCalledTimes(1)
  })

  it('offers concept-matched choices and feedback when the card has no separate worked lesson', async () => {
    const user = userEvent.setup()
    const spec = { ...card, lesson: undefined }
    renderCard(false, spec)
    await user.click(screen.getByRole('radio', { name: /Choice b/ }))
    await user.click(screen.getByRole('button', { name: 'Submit · unsure' }))
    expect(screen.getByRole('tab', { name: '5 Conclusion & traps' })).toBeDisabled()
    await user.click(screen.getByRole('tab', { name: '2 Transfer questions' }))
    const lesson = conceptLessonFor(spec, concepts)!
    expect(screen.getByText(`Question 1 of ${lesson.practice.length}`)).toBeVisible()
    expect(screen.getByRole('heading', { name: lesson.practice[0].prompt })).toBeVisible()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    const first = lesson.practice[0]
    const answer = first.choices[first.answerIndex]
    await user.click(screen.getByRole('button', { name: answer.text }))
    await user.click(screen.getByRole('button', { name: 'I used a clue' }))
    expect(screen.getByRole('status')).toHaveTextContent(answer.feedback!)
    await user.click(screen.getByRole('button', { name: 'Next practice question' }))
    expect(screen.getByRole('heading', { name: lesson.practice[1].prompt })).toHaveFocus()
  })

  it('starts with practice about a saved distractor when that rationale has a matching check', async () => {
    const user = userEvent.setup()
    renderCard(false, card, [{
      selectedChoiceIds: ['e'], isCorrect: false, attemptNumber: 1, submittedAt: '2026-07-11T12:00:00Z',
    }])
    await user.click(screen.getByRole('radio', { name: /Choice b/ }))
    await user.click(screen.getByRole('button', { name: 'Submit · sure' }))
    await user.click(screen.getByRole('tab', { name: '2 Transfer questions' }))
    const priority = card.lesson!.practice.find((item) => item.reviewsChoices?.includes('e'))!
    expect(screen.getByRole('heading', { name: priority.prompt })).toBeVisible()
  })

  it('explains a missed follow-up, allows one retry, and scores the first choice only', async () => {
    const user = userEvent.setup()
    const item = card.lesson!.practice[0]
    const wrong = item.choices.find((_, index) => index !== item.answerIndex)!
    const followUp = wrong.followUp!
    const wrongFollowUp = followUp.choices.find((_, index) => index !== followUp.answerIndex)!
    render(<GuidedPractice questions={[item]} />)

    await user.click(screen.getByRole('button', { name: wrong.text }))
    await user.click(screen.getByRole('button', { name: 'I used a clue' }))
    await user.click(screen.getByRole('button', { name: wrongFollowUp.text }))
    expect(screen.getByRole('status')).toHaveTextContent(followUp.choices[followUp.answerIndex].feedback!)
    await user.click(screen.getByRole('button', { name: 'Try the original again' }))
    await user.click(screen.getByRole('button', { name: item.choices[item.answerIndex].text }))
    await user.click(screen.getByRole('button', { name: 'Finish practice' }))
    expect(screen.getByText('0 of 1 correct on your first answer in this round.')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Practice again' }))
    expect(screen.getByRole('button', { name: wrong.text })).toBeEnabled()
  })

  it('checks a correct guess, retains the learner’s actual words, and recovers mid-round if MCP becomes unavailable', async () => {
    const user = userEvent.setup()
    const lab = complementLab.lab as GuidedLab
    const setId = 'lab/' + lab.id
    const [first, second] = lab.practice!
    const bridge = first.choices.find((choice) => choice.followUp)!.followUp!
    const corpus = { cards: [], concepts, labs: [lab], transferProbes: [] } as unknown as ReviewCorpus
    const tutor = await import('@/lib/review/transfer-mcp-client')
    const call = vi.spyOn(tutor, 'requestTransferRung').mockRejectedValue(new TypeError('Offline'))
    try {
      render(<TransferNotebook studentId="test-guess" date="2026-11-30" corpus={corpus}>
        <GuidedPractice setId={setId} questions={[first, second]} />
      </TransferNotebook>)
      await user.click(screen.getByRole('button', { name: first.choices[first.answerIndex].text }))
      expect(screen.queryByText(first.choices[first.answerIndex].feedback!)).not.toBeInTheDocument()
      await user.type(screen.getByRole('textbox', { name: /clue or thought/i }), 'I pictured a Y-shaped molecule.')
      await user.click(screen.getByRole('button', { name: 'I guessed' }))
      expect(screen.getByRole('heading', { name: bridge.prompt })).toHaveFocus()
      await user.click(screen.getByRole('button', { name: bridge.choices[bridge.answerIndex].text }))
      await user.click(screen.getByRole('button', { name: 'Review my first choice' }))
      await user.click(screen.getByRole('button', { name: 'Copy question for ChatGPT' }))
      expect(await navigator.clipboard.readText()).toContain('I pictured a Y-shaped molecule.')
      await user.click(screen.getByRole('button', { name: 'Next practice question' }))
      expect(call.mock.lastCall?.[3]).toBe('confirm')
      expect(screen.getByRole('heading', { name: second.prompt })).toBeVisible()
      expect(screen.getByRole('combobox', { name: 'Practice mode' })).toHaveValue('standard')
    } finally { call.mockRestore() }
  })

  it('records a delayed probe once and offers a separate, related exercise when the tutor is offline', async () => {
    const user = userEvent.setup()
    const lab = complementLab.lab as GuidedLab
    const probe = complementLab.transferProbes[0] as TransferProbe
    const corpus = { cards: [], concepts, labs: [lab], transferProbes: [probe] } as unknown as ReviewCorpus
    const record = vi.fn()
    const tutor = await import('@/lib/review/transfer-mcp-client')
    const call = vi.spyOn(tutor, 'requestTransferRung').mockRejectedValue(new TypeError('Offline'))
    try {
      render(<TransferNotebook studentId="test-probe" date="2026-11-30" corpus={corpus}>
        <TransferProbeCard probe={probe} diagram={undefined} onAnswer={record} />
      </TransferNotebook>)
      const wrong = probe.choices.find((choice) => !choice.correct)!
      await user.click(screen.getByRole('button', { name: wrong.text }))
      expect(record).toHaveBeenCalledWith(false, wrong.id)
      await user.click(screen.getByRole('button', { name: 'I used a clue' }))
      expect(record).toHaveBeenCalledWith(false, wrong.id)
      await user.click(screen.getByRole('button', { name: 'Practice this distinction' }))
      expect(await screen.findByRole('region', { name: 'Extra practice' })).toBeVisible()
      expect(call.mock.lastCall?.[3]).toBe('repair')
      expect(record).toHaveBeenCalledTimes(1)
    } finally { call.mockRestore() }
  })

  it.each([
    { guessedCorrectly: true, smallerCheckCorrect: false, aim: 'repair' },
    { guessedCorrectly: false, smallerCheckCorrect: true, aim: 'confirm' },
  ])('uses the smaller-check result to choose $aim after a guess', async ({ guessedCorrectly, smallerCheckCorrect, aim }) => {
    const user = userEvent.setup()
    const lab = complementLab.lab as GuidedLab
    const setId = 'lab/' + lab.id
    const [first, second] = lab.practice!
    const corpus = { cards: [], concepts, labs: [lab], transferProbes: [] } as unknown as ReviewCorpus
    const wrong = first.choices.find((c) => c.followUp)!
    const check = wrong.followUp!
    const tutor = await import('@/lib/review/transfer-mcp-client')
    const call = vi.spyOn(tutor, 'requestTransferRung').mockResolvedValue({ set_id: setId, question_number: 2, cue: 'Test the same idea' })
    try {
      render(<TransferNotebook studentId="test-diagnosis" date="2026-11-30" corpus={corpus}>
        <GuidedPractice setId={setId} questions={[first, second]} />
      </TransferNotebook>)
      await user.click(screen.getByRole('button', { name: guessedCorrectly ? first.choices[first.answerIndex].text : wrong.text }))
      await user.click(screen.getByRole('button', { name: 'I guessed' }))
      const answer = check.choices.find((_, i) => (i === check.answerIndex) === smallerCheckCorrect)!
      await user.click(screen.getByRole('button', { name: answer.text }))
      if (guessedCorrectly) await user.click(screen.getByRole('button', { name: 'Review my first choice' }))
      else {
        await user.click(screen.getByRole('button', { name: 'Try the original again' }))
        await user.click(screen.getByRole('button', { name: first.choices[first.answerIndex].text }))
      }
      await user.click(screen.getByRole('button', { name: 'Next practice question' }))
      expect(call.mock.lastCall?.[3]).toBe(aim)
      expect(screen.getByRole('heading', { name: second.prompt })).toBeVisible()
    } finally { call.mockRestore() }
  })

  it('asks for a proving justification after a correct answer that is not yet justified', async () => {
    const user = userEvent.setup()
    const handlers = renderCard(true)
    await user.click(screen.getByRole('radio', { name: /Choice b/ }))
    await user.click(screen.getByRole('button', { name: 'Submit · sure' }))

    const proving = card.justification.choices.find((choice) => choice.kind === 'proves')!
    await user.click(screen.getByRole('button', { name: proving.text }))
    expect(handlers.onJustify).toHaveBeenCalledWith('proves')
    expect(screen.queryByRole('region', { name: 'Guided review' })).not.toBeInTheDocument()
  })

  it('verifies the first wrong pick, or the key when the student was right', () => {
    expect(verifyTargetChoiceId(card, ['a'])).toBe('a')
    expect(verifyTargetChoiceId(card, ['b'])).toBe('b')
  })

  it('restores transfer picks before the reason, through a smaller check and retry, and after completing a round', async () => {
    const user = userEvent.setup()
    const record = vi.fn()
    const scope = { studentId: 'transfer-restore', date: '2026-12-12', record, onError: vi.fn() }
    const followUp = { prompt: 'Which group contains both?', answerIndex: 0, choices: [{ text: 'Leukocytes' }, { text: 'Lymphocytes' }] }
    const first = { prompt: 'Which is a lymphocyte?', hint: 'Think about lineage', answerIndex: 1,
      choices: [{ text: 'A neutrophil', followUp }, { text: 'A B cell' }] }
    const mount = () => render(<ReviewDrafts.Provider value={scope}>
      <GuidedPractice setId="lab/example" questions={[first]} />
    </ReviewDrafts.Provider>)
    let view = mount()
    const click = (name: string) => user.click(screen.getByRole('button', { name }))
    await click('A neutrophil')
    view.unmount()
    view = mount()
    expect(screen.getByText('Why did you choose A?')).toBeVisible()
    await click('I guessed')
    await click('Leukocytes')
    view.unmount()
    view = mount()
    await click('Try the original again')
    await click('A B cell')
    view.unmount()
    view = mount()
    await click('Finish practice')
    view.unmount()
    mount()
    expect(screen.getByText(/0 of 1 correct on your first answer/)).toBeVisible()
    expect(screen.getByText(/First choice — A neutrophil/)).toBeVisible()
    expect(screen.getByText(/Retry — A B cell/)).toBeVisible()
    expect(record.mock.calls.map(([entry]) => [entry.stepId, entry.selectedChoiceIds, entry.correct])).toEqual([
      ['first', ['a'], false], ['follow-up/0', ['a'], true], ['retry', ['b'], true],
    ])
    await click('Practice again')
    expect(screen.getByRole('button', { name: 'A neutrophil' })).toBeEnabled()
  })

  it('keeps lab predictions, partial matches and the current feedback after closing and reopening', async () => {
    const user = userEvent.setup()
    const lab = complementLab.lab as GuidedLab
    const challenge = lab.steps.find(step => step.id === lab.entryStepId)!
    if (challenge.kind !== 'classify') throw new Error('Expected a matching challenge')
    const scenario = lab.experiment!.scenarios[0]
    const record = vi.fn()
    const scope = { studentId: 'lab-restore', date: '2026-12-12', record, onError: vi.fn() }
    let run = createLabRun(lab)
    const mount = (date: string) => render(<ReviewDrafts.Provider value={{ ...scope, date }}>
      <GuidedLabPlayer lab={lab} diagramsById={new Map()} run={run} onClose={vi.fn()} onRunChange={next => { run = next }} />
    </ReviewDrafts.Provider>)
    let view = mount(scope.date)
    const prediction = () => within(screen.getByRole('region', { name: scenario.label })).getByRole('button', { name: scenario.prediction.choices[0].text })
    await user.click(prediction())
    expect(record).toHaveBeenCalledWith(expect.objectContaining({ eventType: 'lab_prediction', selectedChoiceIds: ['a'] }))
    await user.click(screen.getByRole('button', { name: 'Go to challenges' }))
    const match = (piece: { label: string; expectedBin: string }) => user.click(within(screen.getByRole('group', { name: 'Choices for ' + piece.label })).getByRole('button', { name: piece.expectedBin }))
    await match(challenge.response.items[0])
    view.unmount()
    view = mount('2026-12-13')
    for (const piece of challenge.response.items.slice(1)) await match(piece)
    await user.click(screen.getByRole('button', { name: 'Check matches' }))
    expect(run.history[0].outcome).toBe('correct')
    view.unmount()
    mount('2026-12-13')
    expect(screen.getByRole('button', { name: 'Next challenge' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Explore' }))
    expect(prediction()).toHaveAttribute('aria-pressed', 'true')
  })

  it('offers guided lab practice without counting a successful retry as a first-pass answer', async () => {
    const user = userEvent.setup()
    const lab = inflammationLab.lab as GuidedLab
    const run = createLabRun(lab)
    render(
      <GuidedLabPlayer
        lab={lab}
        diagramsById={new Map()}
        run={{
          ...run,
          currentStepId: 'complete',
          completed: true,
          history: [
            { stepId: 's1', relationship: 'directional', outcome: 'incorrect', attemptsOnStep: 1 },
            { stepId: 's1', relationship: 'directional', outcome: 'correct', attemptsOnStep: 2 },
          ],
        }}
        onClose={vi.fn()}
        onRunChange={vi.fn()}
      />,
    )

    expect(screen.getByText('0 of 1 first-pass answers correct')).toBeInTheDocument()
    const first = lab.practice![0]
    expect(screen.getByRole('heading', { name: first.prompt })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: first.choices[first.answerIndex].text }))
    await user.click(screen.getByRole('button', { name: 'I used a clue' }))
    expect(screen.getByRole('status')).toHaveTextContent(first.choices[first.answerIndex].feedback!)
  })

  it('coaches a retry and explains the answer once the last try is spent', async () => {
    const user = userEvent.setup()
    const lab = inflammationLab.lab as GuidedLab
    const step = lab.steps.find(s => s.kind === 'justification' && s.maxRetries === 2)!
    if (step.kind !== 'justification') throw new Error('Expected a two-try choice question')
    const wrong = step.response.choices.find(c => c.id !== step.response.correctChoiceId)!
    function Player() {
      const [run, setRun] = useState({ ...createLabRun(lab), currentStepId: step.id })
      return <GuidedLabPlayer lab={lab} diagramsById={new Map()} run={run} onClose={vi.fn()} onRunChange={setRun} />
    }
    render(<Player />)
    await user.click(screen.getByRole('button', { name: 'Challenges' }))
    const challenge = () => within(screen.getByRole('region', { name: 'Current challenge' }))
    await user.click(challenge().getByRole('button', { name: wrong.text }))
    expect(challenge().getByRole('status')).toHaveTextContent(step.feedback.incorrect)
    await user.click(challenge().getByRole('button', { name: 'Try this challenge again' }))
    await user.click(challenge().getByRole('button', { name: wrong.text }))
    expect(challenge().getByRole('status')).toHaveTextContent(step.feedback.correct)
  })

  it('revisits a first-pass lab miss without renumbering the question or losing its follow-up', async () => {
    const user = userEvent.setup()
    const lab = structuredClone(inflammationLab.lab) as GuidedLab
    const firstStep = lab.steps[0]
    const targeted = lab.practice![1]
    targeted.reviewsSteps = [firstStep.id]
    const record = vi.fn()
    const scope = { studentId: 'lab-targeted', date: '2026-12-12', record, onError: vi.fn() }
    const run: LabRunState = {
      ...createLabRun(lab), currentStepId: 'complete', completed: true, history: [
        { stepId: firstStep.id, relationship: firstStep.relationship, outcome: 'incorrect', attemptsOnStep: 1 },
        { stepId: firstStep.id, relationship: firstStep.relationship, outcome: 'correct', attemptsOnStep: 2 },
      ],
    }
    const mount = () => render(<ReviewDrafts.Provider value={scope}>
      <GuidedLabPlayer lab={lab} diagramsById={new Map()} run={run} onClose={vi.fn()} onRunChange={vi.fn()} />
    </ReviewDrafts.Provider>)
    const view = mount()
    expect(screen.getByRole('heading', { name: targeted.prompt })).toBeVisible()
    const wrong = targeted.choices.find(c => c.followUp)!
    await user.click(screen.getByRole('button', { name: wrong.text }))
    expect(record).toHaveBeenCalledWith(expect.objectContaining({
      questionId: 'lab/' + lab.id + '#2', stepId: 'first', correct: false,
    }))
    await user.click(screen.getByRole('button', { name: 'I used a clue' }))
    view.unmount()
    mount()
    expect(screen.getByRole('heading', { name: wrong.followUp!.prompt })).toBeVisible()
  })

  it('keeps model predictions ungraded and carries the challenge through a worked retry', async () => {
    const user = userEvent.setup()
    const lab = complementLab.lab as GuidedLab
    const scenario = lab.experiment!.scenarios.find(({ id }) => id === 'tag')!
    const challenge = lab.steps.find(({ id }) => id === lab.entryStepId)!
    if (challenge.kind !== 'classify') throw new Error('Expected a matching challenge')
    const onRunChange = vi.fn<(nextRun: LabRunState) => void>()
    const onStep = vi.fn()
    const onClose = vi.fn()
    function StatefulLab() {
      const [run, setRun] = useState<LabRunState>()
      return <GuidedLabPlayer lab={lab} diagramsById={new Map()} run={run} onStep={onStep} onClose={onClose} onRunChange={(next) => {
        onRunChange(next)
        setRun(next)
      }} />
    }
    const { unmount } = render(<StatefulLab />)

    const caseView = within(screen.getByRole('region', { name: scenario.label }))
    const wrongPrediction = scenario.prediction.choices[1 - scenario.prediction.answerIndex]
    await user.click(caseView.getByRole('button', { name: wrongPrediction.text }))
    expect(caseView.getByRole('status')).toHaveTextContent('Incorrect')
    expect(caseView.getByRole('status')).toHaveTextContent(wrongPrediction.feedback!)
    await user.click(caseView.getByRole('button', { name: scenario.prediction.choices[scenario.prediction.answerIndex].text }))
    expect(caseView.getByRole('status')).toHaveTextContent('Correct')
    await user.click(caseView.getByRole('button', { name: 'Next frame' }))
    expect(caseView.getByRole('heading', { name: scenario.frames[1].title })).toBeVisible()
    await user.click(caseView.getByRole('button', { name: 'Previous frame' }))
    expect(caseView.getByRole('heading', { name: scenario.frames[0].title })).toBeVisible()
    expect(caseView.getByText(scenario.takeaway)).toBeVisible()
    expect(onRunChange).not.toHaveBeenCalled()
    expect(onStep).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Go to challenges' }))
    expect(screen.getByRole('heading', { name: challenge.prompt })).toHaveFocus()
    const checkMatches = screen.getByRole('button', { name: 'Check matches' })
    expect(checkMatches).toBeDisabled()
    for (const [index, piece] of challenge.response.items.entries()) {
      const bin = index === 0 ? challenge.response.bins.find((candidate) => candidate !== piece.expectedBin)! : piece.expectedBin
      await user.click(within(screen.getByRole('group', { name: `Choices for ${piece.label}` })).getByRole('button', { name: bin }))
    }
    expect(checkMatches).toHaveFocus()
    await user.click(checkMatches)
    const breakdown = screen.getByRole('list', { name: 'Response breakdown' })
    expect(breakdown).toHaveTextContent('Recheck this piece')
    expect(breakdown).not.toHaveTextContent('Expected')
    expect(onStep).toHaveBeenLastCalledWith(challenge, 'incorrect', { hintUsed: false, independent: true })

    await user.click(screen.getByRole('button', { name: `Explore ${scenario.label}` }))
    expect(screen.getByRole('heading', { name: 'Explore the model' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Go to challenges' }))
    await user.click(screen.getByRole('button', { name: 'Try this challenge again' }))
    for (const piece of challenge.response.items) {
      await user.click(within(screen.getByRole('group', { name: `Choices for ${piece.label}` })).getByRole('button', { name: piece.expectedBin }))
    }
    await user.click(screen.getByRole('button', { name: 'Check matches' }))
    expect(onStep).toHaveBeenLastCalledWith(challenge, 'correct', { hintUsed: false, independent: false })
    const savedRun = onRunChange.mock.lastCall![0]
    expect(savedRun.history.map(({ outcome }) => outcome)).toEqual(['incorrect', 'correct'])
    expect(savedRun.currentStepId).toBe(challenge.next.correct)
    unmount()
    render(<GuidedLabPlayer lab={lab} diagramsById={new Map()} run={savedRun} onStep={onStep} onClose={onClose} onRunChange={onRunChange} />)
    expect(screen.getByRole('heading', { name: lab.steps.find(({ id }) => id === savedRun.currentStepId)!.prompt })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Previous challenge' }))
    const previous = screen.getByRole('region', {name: 'Previous challenge review'})
    expect(within(previous).getByRole('heading', { name: challenge.prompt })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Resume current challenge' }))
    expect(screen.getByRole('heading', { name: lab.steps.find(({ id }) => id === savedRun.currentStepId)!.prompt })).toBeVisible()
    expect(onStep).toHaveBeenCalledTimes(2)
  })

  it('keeps a partial inflammation challenge while looking up the membrane attack complex or revisiting another challenge', async () => {
    const user = userEvent.setup()
    const lab = inflammationLab.lab as GuidedLab
    const scenario = (complementLab.lab as GuidedLab).experiment!.scenarios.find(entry => entry.id === 'pore')!
    const challenge = lab.steps.find(step => step.id === 's5')!
    if (challenge.kind !== 'classify') throw new Error('Expected the complement matching challenge')
    const onRunChange = vi.fn()
    const run: LabRunState = {
      ...createLabRun(lab), currentStepId: challenge.id,
      history: [{ stepId: 's1', relationship: 'directional', outcome: 'correct', attemptsOnStep: 1 }],
    }
    render(<GuidedLabPlayer lab={lab} run={run} membraneAttack={scenario} diagramsById={new Map()} onClose={vi.fn()} onRunChange={onRunChange} />)
    const first = challenge.response.items[0]
    const firstBins = within(screen.getByRole('group', { name: `Choices for ${first.label}` }))
    await user.click(firstBins.getByRole('button', { name: first.expectedBin }))
    await user.click(screen.getByRole('button', { name: 'Watch membrane attack complex assembly' }))
    const animation = within(screen.getByRole('group', { name: scenario.label + ' animation' }))
    await user.click(animation.getByRole('button', { name: 'Next frame' }))
    expect(animation.getByRole('heading', { name: scenario.frames[1].title })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Return to this challenge' }))
    await user.click(screen.getByRole('button', { name: 'Previous challenge' }))
    await user.click(screen.getByRole('button', { name: 'Resume current challenge' }))
    expect(screen.getByText('1 of 4 matched')).toBeVisible()
    expect(screen.getByRole('group', { name: `Choices for ${challenge.response.items[1].label}` })).toBeVisible()
    expect(onRunChange).not.toHaveBeenCalled()
  })

  it('plays lab cues only after sound is enabled and stops them when muted', () => {
    const start = vi.fn()
    const close = vi.fn().mockResolvedValue(undefined)
    const preferenceKey = 'biobloom.labSound'
    const savedPreference = localStorage.getItem(preferenceKey)
    localStorage.removeItem(preferenceKey)
    vi.stubGlobal('AudioContext', class {
      state = 'running'
      currentTime = 0
      destination = {}
      close = close
      createGain() {
        return { gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: vi.fn() }
      }
      createOscillator() {
        return { frequency: { value: 0 }, connect: (output: unknown) => output, start, stop: vi.fn() }
      }
    })
    try {
      const { result, unmount } = renderHook(useLabSound)
      result.current.play('run')
      expect(start).not.toHaveBeenCalled()
      act(() => result.current.toggle())
      result.current.play('run')
      expect(start).toHaveBeenCalledTimes(3)
      expect(localStorage.getItem(preferenceKey)).toBe('on')
      act(() => result.current.toggle())
      result.current.play('complete')
      expect(start).toHaveBeenCalledTimes(3)
      expect(close).toHaveBeenCalledOnce()
      unmount()
    } finally {
      if (savedPreference === null) localStorage.removeItem(preferenceKey)
      else localStorage.setItem(preferenceKey, savedPreference)
      vi.unstubAllGlobals()
    }
  })
})

it('revisits saved questions and probes without moving the saved deck position or recording another attempt', async () => {
  const user = userEvent.setup()
  const nextCard = (immuneCards as ReviewCard[]).find((entry) => entry.questionId === '2023-Q03')!
  const probe = inflammationLab.transferProbes[0] as TransferProbe
  const lab = inflammationLab.lab as GuidedLab
  const localDate = '2026-11-30'
  const deck: DailyDeck = {
    localDate, dayPlan: decemberDayPlan(localDate), recommendedLabIds: [lab.id],
    items: [{ kind: 'question', id: card.questionId }, { kind: 'transfer_probe', id: probe.id }, { kind: 'question', id: nextCard.questionId }]
      .map((item) => ({ ...item, kind: item.kind as 'question' | 'transfer_probe', segment: 'repair', sitting: 'A', reason: 'Due for review', conceptKey: 'immunity' })),
  }
  vi.mocked(fetchReviewCorpus).mockResolvedValue({ cards: [card, nextCard], concepts, diagrams: [], labs: [lab], transferProbes: [probe] })
  vi.mocked(fetchReviewSnapshot).mockResolvedValue({
    states: {}, events: [], attemptHistory: {}, labCompletionDates: {},
    dailyAnswers: {
      [card.questionId]: { correct: false, selectedChoiceIds: ['a'] },
      [probe.id]: { correct: true, selectedChoiceIds: [probe.choices.find((choice) => choice.correct)!.id] },
    },
    session: { id: 'test-review', studentId: 'review-navigation-test', localDate, deck, dayType: deck.dayPlan.dayType, cursor: 2, labRuns: {}, completedAt: null },
  })
  vi.mocked(postReviewEvent).mockResolvedValue({ duplicate: false, state: null })
  vi.mocked(postReviewSession).mockResolvedValue(undefined)
  render(<DecemberReviewWorkspace
    chapters={[{ ...mockChapters[0], id: 'ch43', number: 43, officialQuestions: [question, { ...question, id: nextCard.questionId }] }]}
    studentId="review-navigation-test"
    questionBrowser={{ attempts: {}, newIncorrectAttempts: {}, guideHref: () => '/' }}
  />)
  await user.selectOptions(await screen.findByRole('combobox', { name: 'Review date' }), localDate)
  const navigator = within(await screen.findByRole('navigation', { name: "Today's questions" }))
  await user.click(screen.getByRole('radio', { name: /Choice a/ }))
  await user.click(navigator.getByRole('button', { name: 'Question 1, incorrect' }))
  expect(screen.getByText('Incorrect · Your answer A')).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Submit · sure' })).not.toBeInTheDocument()
  const next = screen.getByRole('button', { name: 'Next question' })
  const openLab = screen.getByRole('button', { name: `${labTitleWithNumber(lab)}, Today’s lab` })
  expect(next.nextElementSibling).toBe(openLab)
  expect(screen.queryByRole('region', { name: "Today's labs" })).not.toBeInTheDocument()
  await user.click(openLab)
  expect(screen.getByRole('heading', { name: labTitleWithNumber(lab) })).toHaveFocus()
  await user.click(screen.getByRole('button', { name: 'Close lab' }))
  expect(openLab).toHaveFocus()
  await user.click(next)
  expect(screen.getByText(probe.takeaway)).toBeVisible()
  expect(screen.getByRole('button', { name: /Return to question 3/ })).toBeVisible()
  await user.click(navigator.getByRole('button', { name: 'Return to question 3' }))
  expect(screen.getByRole('radio', { name: /Choice a/ })).toBeChecked()
  expect(postReviewEvent).not.toHaveBeenCalled()
  expect(postReviewSession).not.toHaveBeenCalled()

  await user.click(screen.getByRole('radio', { name: /Choice d/ }))
  await user.click(screen.getByRole('button', { name: 'Submit · unsure' }))
  await user.click(screen.getByRole('button', { name: nextCard.justification.choices.find(choice => choice.kind === 'proves')!.text }))
  await user.click(screen.getByRole('button', { name: 'See deck summary' }))
  expect(screen.getByRole('heading', { name: 'Deck complete' })).toBeVisible()
  expect(postReviewEvent).toHaveBeenCalledTimes(2)
  expect(postReviewSession).toHaveBeenCalledWith(expect.objectContaining({ cursor: 3 }))

  expect(screen.queryByRole('button', { name: /^Cards$/ })).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Question browser' }))
  await user.click(screen.getByRole('button', { name: 'Guided lessons' }))
  await user.click(screen.getByRole('button', { name: new RegExp(card.questionId) }))
  await user.click(screen.getByRole('button', { name: 'Show card without answering' }))
  expect(screen.getByRole('tab', { name: '2 Transfer questions' })).toBeVisible()
})

const emptyReviewSnapshot = {
  states: {}, dailyAnswers: {}, events: [], attemptHistory: {}, labCompletionDates: {}, session: null,
}

function renderDecemberWorkspace() {
  return render(<DecemberReviewWorkspace
    chapters={[{ ...mockChapters[0], id: 'ch43', number: 43, officialQuestions: [question] }]}
    studentId="release-review-test"
    questionBrowser={{ attempts: {}, newIncorrectAttempts: {}, guideHref: () => '/' }}
  />)
}

describe('December review journeys', () => {
  it('restores a pending recheck, prevents a browser shortcut, and reports the correction without rewriting the miss', async () => {
    const user = userEvent.setup()
    const date = '2026-12-15'
    const check = card.lesson!.practice[0]
    const spec = { ...card, lesson: { ...card.lesson!, practice: [check] } }
    const deck: DailyDeck = {
      localDate: date, dayPlan: decemberDayPlan(date), recommendedLabIds: [],
      items: [{ id: card.questionId, kind: 'question', segment: 'repair', sitting: 'A', reason: 'Due', conceptKey: 'immunity' }],
    }
    vi.setSystemTime(new Date(date + 'T16:00:00Z'))
    vi.mocked(fetchReviewCorpus).mockResolvedValue({ cards: [spec], concepts, labs: [], diagrams: [], transferProbes: [] })
    vi.mocked(fetchReviewSnapshot).mockResolvedValue({
      ...emptyReviewSnapshot, dailyAnswers: { [card.questionId]: { correct: false, selectedChoiceIds: ['a'] } },
      events: [{ eventType: 'card_attempt', independent: true, questionId: card.questionId, localDate: date, correct: false, selectedChoiceIds: ['a'] }],
      states: { [card.questionId]: { questionId: card.questionId, status: 'repair', dueOn: date,
        intervalDays: 1, independentSuccessDates: [], justified: false, lastEventAt: date + 'T12:00:00Z' } },
      session: { id: 'paired', studentId: 'release-review-test', localDate: date, dayType: 'weekday',
        deck, cursor: 0, labRuns: {}, completedAt: null },
    })
    vi.mocked(postReviewEvent).mockResolvedValue({ duplicate: false, state: null })
    vi.mocked(postReviewSession).mockResolvedValue(undefined)
    try {
      const view = renderDecemberWorkspace()
      expect(await screen.findByRole('tab', { name: '4 Options' })).toBeDisabled()
      expect(screen.queryByRole('button', { name: 'See deck summary' })).toBeNull()
      await user.click(screen.getByRole('button', { name: 'Question browser' }))
      await user.click(screen.getByRole('button', { name: /2022-Q27.*Reviewed/ }))
      expect(screen.queryByText('Show card without answering')).toBeNull()
      await user.click(screen.getByRole('button', { name: 'Resume in Today' }))
      await user.click(screen.getByRole('button', { name: 'Continue to transfer questions' }))
      await user.click(screen.getByRole('button', { name: check.choices[check.answerIndex].text }))
      await user.click(screen.getByRole('button', { name: 'I used a clue' }))
      await user.click(screen.getByRole('button', { name: 'Finish practice' }))
      await user.click(screen.getByRole('radio', { name: /Choice b/ }))
      view.unmount()
      renderDecemberWorkspace()
      expect(await screen.findByRole('radio', { name: /Choice b/ })).toBeChecked()
      await user.click(screen.getByRole('button', { name: 'Check my answer' }))
      expect(postReviewEvent).toHaveBeenCalledWith(expect.objectContaining({
        eventType: 'post_transfer', questionId: card.questionId, correct: true, selectedChoiceIds: ['b'], independent: false,
      }))
      await user.click(screen.getByRole('button', { name: 'See deck summary' }))
      expect(screen.getByRole('region', { name: 'Day summary' })).toHaveTextContent('0 of 1 answered correctly.')
      expect(screen.getByText(/corrected 1 of 1 missed questions/)).toBeVisible()
      await user.click(screen.getByRole('button', { name: 'Previous question' }))
      expect(screen.getByRole('tab', { name: '4 Options' })).toBeEnabled()
      await user.click(screen.getByRole('tab', { name: '3 Before & after' }))
      expect(screen.getByText('After practice · B · Correct')).toBeVisible()
      await user.click(screen.getByRole('button', { name: 'December plan' }))
      expect(screen.getByText('First try').nextSibling).toHaveTextContent('0/1')
      expect(screen.getByText(/missed questions corrected/)).toHaveTextContent('1 of 1')
    } finally { vi.useRealTimers() }
  })

  it('resumes an unanswered reason and saves it before offering the next question', async () => {
    const user = userEvent.setup()
    const date = '2026-12-14'
    vi.setSystemTime(new Date(date + 'T16:00:00Z'))
    const deck: DailyDeck = {
      localDate: date, dayPlan: decemberDayPlan(date), recommendedLabIds: [],
      items: [{ id: card.questionId, kind: 'question', segment: 'repair', sitting: 'A', reason: 'Due', conceptKey: 'immunity' }],
    }
    vi.mocked(fetchReviewCorpus).mockResolvedValue({ cards: [card], concepts, labs: [], diagrams: [], transferProbes: [] })
    vi.mocked(fetchReviewSnapshot).mockResolvedValue({
      ...emptyReviewSnapshot, dailyAnswers: { [card.questionId]: { correct: true, selectedChoiceIds: ['b'] } },
      states: { [card.questionId]: { questionId: card.questionId, status: 'learning', dueOn: '2026-12-21',
        intervalDays: 7, independentSuccessDates: ['2026-12-07', date], justified: false, lastEventAt: date + 'T12:00:00Z' } },
      session: { id: 'a', studentId: 'release-review-test', localDate: date, dayType: 'weekday',
        deck, cursor: 0, labRuns: {}, completedAt: null },
    })
    vi.mocked(postReviewEvent).mockResolvedValue({ duplicate: false, state: null })
    try {
      renderDecemberWorkspace()
      const reason = await screen.findByRole('button', { name: card.justification.choices.find(c => c.kind === 'proves')!.text })
      expect(screen.queryByRole('button', { name: 'See deck summary' })).toBeNull()
      await user.click(reason)
      expect(screen.getByRole('button', { name: 'See deck summary' })).toBeVisible()
      expect(postReviewEvent).toHaveBeenCalledWith(expect.objectContaining({ eventType: 'justification_probe', correct: true }))
      await user.click(screen.getByRole('button', { name: 'December plan' }))
      expect(screen.getByText('Mastered').nextSibling).toHaveTextContent('1')
      expect(screen.getByText('Justified answers').nextSibling).toHaveTextContent('1/1')
    } finally { vi.useRealTimers() }
  })

  it('records chapter and browser practice separately, with no change to mastery', async () => {
    const user = userEvent.setup()
    vi.setSystemTime(new Date('2026-12-12T16:00:00Z'))
    vi.mocked(fetchReviewCorpus).mockResolvedValue({ cards: [], concepts, labs: [], diagrams: [], transferProbes: [] })
    vi.mocked(fetchReviewSnapshot).mockResolvedValue({ ...emptyReviewSnapshot, attemptHistory: {
      [question.id]: [{ isCorrect: false, selectedChoiceIds: ['a'], attemptNumber: 1, submittedAt: '2026-11-11' }],
    } })
    vi.mocked(postReviewEvent).mockResolvedValue({ duplicate: false, state: null })
    vi.mocked(postReviewSession).mockResolvedValue(undefined)
    try {
      renderDecemberWorkspace()
      expect(await screen.findByText(/Chapter practice · Chapter 43/)).toBeVisible()
      await user.click(screen.getByRole('radio', { name: /Choice b/ }))
      await user.click(screen.getByRole('button', { name: 'Check answer' }))
      expect(postReviewEvent).toHaveBeenCalledWith(expect.objectContaining({ eventType: 'chapter_attempt', correct: true }))
      await user.click(screen.getByRole('button', { name: 'See deck summary' }))
      await user.click(screen.getByRole('button', { name: 'Question browser' }))
      await user.selectOptions(screen.getByLabelText('Review status'), 'new')
      expect(screen.getByText(/No Open questions match/)).toBeVisible()
      await user.selectOptions(screen.getByLabelText('Review status'), 'reviewed')
      await user.type(screen.getByLabelText('Find questions'), 'Q27')
      await user.click(screen.getByRole('button', { name: /2022-Q27.*Reviewed ×1/ }))
      await user.click(screen.getByRole('radio', { name: /Choice a/ }))
      await user.click(screen.getByRole('button', { name: 'Check answer' }))
      expect(postReviewEvent).toHaveBeenCalledWith(expect.objectContaining({ eventType: 'browser_attempt', correct: false }))
      await user.click(screen.getByRole('button', { name: 'Overview' }))
      expect(screen.getByRole('button', { name: /2022-Q27.*Reviewed ×2/ })).toHaveFocus()
      expect(screen.getByRole('progressbar', { name: 'December activities answered' })).toHaveValue(1)
      await user.click(screen.getByRole('button', { name: '0 unreviewed' }))
      expect(screen.queryByRole('button', { name: /2022-Q27.*Reviewed/ })).toBeNull()
      await user.click(screen.getByRole('button', { name: '1 reviewed' }))
      expect(screen.getByRole('button', { name: /2022-Q27.*Reviewed/ })).toHaveAttribute('data-mark', 'done')
      await user.click(screen.getByRole('button', { name: 'December plan' }))
      expect(screen.getByText(/Your mastery record begins/)).toBeVisible()
    } finally { vi.useRealTimers() }
  })

  it('keeps the original first question and persists added work when an old short deck resumes', async () => {
    const date = '2026-12-12'
    vi.setSystemTime(new Date(date + 'T16:00:00Z'))
    const deck: DailyDeck = {
      localDate: date, dayPlan: { ...decemberDayPlan(date), labNumbers: undefined }, recommendedLabIds: [],
      items: [{ id: question.id, kind: 'chapter', segment: 'repair', sitting: 'A', reason: 'Due', conceptKey: 'immunity' }],
    }
    const other = { ...question, id: '2017-Q02' }
    vi.mocked(fetchReviewCorpus).mockResolvedValue({ cards: [], concepts, labs: [], diagrams: [], transferProbes: [] })
    vi.mocked(fetchReviewSnapshot).mockResolvedValue({
      ...emptyReviewSnapshot,
      session: { id: 'a', studentId: 'release-review-test', localDate: date, dayType: 'weekend',
        deck, cursor: 0, labRuns: {}, completedAt: null },
    })
    vi.mocked(postReviewEvent).mockResolvedValue({ duplicate: false, state: null })
    vi.mocked(postReviewSession).mockClear().mockResolvedValue(undefined)
    try {
      render(<DecemberReviewWorkspace
        chapters={[{ ...mockChapters[0], id: 'ch43', number: 43, officialQuestions: [other, question] }]}
        studentId="release-review-test"
        questionBrowser={{ attempts: {}, newIncorrectAttempts: {}, guideHref: () => '/' }}
      />)
      await userEvent.click(await screen.findByRole('radio', { name: /Choice b/ }))
      await userEvent.click(screen.getByRole('button', { name: 'Check answer' }))
      expect(screen.getByRole('button', { name: 'Next question' })).toBeVisible()
      expect(vi.mocked(postReviewSession).mock.calls[0]?.[0].deck.items.map(item => item.id)).toEqual([question.id, other.id])
    } finally { vi.useRealTimers() }
  })

  it('uses a finished earlier deck as read-only even if a later lab save rewound its cursor', async () => {
    const date = '2026-12-10'
    vi.setSystemTime(new Date(date + 'T16:00:00Z'))
    const deck: DailyDeck = {
      localDate: date, dayPlan: decemberDayPlan(date), recommendedLabIds: [],
      items: [{ id: card.questionId, kind: 'question', segment: 'repair', sitting: 'A', reason: 'Due', conceptKey: 'immunity' }],
    }
    vi.mocked(fetchReviewCorpus).mockResolvedValue({ cards: [card], concepts, labs: [], diagrams: [], transferProbes: [] })
    vi.mocked(fetchReviewSnapshot).mockResolvedValue({
      ...emptyReviewSnapshot, dailyAnswers: { [card.questionId]: { correct: true, selectedChoiceIds: ['b'] } },
      session: { id: 'a', studentId: 'release-review-test', localDate: date, dayType: 'weekday',
        deck, cursor: 0, labRuns: {}, completedAt: null },
    })
    vi.mocked(postReviewSession).mockClear()
    try {
      renderDecemberWorkspace()
      expect(await screen.findByRole('heading', { name: 'Deck complete' })).toBeVisible()
      await userEvent.click(screen.getByRole('button', { name: 'Previous question' }))
      expect(screen.getByText('Correct · Your answer B')).toBeVisible()
      expect(postReviewSession).not.toHaveBeenCalled()
    } finally { vi.useRealTimers() }
  })

  it.each([
    ['2026-12-26', 'Timed Open mocks · Dec 26', '2025 USABO Open', '/?study=mock&year=2025'],
    ['2026-12-27', 'SpringLight USABO Test Prep', 'SpringLight class schedule', 'https://docs.google.com/document/d/18_5zJEWLf2NPDZbNBxXZY0UDKekpB_oMMRT5OS4Iplc'],
    ['2026-12-28', 'SpringLight USABO Test Prep', '2023 Semifinal', '/?study=mock&paper=semi-2023'],
    ['2026-12-27', 'SpringLight USABO Test Prep', '2018 USABO Open', '/?study=mock&year=2018'],
    ['2027-01-15', 'Open exam practice', 'BioBloom original F', '/?study=mock&paper=original-f'],
    ['2027-01-09', 'SpringLight USABO Test Prep', 'All mock exams', '/?study=mock'],
    ['2027-01-16', 'SpringLight USABO Test Prep', 'All mock exams', '/?study=mock'],
    ['2026-12-29', 'SpringLight USABO Test Prep', 'Open retest · December papers', '/?study=mock&paper=dec-retest'],
    ['2026-12-30', 'Open exam practice', '2026 USABO Open', '/?study=mock&year=2026'],
    ['2026-12-31', 'SpringLight USABO Test Prep', '2023 USABO Open', '/?study=mock&year=2023'],
    ['2027-01-03', 'SpringLight USABO Test Prep', '2020 USABO Open', '/?study=mock&year=2020'],
  ])('pauses the daily deck on %s', async (date, heading, label, href) => {
    vi.setSystemTime(new Date(date + 'T14:00:00Z'))
    try {
      vi.mocked(fetchReviewCorpus).mockResolvedValue({ cards: [card], concepts, labs: [], diagrams: [], transferProbes: [] })
      vi.mocked(fetchReviewSnapshot).mockResolvedValue(emptyReviewSnapshot)
      renderDecemberWorkspace()
      expect(await screen.findByRole('heading', { name: heading })).toBeVisible()
      expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', href)
      if (date === '2026-12-28') expect(screen.getByText('In class today · 10 AM–12:30 PM Pacific · 2024 USABO Open and 2018 USABO Open')).toBeVisible()
      if (date === '2027-01-09') expect(screen.getByText('In class today · 12:30–3 PM Pacific · 2023 USABO Open and 2021 USABO Open')).toBeVisible()
      if (date === '2027-01-16') expect(screen.getByText('In class today · 12:30–3 PM Pacific · 2022 USABO Open and 2020 USABO Open')).toBeVisible()
      expect(screen.queryByRole('progressbar')).toBeNull()
      expect(fetchReviewSnapshot).toHaveBeenCalledWith('release-review-test', date)
    } finally {
      vi.useRealTimers()
    }
  })

  it('reports a failed load with the original error and keeps the browser tab available', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchReviewCorpus).mockRejectedValueOnce(new Error('Review unavailable'))
    vi.mocked(fetchReviewSnapshot).mockResolvedValue(emptyReviewSnapshot)
    renderDecemberWorkspace()
    expect(await screen.findByRole('alert')).toHaveTextContent('December review could not load: Review unavailable')
    await user.click(screen.getByRole('button', { name: 'Question browser' }))
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('opens a linked lab, distinguishes topic labs, and shows historical completion', async () => {
    const user = userEvent.setup()
    const lab = inflammationLab.lab as GuidedLab
    const extraLab = { ...complementLab.lab, supplemental: true } as GuidedLab
    vi.mocked(fetchReviewCorpus).mockResolvedValue({ cards: [], concepts, labs: [lab, extraLab], diagrams: [], transferProbes: [] })
    vi.mocked(fetchReviewSnapshot).mockResolvedValue({ ...emptyReviewSnapshot, labCompletionDates: { [lab.id]: '2026-11-30' } })
    const original = window.location.href
    window.history.replaceState(null, '', '?lab=' + lab.id)
    try {
      renderDecemberWorkspace()
      expect(await screen.findByRole('heading', { name: labTitleWithNumber(lab) })).toBeVisible()
      await user.click(screen.getByRole('button', { name: 'Close lab' }))
      const library = screen.getByRole('region', { name: 'Lab library' })
      await user.click(within(library).getByRole('button', { name: /^Week 1/ }))
      expect(within(library).getByRole('button', { name: /Inflammation at a wound/ })).toHaveTextContent('Completed')
      await user.click(within(library).getByRole('button', { name: /Topic labs/ }))
      const topic = within(library).getByRole('button', { name: /Antibody recognition/ })
      expect(topic).toHaveTextContent('Additional practice')
      await user.click(topic)
      expect(screen.getByRole('heading', { name: labTitleWithNumber(extraLab) })).toBeVisible()
      await user.click(screen.getByRole('button', { name: 'Close lab' }))
    } finally {
      window.history.replaceState(null, '', original)
    }
  })

  it('keeps a transfer response available and reports a failed save on the same day', async () => {
    const user = userEvent.setup()
    const probe = inflammationLab.transferProbes[0] as TransferProbe
    const date = '2026-11-30'
    const deck: DailyDeck = {
      localDate: date, dayPlan: decemberDayPlan(date), recommendedLabIds: [],
      items: [{ id: probe.id, kind: 'transfer_probe', segment: 'repair', sitting: 'A', reason: 'Due', conceptKey: 'immunity' }],
    }
    vi.mocked(fetchReviewCorpus).mockResolvedValue({ cards: [], diagrams: [], labs: [], concepts, transferProbes: [probe] })
    vi.mocked(fetchReviewSnapshot).mockResolvedValue({
      ...emptyReviewSnapshot, session: { id: 'existing', studentId: 'release-review-test', localDate: date, dayType: 'weekday',
        deck, cursor: 0, labRuns: {}, completedAt: null },
    })
    vi.mocked(postReviewEvent).mockRejectedValueOnce(new Error('Network unavailable'))
    vi.mocked(postReviewSession).mockResolvedValue(undefined)
    vi.setSystemTime(new Date(date + 'T14:00:00Z'))
    try {
      renderDecemberWorkspace()
      const answer = probe.choices.find(choice => !choice.correct)!
      await user.click(await screen.findByRole('button', { name: answer.text }))
      await user.click(screen.getByRole('button', { name: 'I used a clue' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('Some progress could not be saved')
      expect(postReviewEvent).toHaveBeenCalledWith(expect.objectContaining({ eventType: 'transfer_probe', correct: false }))
      await user.click(screen.getByRole('button', { name: 'See deck summary' }))
      expect(screen.getByRole('region', { name: 'Day summary' })).toHaveTextContent('0 of 1 answered correctly.')
      expect(screen.getByRole('button', { name: 'Summary' })).toBeVisible()
    } finally {
      vi.useRealTimers()
    }
  })

  it('copies the learning packet when supported and exposes the text after a clipboard error', async () => {
    const user = userEvent.setup()
    const lab = inflammationLab.lab as GuidedLab
    const date = '2026-11-30'
    vi.mocked(fetchReviewCorpus).mockResolvedValue({ cards: [card], concepts, labs: [lab], diagrams: [], transferProbes: [] })
    vi.mocked(fetchReviewSnapshot).mockResolvedValue({
      ...emptyReviewSnapshot,
      session: {
        id: 'packet', studentId: 'release-review-test', localDate: date, dayType: 'weekday', cursor: 0,
        completedAt: null, labRuns: {}, deck: { localDate: date, dayPlan: decemberDayPlan(date), items: [],
          recommendedLabIds: [lab.id] },
      },
    })
    const clip = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('Denied'))
    vi.setSystemTime(new Date(date + 'T14:00:00Z'))
    try {
      renderDecemberWorkspace()
      await user.click(await screen.findByText('Learning packet for ChatGPT'))
      const copy = screen.getByRole('button', { name: 'Copy learning packet' })
      await user.click(copy)
      expect(await screen.findByText('Packet copied.')).toBeVisible()
      expect(clip).toHaveBeenCalledWith(expect.stringContaining(labTitleWithNumber(lab)))
      await user.click(copy)
      expect(await screen.findByText('Copy unavailable. Select and copy the text below.')).toBeVisible()
      expect(screen.getByText('Preview packet').closest('details')).toHaveAttribute('open')
    } finally {
      clip.mockRestore()
      vi.useRealTimers()
    }
  })
})

it('skips a missing question, returns from the plan to Today, and persists a lab challenge', async () => {
  const user = userEvent.setup()
  const date = '2026-11-30'
  const first = inflammationLab.lab.steps[0]!
  const lab: GuidedLab = {
    ...inflammationLab.lab,
    experiment: undefined,
    steps: [{
      id: first.id, kind: 'claim_check', prompt: 'Is this the source of the signal?',
      relationship: 'causal', maxRetries: 1, response: { expected: 'true' },
      feedback: { correct: 'The source released the signal.', incorrect: 'The source is documented.' },
      next: { correct: 'complete', incorrect: 'complete' },
    }],
  } as GuidedLab
  const deck: DailyDeck = {
    localDate: date, dayPlan: decemberDayPlan(date), recommendedLabIds: [lab.id],
    items: [{ id: 'missing-question', kind: 'question', segment: 'warmup', sitting: 'A', reason: 'Due', conceptKey: 'signaling' }],
  }
  vi.mocked(fetchReviewCorpus).mockResolvedValue({ cards: [], diagrams: [], labs: [lab], concepts, transferProbes: [] })
  vi.mocked(fetchReviewSnapshot).mockResolvedValue({
    ...emptyReviewSnapshot,
    session: { id: 'existing', studentId: 'release-review-test', localDate: date, dayType: 'weekday',
      deck, cursor: 0, labRuns: {}, completedAt: null },
  })
  vi.mocked(postReviewSession).mockRejectedValueOnce(new Error('Network session save failed')).mockResolvedValue(undefined)
  const newState = {
    questionId: 'confirmed-state', status: 'learning' as const, dueOn: date,
    intervalDays: 1, independentSuccessDates: [], justified: true, lastEventAt: date + 'T14:00:00Z',
  }
  vi.mocked(postReviewEvent).mockResolvedValueOnce({ duplicate: false, state: newState })
  vi.setSystemTime(new Date(date + 'T14:00:00Z'))
  try {
    renderDecemberWorkspace()
    await user.click(await screen.findByRole('button', { name: 'Skip' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Some progress could not be saved')
    expect(screen.getByRole('heading', { name: 'Deck complete' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Summary' }))
    const panel = screen.getByRole('region', { name: "Today's labs" })
    await user.click(within(panel).getByRole('button', { name: /Inflammation at a wound/ }))
    await user.click(screen.getByRole('button', { name: 'True' }))
    expect(postReviewEvent).toHaveBeenCalledWith(expect.objectContaining({
      eventType: 'lab_step', correct: true, independent: true, labId: lab.id,
    }))
    expect(postReviewSession).toHaveBeenCalledWith(expect.objectContaining({
      labRuns: { [lab.id]: expect.objectContaining({ completed: true }) },
    }))
    await user.click(screen.getByRole('button', { name: 'Restart' }))
    expect(screen.getByRole('button', { name: 'True' })).toBeEnabled()
    await user.click(screen.getByRole('button', { name: 'Close lab' }))
    await user.click(screen.getByRole('button', { name: 'December plan' }))
    await user.click(screen.getByRole('button', { name: /Tue Dec 1/ }))
    expect(await screen.findByRole('combobox', { name: 'Review date' })).toHaveValue('2026-12-01')
    expect(fetchReviewSnapshot).toHaveBeenCalledWith('release-review-test', '2026-12-01')
  } finally {
    vi.useRealTimers()
  }
})

it('checks claims, explains a flagged key, and starts a worked mechanism when it enters view', async () => {
  const user = userEvent.setup()
  const onVerifyClaim = vi.fn()
  const scenario = (complementLab.lab as GuidedLab).experiment!.scenarios[0]!
  const spec: ReviewCard = {
    ...card, polarity: 'negative', status: 'flagged', lesson: undefined,
    keyAudit: { storedKey: ['b'], disposition: 'flagged', note: 'The wording admits both interpretations.' },
  }
  let intersect: IntersectionObserverCallback | undefined
  const disconnect = vi.fn()
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: IntersectionObserverCallback) { intersect = callback }
    observe = vi.fn()
    disconnect = disconnect
  })
  try {
    const { unmount } = render(<VerifyMode
      card={spec} question={question} workedCase={scenario} pickedChoiceIds={['a']} missedChoiceIds={['a']}
      originalChoices={() => <aside>Original stem</aside>} optionRows={<p>Read each choice.</p>}
      onVerifyClaim={onVerifyClaim}
    />)
    const playback = within(screen.getByRole('group', { name: scenario.label + ' animation' }))
    expect(playback.getByRole('button', { name: 'Play' })).toBeVisible()
    act(() => intersect?.([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver))
    expect(playback.getByRole('button', { name: 'Pause' })).toBeVisible()
    const conceptTab = screen.getByRole('tab', { name: /Question & concepts/ })
    await user.keyboard('{End}')
    expect(screen.getByRole('heading', { name: /Stored key under review/ })).toBeVisible()
    expect(screen.getByText(spec.keyAudit!.note)).toBeVisible()
    await user.keyboard('{Home}')
    expect(conceptTab).toHaveFocus()
    await user.click(screen.getByRole('tab', { name: '3 Options' }))
    expect(screen.getByText(/stem asks for the exception/)).toBeVisible()
    await user.click(screen.getByText(/Check a claim from option/))
    const verifyClaim = within(screen.getAllByRole('group', { name: 'Is this claim true?' })[0]!)
    await user.click(verifyClaim.getByRole('button', { name: 'True' }))
    expect(onVerifyClaim).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Read each choice.')).toBeVisible()
    unmount()
    expect(disconnect).toHaveBeenCalledTimes(1)
  } finally {
    vi.unstubAllGlobals()
  }
})
