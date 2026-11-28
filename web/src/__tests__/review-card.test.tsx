import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ReviewQuestionCard } from '@/components/december-review/review-card'
import { verifyTargetChoiceId } from '@/components/december-review/verify-mode'
import immuneCards from '@/content/review/cards/batch-01-ch43-immune.json'
import type { ReviewCard } from '@/lib/review/content-schema'
import type { StudyQuestion } from '@/lib/study/types'

const card = (immuneCards as ReviewCard[]).find((entry) => entry.questionId === '2022-Q27')!

const question = {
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

function renderCard(needsJustification: boolean) {
  const handlers = { onAttempt: vi.fn(), onJustify: vi.fn(), onVerifyClaim: vi.fn(), onOpenLab: vi.fn() }
  render(
    <ReviewQuestionCard
      question={question}
      card={card}
      diagram={undefined}
      history={[]}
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

  it('opens Verify Mode on the wrong pick after a miss', async () => {
    const user = userEvent.setup()
    const handlers = renderCard(true)
    await user.click(screen.getByRole('radio', { name: /Choice a/ }))
    await user.click(screen.getByRole('button', { name: 'Submit · unsure' }))

    expect(handlers.onAttempt).toHaveBeenCalledWith({ correct: false, selectedChoiceIds: ['a'], confidence: 'unsure' })
    expect(screen.getByRole('heading', { name: 'Not yet · answer B' })).toBeInTheDocument()
    expect(screen.getByText(card.takeaway)).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Verify Mode' })).toBeInTheDocument()
  })

  it('asks for a proving justification after a correct answer that is not yet justified', async () => {
    const user = userEvent.setup()
    const handlers = renderCard(true)
    await user.click(screen.getByRole('radio', { name: /Choice b/ }))
    await user.click(screen.getByRole('button', { name: 'Submit · sure' }))

    const proving = card.justification.choices.find((choice) => choice.kind === 'proves')!
    await user.click(screen.getByRole('button', { name: proving.text }))
    expect(handlers.onJustify).toHaveBeenCalledWith('proves')
    expect(screen.queryByRole('region', { name: 'Verify Mode' })).not.toBeInTheDocument()
  })

  it('verifies the first wrong pick, or the key when the student was right', () => {
    expect(verifyTargetChoiceId(card, ['a'])).toBe('a')
    expect(verifyTargetChoiceId(card, ['b'])).toBe('b')
  })
})
