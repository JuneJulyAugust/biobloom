import { ArrowRight, Check, GripVertical, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useChallengeDraft } from './review-drafts'

import type { LabStep } from '@/lib/review/content-schema'
import type { LabStepUserResponse } from '@/lib/review/lab-engine'
import type { LabSound } from './lab-sound'

export const CHALLENGE_ACTIONS: Record<LabStep['kind'], string> = {
  claim_check: 'Test a claim',
  clause_debug: 'Repair the reasoning',
  justification: 'Choose the explanation',
  classify: 'Match the pieces',
  route: 'Build the route',
  chain: 'Build the sequence',
  perturbation: 'Predict the changes',
  hotspot: 'Find the location',
  quantitative: 'Work out the result',
}

const DIRECTIONS = [
  { value: 'up', label: '↑ Increases' },
  { value: 'down', label: '↓ Decreases' },
  { value: 'unchanged', label: '→ Stays the same' },
] as const

type ChallengeProps = {
  step: LabStep
  onRespond: (response: LabStepUserResponse) => void
  playSound: (cue: LabSound) => void
}

export function LabChallenge({ step, onRespond, playSound }: ChallengeProps) {
  switch (step.kind) {
    case 'claim_check':
      return (
        <div className="labClaimPicks" role="group" aria-label="Judge the claim">
          <button type="button" className="secondaryAction" onClick={() => onRespond({ value: 'true' })}>True</button>
          <button type="button" className="secondaryAction" onClick={() => onRespond({ value: 'false' })}>False</button>
          <button type="button" className="prepTextButton" onClick={() => onRespond({ value: 'unsure' })}>I’m not sure</button>
        </div>
      )
    case 'hotspot':
      return <AnswerPicks choices={step.response.options} onPick={(regionId) => onRespond({ regionId })} />
    case 'justification':
    case 'quantitative':
      return <AnswerPicks choices={step.response.choices.map((choice) => ({ id: choice.id, label: 'text' in choice ? choice.text : choice.label }))} onPick={(choiceId) => onRespond({ choiceId })} />
    case 'clause_debug':
      return <RepairClaim step={step} onRespond={onRespond} playSound={playSound} />
    case 'classify':
      return <AssignmentBoard items={step.response.items} choices={step.response.bins.map((value) => ({ value, label: value }))} mode="match" onCheck={(assignments) => onRespond({ assignments })} playSound={playSound} />
    case 'perturbation':
      return <AssignmentBoard items={step.response.variables} choices={DIRECTIONS} mode="predict" onCheck={(predictions) => onRespond({ predictions })} playSound={playSound} />
    case 'route':
    case 'chain':
      return <SequenceBoard items={step.response.items} onCheck={(order) => onRespond({ order })} playSound={playSound} />
  }
}

function AnswerPicks({ choices, onPick, label = 'Choose an answer' }: {
  choices: readonly { id: string; label: string }[]
  onPick: (id: string) => void
  label?: string
}) {
  return (
    <div className="labAnswerPicks" role="group" aria-label={label}>
      {choices.map((choice, index) => (
        <button key={choice.id} type="button" onClick={() => onPick(choice.id)}>
          <span aria-hidden="true">{String.fromCharCode(65 + index)}</span>{choice.label}
        </button>
      ))}
    </div>
  )
}

function RepairClaim({ step, onRespond, playSound }: Omit<ChallengeProps, 'step'> & {
  step: Extract<LabStep, { kind: 'clause_debug' }>
}) {
  const [clause, setClause] = useChallengeDraft<string | null>('clause', null)
  const repairHeading = useRef<HTMLHeadingElement>(null)
  const selected = step.response.clauses.find(({ id }) => id === clause)
  useEffect(() => { if (selected) repairHeading.current?.focus({ preventScroll: true }) }, [selected])
  return selected ? (
    <div className="labBoard">
      <div className="labSelectedClause">
        <p><strong>Clause to fix</strong> {selected.text}</p>
        <button type="button" className="prepTextButton" onClick={() => setClause(null)}>Change clause</button>
      </div>
      <h5 ref={repairHeading} tabIndex={-1}>Choose a repair</h5>
      <AnswerPicks label="Choose a repair" choices={step.response.corrections.map(({ id, text }) => ({ id, label: text }))} onPick={(correctionId) => onRespond({ falseClauseId: selected.id, correctionId })} />
    </div>
  ) : (
    <div className="labBoard">
      <p className="labBoardInstruction">Choose the clause that breaks the explanation.</p>
      <AnswerPicks label="Choose the false clause" choices={step.response.clauses.map(({ id, text }) => ({ id, label: text }))} onPick={(id) => { playSound('place'); setClause(id) }} />
    </div>
  )
}

const DRAG_TYPE = 'application/x-biobloom-lab-piece'

function AssignmentBoard<Value extends string>({ items, choices, mode, onCheck, playSound }: {
  items: readonly { id: string; label: string }[]
  choices: readonly { value: Value; label: string }[]
  mode: 'match' | 'predict'
  onCheck: (answers: Record<string, Value>) => void
  playSound: (cue: LabSound) => void
}) {
  const [answers, setAnswers] = useChallengeDraft<Record<string, Value>>('placements', {})
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, items.findIndex(item => !Object.hasOwn(answers, item.id))))
  const active = items[activeIndex]!
  const count = Object.keys(answers).length
  const allPlaced = count === items.length
  const canDrag = mode === 'match'
  const nextFocus = useRef<'piece' | 'check' | null>(null)
  const piece = useRef<HTMLHeadingElement>(null)
  const check = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const target = nextFocus.current
    if (target) (target === 'check' ? check : piece).current?.focus({ preventScroll: true })
    nextFocus.current = null
  }, [activeIndex, count])

  function place(value: Value) {
    const nextAnswers = { ...answers, [active.id]: value }
    const next = items.findIndex(({ id }) => !Object.hasOwn(nextAnswers, id))
    nextFocus.current = next < 0 && !allPlaced ? 'check' : next >= 0 ? 'piece' : null
    setAnswers(nextAnswers)
    if (next >= 0) setActiveIndex(next)
    playSound('place')
  }

  return (
    <div className="labBoard">
      <div className="labBoardStatus">
        <p className="labBoardInstruction">{canDrag ? <>Choose a match for the highlighted piece.<span className="labDragHint"> You can also drag it.</span></> : 'Choose the direction of change for the highlighted variable.'}</p>
        <span aria-live="polite">{count} of {items.length} {canDrag ? 'matched' : 'predicted'}</span>
      </div>
      <div className="labPieceStrip" role="group" aria-label={canDrag ? 'Pieces to match' : 'Variables to predict'}>
        {items.map((item, index) => (
          <button type="button" key={item.id} aria-pressed={activeIndex === index} title={item.label}
            aria-label={`${item.label}${answers[item.id] ? ', answered' : ''}`} onClick={() => setActiveIndex(index)}>
            <span>{index + 1}</span>{answers[item.id] && <Check size={15} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <h5 className="labActivePiece" ref={piece} tabIndex={-1} draggable={canDrag} onDragStart={canDrag ? (event) => {
        event.dataTransfer.setData(DRAG_TYPE, active.id)
        event.dataTransfer.effectAllowed = 'move'
      } : undefined}>
        {canDrag && <GripVertical aria-hidden="true" size={19} />}{active.label}
      </h5>
      <div className="labMatchTargets" role="group" aria-label={`Choices for ${active.label}`}>
        {choices.map(({ value, label }) => (
          <button type="button" key={value} aria-pressed={answers[active.id] === value} onClick={() => place(value)}
            onDragOver={canDrag ? (event) => {
              if (event.dataTransfer.types.includes(DRAG_TYPE)) event.preventDefault()
            } : undefined} onDrop={canDrag ? (event) => {
              event.preventDefault()
              if (event.dataTransfer.getData(DRAG_TYPE) === active.id) place(value)
            } : undefined}>
            {label}
          </button>
        ))}
      </div>
      <button ref={check} type="button" className="primaryAction" disabled={!allPlaced} onClick={() => onCheck(answers)}>
        {canDrag ? 'Check matches' : 'Check predictions'}
      </button>
    </div>
  )
}

function SequenceBoard({ items, onCheck, playSound }: { items: string[]; onCheck: (order: string[]) => void; playSound: (cue: LabSound) => void }) {
  const [order, setOrder] = useChallengeDraft<string[]>('sequence', [])
  const available = items.filter((item) => !order.includes(item))
  const bank = useRef<HTMLDivElement>(null)
  const check = useRef<HTMLButtonElement>(null)
  const focusNext = useRef(false)
  useEffect(() => {
    if (!focusNext.current) return
    focusNext.current = false
    const target = available.length ? bank.current?.querySelector('button') : check.current
    target?.focus({ preventScroll: true })
  }, [available.length])
  return (
    <div className="labBoard">
      <p className="labBoardInstruction">Tap the pieces in the order they happen. Use Undo to change the last placement.</p>
      <ol className="labSequence" aria-label="Your sequence" aria-live="polite">
        {items.map((item, index) => (
          <li key={item} data-filled={index < order.length}><span>{index + 1}</span>{order[index] ?? (index === order.length ? 'Place the next piece' : 'Open')}</li>
        ))}
      </ol>
      {available.length > 0 && <div className="labSequenceBank" role="group" aria-label="Pieces to place" ref={bank}>
        {available.map((item) => (
          <button key={item} type="button" className="secondaryAction" onClick={() => {
            focusNext.current = true
            setOrder([...order, item])
            playSound('place')
          }}><ArrowRight size={16} aria-hidden="true" />{item}</button>
        ))}
      </div>}
      <div className="reviewActions">
        <button className="secondaryAction compact" type="button" disabled={!order.length} onClick={() => setOrder(order.slice(0, -1))}>
          <Undo2 size={16} aria-hidden="true" /> Undo
        </button>
        <button ref={check} className="primaryAction" type="button" disabled={available.length > 0} onClick={() => onCheck(order)}>Check sequence</button>
      </div>
    </div>
  )
}

type AnswerRow = { label: string; picked: string | undefined; expected: string | undefined }

function responseRows(step: LabStep, response: LabStepUserResponse): AnswerRow[] {
  switch (step.kind) {
    case 'classify':
      return step.response.items.map(({ id, label, expectedBin }) => ({ label, picked: 'assignments' in response ? response.assignments[id] : undefined, expected: expectedBin }))
    case 'perturbation':
      return step.response.variables.map(({ id, label, expected }) => ({
        label,
        picked: DIRECTIONS.find(({ value }) => 'predictions' in response && response.predictions[id] === value)?.label,
        expected: DIRECTIONS.find(({ value }) => expected === value)?.label,
      }))
    case 'route':
    case 'chain':
      return step.response.expectedOrder.map((expected, index) => ({ label: `Position ${index + 1}`, picked: 'order' in response ? response.order[index] : undefined, expected }))
    case 'clause_debug':
      return [
        { label: 'False clause', picked: step.response.clauses.find(({ id }) => 'falseClauseId' in response && response.falseClauseId === id)?.text, expected: step.response.clauses.find(({ id }) => id === step.response.falseClauseId)?.text },
        { label: 'Repair', picked: step.response.corrections.find(({ id }) => 'correctionId' in response && response.correctionId === id)?.text, expected: step.response.corrections.find(({ id }) => id === step.response.correctCorrectionId)?.text },
      ]
    case 'claim_check':
      return [{label: 'Judgment', picked: 'value' in response ? response.value : undefined, expected: step.response.expected}]
    case 'hotspot':
      return [{label: 'Location', picked: step.response.options.find(o => 'regionId' in response && o.id === response.regionId)?.label,
        expected: step.response.options.find(o => o.id === step.response.correctRegionId)?.label}]
    case 'justification':
    case 'quantitative': {
      const choices = step.response.choices.map(o => ({id: o.id, label: 'text' in o ? o.text : o.label}))
      return [{label: 'Answer', picked: choices.find(o => 'choiceId' in response && o.id === response.choiceId)?.label,
        expected: choices.find(o => o.id === step.response.correctChoiceId)?.label}]
    }
  }
}

export function LabResponseReview({ step, response, retrying }: { step: LabStep; response: LabStepUserResponse; retrying: boolean }) {
  const rows = responseRows(step, response)
  if (!rows.length) return null
  return (
    <ul className="labResponseReview" aria-label="Response breakdown">
      {rows.map(({ label, picked, expected }) => (
        <li key={label} data-match={picked === expected}>
          <strong>{label}</strong>
          {picked === expected ? <span className="labMatched"><Check size={16} aria-hidden="true" /> {expected}</span> : (
            <><span>Your choice <b>{picked ?? '—'}</b></span>{retrying ? <span>Recheck this piece</span> : <span>Expected <b>{expected}</b></span>}</>
          )}
        </li>
      ))}
    </ul>
  )
}
