import { RotateCcw } from 'lucide-react'
import { useState } from 'react'

import { ReviewDiagram } from '@/components/december-review/review-diagram'
import {
  RELATIONSHIP_METADATA,
  TRAP_LABELS,
  type DiagramSpec,
  type GuidedLab,
  type LabStep,
  type RelationshipKind,
} from '@/lib/review/content-schema'
import {
  advanceLabRun,
  createLabRun,
  evaluateLabStep,
  type LabRunState,
  type LabStepUserResponse,
} from '@/lib/review/lab-engine'

type StepFeedback = {
  stepId: string
  outcome: 'correct' | 'incorrect' | 'unsure'
  text: string
  retrying: boolean
}

export function GuidedLabPlayer({ lab, diagramsById, run, onRunChange, onStep, onClose }: {
  lab: GuidedLab
  diagramsById: Map<string, DiagramSpec>
  run: LabRunState | undefined
  onRunChange: (run: LabRunState) => void
  onStep?: (step: LabStep, outcome: StepFeedback['outcome']) => void
  onClose: () => void
}) {
  const activeRun = run ?? createLabRun(lab)
  const [feedback, setFeedback] = useState<StepFeedback | null>(null)
  const stepsById = new Map(lab.steps.map((step) => [step.id, step]))
  const shownStep = feedback ? stepsById.get(feedback.stepId) : stepsById.get(activeRun.currentStepId)

  function respond(step: LabStep, response: LabStepUserResponse) {
    const evaluation = evaluateLabStep(step, response)
    const next = advanceLabRun(lab, activeRun, response)
    setFeedback({
      stepId: step.id,
      outcome: evaluation.outcome,
      text: evaluation.feedback,
      retrying: next.currentStepId === step.id,
    })
    onRunChange(next)
    onStep?.(step, evaluation.outcome)
  }

  return (
    <article className="prepSurface decemberLab" aria-label={lab.title}>
      <header className="decemberLabHeader">
        <div>
          <div className="prepQuestionMeta">Guided lab · week {lab.week} · about {lab.estimatedMinutes} min</div>
          <h3>{lab.title}</h3>
          <p className="decemberLabTraps">Targets: {lab.targetTraps.map((trap) => TRAP_LABELS[trap]).join(' · ')}</p>
        </div>
        <div className="decemberLabHeaderActions">
          <button className="secondaryAction compact" onClick={() => { setFeedback(null); onRunChange(createLabRun(lab)) }} type="button">
            <RotateCcw aria-hidden="true" size={15} /> Restart
          </button>
          <button className="secondaryAction compact" onClick={onClose} type="button">Close lab</button>
        </div>
      </header>
      <progress
        aria-label="Lab progress"
        className="decemberLabProgress"
        max={lab.steps.length}
        value={activeRun.completed ? lab.steps.length : resolvedStepCount(activeRun, stepsById)}
      />
      {activeRun.completed && !feedback ? (
        <LabSummary lab={lab} run={activeRun} />
      ) : shownStep ? (
        <LabStepView
          key={`${shownStep.id}:${feedback ? 'feedback' : activeRun.attemptsOnCurrentStep}`}
          step={shownStep}
          diagram={shownStep.diagramSpecId ? diagramsById.get(shownStep.diagramSpecId) : undefined}
          feedback={feedback}
          onRespond={(response) => respond(shownStep, response)}
          onContinue={() => setFeedback(null)}
        />
      ) : null}
    </article>
  )
}

/** A history record resolves its step unless it was a miss that still had retries left. */
function resolvedStepCount(run: LabRunState, stepsById: Map<string, LabStep>): number {
  return run.history.filter((record) =>
    record.outcome !== 'incorrect' || record.attemptsOnStep >= (stepsById.get(record.stepId)?.maxRetries ?? 1),
  ).length
}

function LabSummary({ lab, run }: { lab: GuidedLab; run: LabRunState }) {
  const byRelationship = new Map<RelationshipKind, { correct: number; total: number }>()
  for (const record of run.history) {
    const entry = byRelationship.get(record.relationship) ?? { correct: 0, total: 0 }
    entry.total += 1
    if (record.outcome === 'correct') entry.correct += 1
    byRelationship.set(record.relationship, entry)
  }
  return (
    <section className="decemberLabSummary">
      <h4>Lab complete</h4>
      <p>Held-out transfer probes for {lab.title.toLowerCase()} unlock in your deck three days from now.</p>
      <ul>
        {[...byRelationship].map(([kind, { correct, total }]) => (
          <li key={kind}><strong>{RELATIONSHIP_METADATA[kind].label}</strong> {correct} of {total} first-pass answers correct</li>
        ))}
      </ul>
    </section>
  )
}

function LabStepView({ step, diagram, feedback, onRespond, onContinue }: {
  step: LabStep
  diagram: DiagramSpec | undefined
  feedback: StepFeedback | null
  onRespond: (response: LabStepUserResponse) => void
  onContinue: () => void
}) {
  const locked = feedback !== null
  return (
    <section className="decemberLabStep">
      <p className="decemberGuiding">
        <strong>{RELATIONSHIP_METADATA[step.relationship].label}</strong> · {RELATIONSHIP_METADATA[step.relationship].guidingQuestion}
      </p>
      {step.teachNote && <p className="decemberTeachNote">{step.teachNote}</p>}
      {diagram && <ReviewDiagram spec={diagram} state={step.diagramState} compact />}
      <h4 className="decemberStepPrompt">{step.prompt}</h4>
      <StepInput step={step} locked={locked} onRespond={onRespond} />
      {feedback && (
        <div className="decemberStepFeedback" data-outcome={feedback.outcome} role="status">
          <p>{feedback.text}</p>
          <button className="primaryAction" onClick={onContinue} type="button">{feedback.retrying ? 'Try again' : 'Continue'}</button>
        </div>
      )}
    </section>
  )
}

function StepInput({ step, locked, onRespond }: {
  step: LabStep
  locked: boolean
  onRespond: (response: LabStepUserResponse) => void
}) {
  switch (step.kind) {
    case 'claim_check':
      return (
        <div className="decemberSegmented" role="group" aria-label="Is the claim true?">
          <button type="button" disabled={locked} onClick={() => onRespond({ value: 'true' })}>True</button>
          <button type="button" disabled={locked} onClick={() => onRespond({ value: 'false' })}>False</button>
          <button type="button" disabled={locked} onClick={() => onRespond({ value: 'unsure' })}>Not sure</button>
        </div>
      )
    case 'justification':
    case 'quantitative': {
      const choices = step.kind === 'justification'
        ? step.response.choices.map((choice) => ({ id: choice.id, label: choice.text }))
        : step.response.choices
      return (
        <div className="decemberChoiceList">
          {choices.map((choice) => (
            <button key={choice.id} type="button" disabled={locked} onClick={() => onRespond({ choiceId: choice.id })}>{choice.label}</button>
          ))}
        </div>
      )
    }
    case 'hotspot':
      return (
        <div className="decemberChoiceList">
          {step.response.options.map((option) => (
            <button key={option.id} type="button" disabled={locked} onClick={() => onRespond({ regionId: option.id })}>{option.label}</button>
          ))}
        </div>
      )
    case 'clause_debug':
      return <ClauseDebugInput step={step} locked={locked} onRespond={onRespond} />
    case 'classify':
      return <ClassifyInput step={step} locked={locked} onRespond={onRespond} />
    case 'route':
    case 'chain':
      return <OrderInput items={step.response.items} locked={locked} onRespond={onRespond} />
    case 'perturbation':
      return <PerturbationInput step={step} locked={locked} onRespond={onRespond} />
  }
}

function ClauseDebugInput({ step, locked, onRespond }: {
  step: Extract<LabStep, { kind: 'clause_debug' }>
  locked: boolean
  onRespond: (response: LabStepUserResponse) => void
}) {
  const [falseClauseId, setFalseClauseId] = useState<string | null>(null)
  const [correctionId, setCorrectionId] = useState<string | null>(null)
  return (
    <div className="decemberClauseDebug">
      <p className="decemberInputLabel">1. Tap the false clause</p>
      <div className="decemberChoiceList">
        {step.response.clauses.map((clause) => (
          <button key={clause.id} type="button" aria-pressed={falseClauseId === clause.id} disabled={locked} onClick={() => setFalseClauseId(clause.id)}>{clause.text}</button>
        ))}
      </div>
      <p className="decemberInputLabel">2. Choose the correction</p>
      <div className="decemberChoiceList">
        {step.response.corrections.map((correction) => (
          <button key={correction.id} type="button" aria-pressed={correctionId === correction.id} disabled={locked || !falseClauseId} onClick={() => setCorrectionId(correction.id)}>{correction.text}</button>
        ))}
      </div>
      <button className="primaryAction" disabled={locked || !falseClauseId || !correctionId} onClick={() => onRespond({ falseClauseId: falseClauseId!, correctionId: correctionId! })} type="button">Check</button>
    </div>
  )
}

function ClassifyInput({ step, locked, onRespond }: {
  step: Extract<LabStep, { kind: 'classify' }>
  locked: boolean
  onRespond: (response: LabStepUserResponse) => void
}) {
  const [assignments, setAssignments] = useState<Record<string, string>>({})
  const complete = step.response.items.every((item) => assignments[item.id])
  return (
    <div className="decemberClassify">
      {step.response.items.map((item) => (
        <div className="decemberClassifyRow" key={item.id}>
          <span>{item.label}</span>
          <div className="decemberSegmented" role="group" aria-label={item.label}>
            {step.response.bins.map((bin) => (
              <button key={bin} type="button" aria-pressed={assignments[item.id] === bin} disabled={locked} onClick={() => setAssignments({ ...assignments, [item.id]: bin })}>{bin}</button>
            ))}
          </div>
        </div>
      ))}
      <button className="primaryAction" disabled={locked || !complete} onClick={() => onRespond({ assignments })} type="button">Check</button>
    </div>
  )
}

function OrderInput({ items, locked, onRespond }: {
  items: string[]
  locked: boolean
  onRespond: (response: LabStepUserResponse) => void
}) {
  const [order, setOrder] = useState<string[]>([])
  const remaining = items.filter((item) => !order.includes(item))
  return (
    <div className="decemberOrder">
      <ol className="decemberOrderTrack" aria-label="Your order">
        {order.map((item, index) => (
          <li key={item}><span>{index + 1}</span>{item}</li>
        ))}
        {order.length === 0 && <li className="decemberOrderEmpty">Tap the items below in order.</li>}
      </ol>
      <div className="decemberChoiceList">
        {remaining.map((item) => (
          <button key={item} type="button" disabled={locked} onClick={() => setOrder([...order, item])}>{item}</button>
        ))}
      </div>
      <div className="reviewActions">
        <button className="secondaryAction compact" disabled={locked || !order.length} onClick={() => setOrder(order.slice(0, -1))} type="button">Undo</button>
        <button className="primaryAction" disabled={locked || remaining.length > 0} onClick={() => onRespond({ order })} type="button">Check</button>
      </div>
    </div>
  )
}

const DIRECTION_LABELS = { up: '↑ Up', down: '↓ Down', unchanged: '— Same' } as const

function PerturbationInput({ step, locked, onRespond }: {
  step: Extract<LabStep, { kind: 'perturbation' }>
  locked: boolean
  onRespond: (response: LabStepUserResponse) => void
}) {
  const [predictions, setPredictions] = useState<Record<string, 'up' | 'down' | 'unchanged'>>({})
  const complete = step.response.variables.every((variable) => predictions[variable.id])
  return (
    <div className="decemberClassify">
      {step.response.variables.map((variable) => (
        <div className="decemberClassifyRow" key={variable.id}>
          <span>{variable.label}</span>
          <div className="decemberSegmented" role="group" aria-label={variable.label}>
            {(['up', 'down', 'unchanged'] as const).map((direction) => (
              <button key={direction} type="button" aria-pressed={predictions[variable.id] === direction} disabled={locked} onClick={() => setPredictions({ ...predictions, [variable.id]: direction })}>{DIRECTION_LABELS[direction]}</button>
            ))}
          </div>
        </div>
      ))}
      <button className="primaryAction" disabled={locked || !complete} onClick={() => onRespond({ predictions })} type="button">Check</button>
    </div>
  )
}
