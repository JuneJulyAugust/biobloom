import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { LabChallenge, LabResponseReview } from '@/components/december-review/lab-challenge'
import type { LabStep } from '@/lib/review/content-schema'
import { evaluateLabStep, type LabStepUserResponse } from '@/lib/review/lab-engine'

const stage = {
  id: 'stage', relationship: 'functional' as const, prompt: 'Explain the mechanism.',
  feedback: { correct: 'Correct mechanism.', incorrect: 'Recheck the order.' },
  next: { correct: 'complete', incorrect: 'complete' }, maxRetries: 2,
}

function showChallenge(step: LabStep) {
  const respond = vi.fn<(response: LabStepUserResponse) => void>()
  const playSound = vi.fn()
  const user = userEvent.setup()
  const element = render(<LabChallenge step={step} onRespond={respond} playSound={playSound} />)
  return { ...element, user, respond, playSound }
}

describe('review lab challenges', () => {
  it('submits each claim response and gives a next step for uncertainty', async () => {
    const step = { ...stage, kind: 'claim_check', response: { expected: 'false' } } as const
    const { user, respond } = showChallenge(step)
    for (const title of ['True', 'False', 'I’m not sure']) await user.click(screen.getByRole('button', { name: title }))
    expect(respond.mock.calls.flat()).toEqual([{ value: 'true' }, { value: 'false' }, { value: 'unsure' }])
    expect(evaluateLabStep(step, { value: 'unsure' })).toEqual({ outcome: 'unsure', feedback: stage.feedback.incorrect })
  })

  it('can change the clause before choosing its repair and shows what was missed', async () => {
    const step: LabStep = {
      ...stage, kind: 'clause_debug',
      response: {
        clauses: [{ id: 'location', text: 'Location claim' }, { id: 'direction', text: 'Direction claim' }],
        falseClauseId: 'direction',
        corrections: [{ id: 'reverse', text: 'Reverse the direction' }, { id: 'remove', text: 'Remove the signal' }],
        correctCorrectionId: 'reverse',
      },
    }
    const { user, respond, playSound, rerender } = showChallenge(step)
    await user.click(screen.getByRole('button', { name: 'Location claim' }))
    expect(screen.getByRole('heading', { name: 'Choose a repair' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Change clause' }))
    await user.click(screen.getByRole('button', { name: 'Direction claim' }))
    await user.click(screen.getByRole('button', { name: 'Remove the signal' }))
    expect(playSound).toHaveBeenCalledTimes(2)
    const response = respond.mock.lastCall![0]
    expect(response).toEqual({ falseClauseId: 'direction', correctionId: 'remove' })
    expect(evaluateLabStep(step, response).outcome).toBe('incorrect')
    rerender(<LabResponseReview step={step} response={response} retrying />)
    expect(screen.getByText('Recheck this piece')).toBeVisible()
    expect(screen.queryByText('Reverse the direction')).toBeNull()
    rerender(<LabResponseReview step={step} response={response} retrying={false} />)
    expect(screen.getByText('Reverse the direction')).toBeVisible()
  })

  it('matches pieces with keyboard, reassignment, and a valid drop', async () => {
    const step: LabStep = {
      ...stage, kind: 'classify',
      response: { bins: ['Cell', 'Molecule'], items: [
        { id: 'phagocyte', label: 'Phagocyte', expectedBin: 'Cell' },
        { id: 'signal', label: 'Signal', expectedBin: 'Molecule' },
      ] },
    }
    const { user, respond, rerender } = showChallenge(step)
    const check = screen.getByRole('button', { name: 'Check matches' })
    expect(check).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Molecule' }))
    const piece = screen.getByRole('heading', { name: 'Signal' })
    expect(piece).toHaveFocus()
    const cell = screen.getByRole('button', { name: 'Cell' })
    const transfer = { setData: vi.fn(), getData: vi.fn(() => 'wrong-piece'), types: ['text/plain'], effectAllowed: 'none' }
    fireEvent.dragStart(piece, { dataTransfer: transfer })
    expect(transfer.setData).toHaveBeenCalledWith('application/x-biobloom-lab-piece', 'signal')
    fireEvent.dragOver(cell, { dataTransfer: transfer })
    fireEvent.drop(cell, { dataTransfer: transfer })
    expect(check).toBeDisabled()
    transfer.types = ['application/x-biobloom-lab-piece']
    transfer.getData.mockReturnValue('signal')
    fireEvent.dragOver(cell, { dataTransfer: transfer })
    fireEvent.drop(cell, { dataTransfer: transfer })
    expect(check).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Phagocyte, answered' }))
    await user.click(screen.getByRole('button', { name: 'Cell' }))
    await user.click(check)
    const response = respond.mock.lastCall![0]
    expect(response).toEqual({ assignments: { phagocyte: 'Cell', signal: 'Cell' } })
    rerender(<LabResponseReview step={step} response={response} retrying={false} />)
    const results = within(screen.getByRole('list', { name: 'Response breakdown' }))
    expect(results.getAllByRole('listitem').map(row => row.dataset.match)).toEqual(['true', 'false'])
    expect(results.getByText('Molecule')).toBeVisible()
  })

  it('makes a prediction for each variable and checks the whole submission', async () => {
    const step: LabStep = {
      ...stage, kind: 'perturbation',
      response: { variables: [{ id: 'gradient', label: 'Gradient', expected: 'up' }, { id: 'uptake', label: 'Uptake', expected: 'down' }] },
    }
    const { user, respond, rerender } = showChallenge(step)
    expect(screen.getByRole('heading', { name: 'Gradient' })).toHaveAttribute('draggable', 'false')
    await user.click(screen.getByRole('button', { name: /Increases/ }))
    await user.click(screen.getByRole('button', { name: /Stays the same/ }))
    await user.click(screen.getByRole('button', { name: 'Check predictions' }))
    const response = respond.mock.lastCall![0]
    expect(response).toEqual({ predictions: { gradient: 'up', uptake: 'unchanged' } })
    rerender(<LabResponseReview step={step} response={response} retrying={false} />)
    expect(screen.getByText(/Decreases/)).toBeVisible()
  })

  it.each(['route', 'chain'] as const)('places each %s event once and can undo a placement', async kind => {
    const step: LabStep = { ...stage, kind, response: { items: ['Later', 'Earlier'], expectedOrder: ['Earlier', 'Later'] } }
    const { user, respond, rerender } = showChallenge(step)
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Later' }))
    expect(screen.getByRole('button', { name: 'Earlier' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    await user.click(screen.getByRole('button', { name: 'Earlier' }))
    await user.click(screen.getByRole('button', { name: 'Later' }))
    const check = screen.getByRole('button', { name: 'Check sequence' })
    expect(check).toHaveFocus()
    await user.click(check)
    const response = respond.mock.lastCall![0]
    expect(response).toEqual({ order: ['Earlier', 'Later'] })
    rerender(<LabResponseReview step={step} response={response} retrying={false} />)
    expect(screen.getByText('Position 2').closest('li')).toHaveAttribute('data-match', 'true')
  })

  it.each([
    {
      ...stage, kind: 'hotspot', response: { options: [{ id: 'inner', label: 'Inner layer' }, { id: 'outer', label: 'Outer layer' }], correctRegionId: 'inner' },
    },
    {
      ...stage, kind: 'quantitative', response: { choices: [{ id: 'inner', label: 'Inner layer' }, { id: 'outer', label: 'Outer layer' }], correctChoiceId: 'inner' },
    },
    {
      ...stage, kind: 'justification', response: { choices: [{ id: 'inner', text: 'Inner layer', kind: 'proves' }, { id: 'outer', text: 'Outer layer', kind: 'false' }], correctChoiceId: 'inner' },
    },
  ] satisfies LabStep[])('reports a missing or incorrect $kind selection', async step => {
    const { user, respond, rerender } = showChallenge(step)
    await user.click(screen.getByRole('button', { name: 'Outer layer' }))
    const response = respond.mock.lastCall![0]
    expect(evaluateLabStep(step, response).outcome).toBe('incorrect')
    rerender(<LabResponseReview step={step} response={response} retrying={false} />)
    expect(screen.getByText('Inner layer')).toBeVisible()
    expect(screen.getByText('Outer layer')).toBeVisible()
    rerender(<LabResponseReview step={step} response={{ value: 'unsure' }} retrying />)
    expect(screen.getByText('—')).toBeVisible()
  })
})
