import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { DecemberReviewWorkspace } from '@/components/december-review/december-review-workspace'
import { GuidedPractice } from '@/components/december-review/guided-practice'
import { GuidedLabPlayer } from '@/components/december-review/guided-lab-player'
import { ReviewQuestionCard } from '@/components/december-review/review-card'
import { verifyTargetChoiceId } from '@/components/december-review/verify-mode'
import immuneCards from '@/content/review/cards/batch-01-ch43-immune.json'
import conceptData from '@/content/review/concept-lessons.json'
import inflammationLab from '@/content/review/labs/lab-acute-inflammation.json'
import { conceptLessonFor, labTitleWithNumber, type ConceptCatalog, type GuidedLab, type ReviewCard, type TransferProbe } from '@/lib/review/content-schema'
import { createLabRun } from '@/lib/review/lab-engine'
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
  const handlers = { onAttempt: vi.fn(), onJustify: vi.fn(), onVerifyClaim: vi.fn(), onOpenLab: vi.fn() }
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

  it('opens any step immediately and keeps the choices and transfer progress across tabs', async () => {
    const user = userEvent.setup()
    const handlers = renderCard(true)
    await user.click(screen.getByRole('radio', { name: /Choice a/ }))
    await user.click(screen.getByRole('button', { name: 'Submit · unsure' }))

    expect(handlers.onAttempt).toHaveBeenCalledWith({ correct: false, selectedChoiceIds: ['a'], confidence: 'unsure' })
    const [conceptsTab, transferTab, optionsTab, conclusionTab] = screen.getAllByRole('tab')
    expect(conceptsTab).toHaveAccessibleName('1 Question & concepts')
    expect(transferTab).toHaveAccessibleName('2 Transfer questions')
    expect(optionsTab).toHaveAccessibleName('3 Options')
    expect(conclusionTab).toHaveAccessibleName('4 Conclusion & traps')
    expect(conceptsTab).toHaveFocus()
    expect(screen.getByText('Answer B.')).not.toBeVisible()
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
    expect(within(practice).getByRole('heading', { name: followUp.prompt })).toHaveFocus()
    expect(within(practice).queryByText(correct.feedback!)).not.toBeInTheDocument()
    await user.click(within(practice).getByText('Review the concept diagram'))
    expect(within(practice).getByRole('figure', { name: 'Recruitment, drainage, and sealing at a wound' })).toBeVisible()
    await user.click(conclusionTab)
    expect(screen.getByText('Answer B.')).toBeVisible()
    expect(screen.getByText(card.lesson!.examTrap)).toBeVisible()
    expectOriginalChoices()
    await user.click(optionsTab)
    expect(screen.getAllByRole('img')).toHaveLength(5)
    expect(screen.getByText('Keep B')).toBeVisible()
    expect(within(reference).queryByRole('list', { name: 'Original answer choices' })).not.toBeInTheDocument()
    expect(screen.getByRole('tabpanel', { name: '3 Options' }).querySelector('.decemberOptions')?.children).toHaveLength(5)
    await user.click(transferTab)
    expect(within(practice).getByRole('heading', { name: followUp.prompt })).toBeVisible()
    await user.click(within(practice).getByRole('button', { name: followUp.choices[followUp.answerIndex].text }))
    await user.click(within(practice).getByRole('button', { name: 'Try the original again' }))
    expect(within(practice).getByRole('heading', { name: first.prompt })).toHaveFocus()
    await user.click(within(practice).getByRole('button', { name: correct.text }))
    expect(within(practice).getByRole('status')).toHaveTextContent(correct.feedback!)
    await user.click(within(practice).getByRole('button', { name: 'Next practice question' }))
    expect(within(practice).getByRole('heading', { name: second.prompt })).toBeVisible()
    expect(handlers.onJustify).not.toHaveBeenCalled()
  })

  it('offers concept-matched choices and feedback when the card has no separate worked lesson', async () => {
    const user = userEvent.setup()
    const spec = { ...card, lesson: undefined }
    renderCard(false, spec)
    await user.click(screen.getByRole('radio', { name: /Choice b/ }))
    await user.click(screen.getByRole('button', { name: 'Submit · unsure' }))
    await user.click(screen.getByRole('tab', { name: '4 Conclusion & traps' }))
    const distractorClaim = card.options[0].claims.find((claim) => claim.id === card.options[0].decisiveClaimId)!
    const conclusion = screen.getByRole('tabpanel', { name: '4 Conclusion & traps' })
    expect(within(conclusion).getByText(distractorClaim.correction!)).toBeVisible()
    await user.click(screen.getByRole('tab', { name: '2 Transfer questions' }))
    const lesson = conceptLessonFor(spec, concepts)!
    expect(screen.getByText('Question 1 of 6')).toBeVisible()
    expect(screen.getByRole('heading', { name: lesson.practice[0].prompt })).toBeVisible()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    const first = lesson.practice[0]
    const answer = first.choices[first.answerIndex]
    await user.click(screen.getByRole('button', { name: answer.text }))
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
    await user.click(screen.getByRole('button', { name: wrongFollowUp.text }))
    expect(screen.getByRole('status')).toHaveTextContent(followUp.choices[followUp.answerIndex].feedback!)
    await user.click(screen.getByRole('button', { name: 'Try the original again' }))
    await user.click(screen.getByRole('button', { name: item.choices[item.answerIndex].text }))
    await user.click(screen.getByRole('button', { name: 'Finish practice' }))
    expect(screen.getByText('0 of 1 correct on your first answer in this round.')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Practice again' }))
    expect(screen.getByRole('button', { name: wrong.text })).toBeEnabled()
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
    expect(screen.getByRole('status')).toHaveTextContent(first.choices[first.answerIndex].feedback!)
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

  await user.click(screen.getByRole('button', { name: 'Submit · unsure' }))
  await user.click(screen.getByRole('button', { name: 'See deck summary' }))
  expect(screen.getByRole('heading', { name: 'Deck complete' })).toBeVisible()
  expect(postReviewEvent).toHaveBeenCalledTimes(1)
  expect(postReviewSession).toHaveBeenCalledWith(expect.objectContaining({ cursor: 3 }))

  expect(screen.queryByRole('button', { name: /^Cards$/ })).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Question browser' }))
  await user.click(screen.getByRole('button', { name: 'Guided lessons' }))
  await user.click(screen.getByRole('button', { name: 'Show card without answering' }))
  expect(screen.getByRole('tab', { name: '2 Transfer questions' })).toBeVisible()
})
