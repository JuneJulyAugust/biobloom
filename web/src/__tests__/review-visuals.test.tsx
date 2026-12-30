import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { DecemberPlan } from '@/components/december-review/december-plan'
import { LabExperimentPlayer } from '@/components/december-review/lab-experiment'
import { ReviewDiagram } from '@/components/december-review/review-diagram'
import { LabCover, ReviewFigure } from '@/components/december-review/review-figure'
import immuneCards from '@/content/review/cards/batch-01-ch43-immune.json'
import complementLab from '@/content/review/labs/lab-complement-antibodies.json'
import type { DiagramSpec, GuidedLab, ReviewCard, ReviewIllustration } from '@/lib/review/content-schema'
import type { ReviewState } from '@/lib/review/scheduler'

const diagram: DiagramSpec = {
  id: 'hormone-regulation', kind: 'feedback', title: 'Hormone regulation',
  altText: 'A signal inhibits a target', caption: 'Compare the pathways.',
  regions: [
    { id: 'source', label: 'Gland', badge: 'Signal source', sublabel: 'Sensor', items: ['Stimulus'], tone: 'hormone' },
    { id: 'target', label: 'Target', sublabel: 'Effector', tone: 'cell' },
    { id: 'control', label: 'Control', tone: 'cell' },
  ],
  arrows: [
    { id: 'a', from: 'source', to: 'target', label: 'Negative feedback', style: 'inhibit' },
    { id: 'b', from: 'target', to: 'control', label: 'Blocked path', style: 'broken', tone: 'alert' },
    { id: 'c', from: 'source', to: 'control', label: 'Exchange', direction: 'bidirectional' },
    { id: 'd', from: 'control', to: 'target', label: 'Forward' },
  ],
  annotations: [
    { id: 'note', regionId: 'source', text: 'Detects the change', tone: 'hormone' },
    { id: 'overall', text: 'Read the arrow direction' },
  ],
}

describe('review diagrams and figures', () => {
  it('renders arrow semantics, accessible captions, and notes', () => {
    const { container, rerender } = render(<ReviewDiagram spec={diagram} />)
    const figure = screen.getByRole('figure', { name: diagram.altText })
    expect(within(figure).getByText(diagram.caption)).toBeVisible()
    expect(within(figure).getByText('Signal source')).toBeVisible()
    expect(within(figure).getByText('Stimulus')).toBeVisible()
    expect(within(figure).getByText('Read the arrow direction')).toBeVisible()
    expect(within(figure).getByRole('img', { name: 'inhibits' })).toBeVisible()
    expect(within(figure).getByRole('img', { name: 'does not happen' })).toBeVisible()
    expect(container.querySelector('g[data-style="inhibit"] path')?.getAttribute('marker-end')).toMatch(/^url\(#.+\)$/)
    const exchange = within(figure).getByRole('img', { name: 'in both directions' }).querySelector('path[marker-start]')!
    expect(exchange.getAttribute('marker-start')).toEqual(exchange.getAttribute('marker-end'))
    expect(container.querySelectorAll('.reviewRegion[data-state="normal"]')).toHaveLength(3)

    rerender(<ReviewDiagram spec={diagram} state={{ hideLabels: ['source', 'a'], highlightRegions: ['target'] }} focusRegionId="control" compact />)
    const exercise = screen.getByRole('figure', { name: diagram.title })
    expect(within(exercise).queryByText('Signal source')).toBeNull()
    expect(within(exercise).queryByText('Negative feedback')).toBeNull()
    expect(within(exercise).queryByText(diagram.caption)).toBeNull()
    expect(within(exercise).queryByText('Read the arrow direction')).toBeNull()
    expect(container.querySelectorAll('.reviewRegion[data-state="focus"]')).toHaveLength(2)
    expect(container.querySelectorAll('.reviewRegion[data-state="dim"]')).toHaveLength(1)
  })

  it('renders a non-directional comparison without a redundant arrow legend', () => {
    const { container } = render(<ReviewDiagram spec={{ ...diagram, kind: 'compare', arrows: [], annotations: [] }}
      state={{ dimRegions: ['target'] }} />)
    expect(screen.getByText('Target').closest('.reviewRegion')).toHaveAttribute('data-state', 'dim')
    expect(screen.getByText('Control').closest('.reviewRegion')).toHaveAttribute('data-state', 'normal')
    expect(container.querySelector('.reviewConnections')).toBeNull()
    expect(container.querySelector('svg')).toBeNull()
  })

  it('keeps figures inline and supports closing by button, image, or backdrop', async () => {
    const user = userEvent.setup()
    const figure: ReviewIllustration = {
      src: '/review/figure.webp', alt: 'Chamber anatomy', caption: 'Compare the ventricles.',
      source: { label: 'Figure reference', url: 'https://example.test/figure' },
    }
    const { container, rerender } = render(<ReviewFigure figure={figure} />)
    expect(screen.getByRole('img', { name: figure.alt })).toHaveAttribute('src', figure.src)
    expect(screen.getByRole('link', { name: figure.source.label })).toHaveAttribute('href', figure.source.url)
    const dialog = container.querySelector('dialog')!
    dialog.showModal = vi.fn(() => { dialog.open = true })
    dialog.close = vi.fn(() => { dialog.open = false; fireEvent(dialog, new Event('close')) })
    const open = () => user.click(screen.getByRole('button', { name: 'Enlarge: Chamber anatomy' }))
    await open()
    expect(dialog).toHaveAttribute('open')
    const enlarged = within(dialog).getByRole('button', { name: 'Close enlarged figure' })
    const zoom = within(dialog).getByRole('button', { name: 'Zoom in' })
    const shrink = within(dialog).getByRole('button', { name: 'Zoom out' })
    expect(shrink).toBeDisabled()
    for (let i = 0; i < 6; i++) await user.click(zoom)
    expect(zoom).toBeDisabled()
    expect(enlarged).toHaveStyle({width: '400%'})
    await user.click(shrink)
    expect(enlarged).toHaveStyle({width: '350%'})
    await user.click(within(dialog).getByRole('button', {name: 'Fit figure'}))
    expect(enlarged).toHaveStyle({width: '100%'})
    expect(within(dialog).getByText(figure.caption, {exact: false})).toBeVisible()
    fireEvent.click(dialog.firstElementChild!)
    expect(dialog).toHaveAttribute('open')
    await user.click(within(dialog).getByRole('button', { name: 'Close figure' }))
    expect(dialog).not.toHaveAttribute('open')
    await open()
    await user.click(within(dialog).getByRole('button', { name: 'Close enlarged figure' }))
    expect(dialog).not.toHaveAttribute('open')
    await open()
    fireEvent.click(dialog)
    expect(dialog).not.toHaveAttribute('open')

    rerender(<><ReviewFigure figure={{ ...figure, source: { label: figure.source.label } }} /><LabCover labId="lab-acute-inflammation" /></>)
    expect(screen.queryByRole('link', { name: figure.source.label })).toBeNull()
    expect(screen.getByText(figure.source.label, { exact: false })).toBeVisible()
    expect(container.querySelector('.decemberLabCover')).toHaveAttribute('src', '/review/labs/lab-acute-inflammation.webp')
  })
})

describe('December review plan', () => {
  it('opens a review day, shows January follow-up, and uses empty progress messages', async () => {
    const user = userEvent.setup()
    const onSelectDate = vi.fn()
    render(<DecemberPlan selectedDate="2026-12-09" states={{}} events={[]} cardsById={{}} onSelectDate={onSelectDate} />)
    expect(screen.getByRole('button', { name: 'Week 2' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: /Wed Dec 9/ }))
    expect(onSelectDate).toHaveBeenCalledWith('2026-12-09')
    expect(screen.getByText(/mastery record begins/)).toBeVisible()
    expect(screen.getByText(/Patterns appear/)).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'January follow-up' }))
    expect(within(screen.getByRole('list', { name: 'January study plan' })).getAllByRole('listitem')).toHaveLength(5)
    expect(screen.getByRole('link', { name: /Jan 1 · 2021 USABO Open/ })).toHaveAttribute('href', '/?study=mock&year=2021')
    expect(screen.getByRole('link', { name: /Jan 6 · BioBloom original A/ })).toHaveAttribute('href', '/?study=mock&paper=original-a')
    expect(screen.queryByRole('link', { name: /2026 USABO Open/ })).toBeNull()
    expect(screen.getByRole('link', { name: 'January study map' })).toHaveAttribute('href', '/?study=mock&paper=open-study')
    await user.click(screen.getByRole('button', { name: 'Week 4' }))
    expect(screen.getByRole('button', { name: /Wed Dec 23/ })).toBeVisible()
    expect(screen.queryByRole('button', { name: /Dec 26/ })).toBeNull()
  })

  it('shows mastery totals and evidence from independent review events', () => {
    const card = (immuneCards as ReviewCard[]).find(item => item.questionId === '2022-Q27')!
    const chosen = card.options.find(option => option.trap)!
    const state: ReviewState = {
      questionId: card.questionId, status: 'repair', dueOn: '2026-12-01',
      intervalDays: 1, independentSuccessDates: [], justified: true, lastEventAt: '2026-12-01T00:00:00Z',
    }
    render(<DecemberPlan selectedDate="2027-01-01" states={{ [card.questionId]: state, second: { ...state, questionId: 'second' } }}
      cardsById={{ [card.questionId]: card }} onSelectDate={vi.fn()} events={[
        { eventType: 'card_attempt', questionId: card.questionId, selectedChoiceIds: [chosen.choiceId], correct: false, independent: true },
        { eventType: 'justification_probe', questionId: card.questionId, selectedChoiceIds: [], correct: true, independent: true, justificationKind: 'proves' },
        { eventType: 'transfer_probe', questionId: card.questionId, selectedChoiceIds: [], correct: true, independent: true },
      ]} />)
    expect(screen.getByText('Needs repair').nextSibling).toHaveTextContent('2')
    expect(screen.getByText('Mastered').nextSibling).toHaveTextContent('0')
    expect(screen.getByRole('table')).toHaveTextContent('1 (100%)')
    expect(screen.getByText('Justified answers').nextSibling).toHaveTextContent('1/1')
    expect(screen.getByText('Delayed checks correct').nextSibling).toHaveTextContent('1/1')
  })
})

it('lets a learner jump between concrete cases and prints a shared reference figure and table', async () => {
  const user = userEvent.setup()
  const original = complementLab.lab as GuidedLab
  const experiment = original.experiment!
  const [first, second] = experiment.scenarios
  const lab: GuidedLab = {
    ...original, supplemental: true,
    figures: [{ src: '/review/shared.webp', alt: 'Shared membrane illustration', caption: 'Inspect the membrane.',
      source: { label: 'Source figure' } }],
    referenceTables: [{ workedExample: true, title: 'Compare stages', headers: ['Stage', 'Result'], rows: [['Assembly', 'Pore']] }],
  }
  const props = { lab, experiment, active: true, nextLabel: 'Go to challenges',
    onSelect: vi.fn(), onStartChallenges: vi.fn(), playSound: vi.fn() }
  const { rerender } = render(<LabExperimentPlayer {...props} scenarioId={first!.id} />)
  const cases = within(screen.getByRole('navigation', { name: 'Jump to a case' }))
  await user.click(cases.getByRole('button', { name: second!.label }))
  expect(props.onSelect).toHaveBeenCalledWith(second!.id)
  rerender(<LabExperimentPlayer {...props} scenarioId={second!.id} />)
  const inactiveCase = screen.getByRole('group', { name: first!.label + ' animation' })
  const guide = within(screen.getAllByRole('list', { name: 'Study one stage at a time' })[0]!)
  const stage = guide.getAllByRole('button')[1]!
  await user.click(stage)
  expect(stage).toHaveAttribute('aria-current', 'step')
  expect(inactiveCase.querySelector('svg[data-scene]')).toHaveAttribute('data-stage', '1')
  const play = within(inactiveCase).getByRole('button', { name: 'Replay' })
  await user.click(play)
  expect(props.onSelect).toHaveBeenLastCalledWith(first!.id)
  act(() => { document.dispatchEvent(new Event('visibilitychange')) })
  expect(screen.getByRole('img', { name: 'Shared membrane illustration' })).toBeVisible()
  await user.click(cases.getByRole('button', { name: 'Worked example' }))
  expect(screen.getByRole('heading', { name: 'Compare stages' })).toHaveFocus()
  expect(within(screen.getByRole('region', { name: 'Compare stages' })).getByRole('cell', { name: 'Pore' })).toBeVisible()
  expect(screen.getByText(/Related Open questions/)).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Go to challenges' }))
  expect(props.onStartChallenges).toHaveBeenCalledTimes(1)
})
