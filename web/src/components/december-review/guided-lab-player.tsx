import { RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { ConceptStructure } from '@/components/december-review/concept-structure'
import { ReviewDiagram } from '@/components/december-review/review-diagram'
import { LabCover } from '@/components/december-review/review-figure'
import { GuidedPractice } from '@/components/december-review/guided-practice'
import {
  RELATIONSHIP_METADATA,
  labTitleWithNumber,
  type ConceptMap,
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
  const heading = useRef<HTMLHeadingElement>(null)
  const stepsById = new Map(lab.steps.map((step) => [step.id, step]))
  const shownStep = feedback ? stepsById.get(feedback.stepId) : stepsById.get(activeRun.currentStepId)

  useEffect(() => { heading.current?.focus() }, [])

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
    <article className="prepSurface decemberLab" aria-label={labTitleWithNumber(lab)}>
      <header className="decemberLabHeader">
        <div>
          <div className="prepQuestionMeta">Guided lab · Week {lab.week} · {lab.estimatedMinutes} min</div>
          <h3 ref={heading} tabIndex={-1}>{labTitleWithNumber(lab)}</h3>
        </div>
        <div className="decemberLabHeaderActions">
          {activeRun.history.length > 0 && <button className="secondaryAction compact" onClick={() => { setFeedback(null); onRunChange(createLabRun(lab)) }} type="button">
            <RotateCcw aria-hidden="true" size={15} /> Restart
          </button>}
          <button className="secondaryAction compact" onClick={onClose} type="button">Close lab</button>
        </div>
      </header>
      {lab.introduction && <div className="decemberLabBrief"><LabCover labId={lab.id} /><p>{lab.introduction}</p></div>}
      {activeRun.completed && !feedback ? (
        <LabSummary lab={lab} run={activeRun} />
      ) : shownStep ? (
        <LabStepView
          key={`${shownStep.id}:${feedback ? 'feedback' : activeRun.attemptsOnCurrentStep}`}
          step={shownStep}
          stepNumber={resolvedStepCount(activeRun, stepsById) + (feedback && !feedback.retrying ? 0 : 1)}
          model={lab.model}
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
    if (record.attemptsOnStep !== 1) continue
    const entry = byRelationship.get(record.relationship) ?? { correct: 0, total: 0 }
    entry.total += 1
    if (record.outcome === 'correct') entry.correct += 1
    byRelationship.set(record.relationship, entry)
  }
  return (
    <section className="decemberLabSummary">
      <h4>Lab complete</h4>
      {lab.heldOutTransferProbeIds.length > 0 && <p>New questions on this topic become eligible for your daily deck after three days.</p>}
      <ul className="decemberLabResults">
        {[...byRelationship].map(([kind, { correct, total }]) => (
          <li key={kind}><strong>{RELATIONSHIP_METADATA[kind].label}</strong> {correct} of {total} first-pass answers correct</li>
        ))}
      </ul>
      {lab.model && <details className="decemberPracticeMap"><summary>Review the lab model</summary><ConceptStructure map={lab.model} /></details>}
      {lab.practice && (
        <div className="decemberLabTransfer">
          <h5>Apply what you learned</h5>
          <GuidedPractice questions={lab.practice} maps={lab.model ? [lab.model] : undefined} />
        </div>
      )}
    </section>
  )
}

function LabStepView({ step, stepNumber, model, diagram, feedback, onRespond, onContinue }: {
  step: LabStep
  stepNumber: number
  model?: ConceptMap
  diagram: DiagramSpec | undefined
  feedback: StepFeedback | null
  onRespond: (response: LabStepUserResponse) => void
  onContinue: () => void
}) {
  const action = useRef<HTMLButtonElement>(null)
  const prompt = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (feedback) action.current?.focus({ preventScroll: true })
    else if (stepNumber > 1) prompt.current?.focus({ preventScroll: true })
  }, [feedback, stepNumber])

  const asksAboutDiagram = Boolean(step.diagramState?.hideLabels?.length)
  const showStepDiagram = diagram && (feedback ? !feedback.retrying && (asksAboutDiagram || !model) : asksAboutDiagram)
  const showModel = model && feedback && !feedback.retrying && !showStepDiagram
  return (
    <section className="decemberLabStep" data-visual={Boolean(showStepDiagram || showModel)}>
      <div className="decemberLabExercise">
        <p className="decemberLabStepLabel">Step {stepNumber} · {RELATIONSHIP_METADATA[step.relationship].label}</p>
        <h4 ref={prompt} tabIndex={-1} className="decemberStepPrompt">{step.prompt}</h4>
        {step.teachNote && !feedback && <p className="decemberTeachNote">{step.teachNote}</p>}
        {showStepDiagram && !feedback && <ReviewDiagram spec={diagram} state={step.diagramState} compact />}
        {feedback ? (
          <>
            <div className="decemberStepFeedback" data-outcome={feedback.outcome} role="status">
              <strong>{feedback.outcome === 'correct' ? 'Correct' : feedback.retrying ? 'Check your reasoning' : 'Worked answer'}</strong>
              <p>{feedback.text}</p>
            </div>
            <button ref={action} className="primaryAction" onClick={onContinue} type="button">{feedback.retrying ? 'Try again' : 'Continue'}</button>
          </>
        ) : <StepInput step={step} onRespond={onRespond} />}
      </div>
      {feedback && (showStepDiagram || showModel) && (
        <aside className="decemberLabVisual" aria-label="Lab model">
          {showStepDiagram && <ReviewDiagram spec={diagram} compact />}
          {showModel && <ConceptStructure map={model} />}
        </aside>
      )}
    </section>
  )
}

function StepInput({ step, onRespond }: {
  step: LabStep
  onRespond: (response: LabStepUserResponse) => void
}) {
  switch (step.kind) {
    case 'claim_check':
      return (
        <div className="decemberSegmented" role="group" aria-label="Is the claim true?">
          <button type="button" onClick={() => onRespond({ value: 'true' })}>True</button>
          <button type="button" onClick={() => onRespond({ value: 'false' })}>False</button>
          <button type="button" onClick={() => onRespond({ value: 'unsure' })}>Not sure</button>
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
            <button key={choice.id} type="button" onClick={() => onRespond({ choiceId: choice.id })}>{choice.label}</button>
          ))}
        </div>
      )
    }
    case 'hotspot':
      return (
        <div className="decemberChoiceList">
          {step.response.options.map((option) => (
            <button key={option.id} type="button" onClick={() => onRespond({ regionId: option.id })}>{option.label}</button>
          ))}
        </div>
      )
    case 'clause_debug':
      return <ClauseDebugInput step={step} onRespond={onRespond} />
    case 'classify':
      return <ClassifyInput step={step} onRespond={onRespond} />
    case 'route':
    case 'chain':
      return <OrderInput items={step.response.items} onRespond={onRespond} />
    case 'perturbation':
      return <PerturbationInput step={step} onRespond={onRespond} />
  }
}

function ClauseDebugInput({ step, onRespond }: {
  step: Extract<LabStep, { kind: 'clause_debug' }>
  onRespond: (response: LabStepUserResponse) => void
}) {
  const [falseClauseId, setFalseClauseId] = useState<string | null>(null)
  const [correctionId, setCorrectionId] = useState<string | null>(null)
  return (
    <div className="decemberClauseDebug">
      <p className="decemberInputLabel">1. Tap the false clause</p>
      <div className="decemberChoiceList">
        {step.response.clauses.map((clause) => (
          <button key={clause.id} type="button" aria-pressed={falseClauseId === clause.id} onClick={() => setFalseClauseId(clause.id)}>{clause.text}</button>
        ))}
      </div>
      <p className="decemberInputLabel">2. Choose the correction</p>
      <div className="decemberChoiceList">
        {step.response.corrections.map((correction) => (
          <button key={correction.id} type="button" aria-pressed={correctionId === correction.id} disabled={!falseClauseId} onClick={() => setCorrectionId(correction.id)}>{correction.text}</button>
        ))}
      </div>
      <button className="primaryAction" disabled={!falseClauseId || !correctionId} onClick={() => onRespond({ falseClauseId: falseClauseId!, correctionId: correctionId! })} type="button">Check</button>
    </div>
  )
}

function ClassifyInput({ step, onRespond }: {
  step: Extract<LabStep, { kind: 'classify' }>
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
              <button key={bin} type="button" aria-pressed={assignments[item.id] === bin} onClick={() => setAssignments({ ...assignments, [item.id]: bin })}>{bin}</button>
            ))}
          </div>
        </div>
      ))}
      <button className="primaryAction" disabled={!complete} onClick={() => onRespond({ assignments })} type="button">Check</button>
    </div>
  )
}

function OrderInput({ items, onRespond }: {
  items: string[]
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
          <button key={item} type="button" onClick={() => setOrder([...order, item])}>{item}</button>
        ))}
      </div>
      <div className="reviewActions">
        <button className="secondaryAction compact" disabled={!order.length} onClick={() => setOrder(order.slice(0, -1))} type="button">Undo</button>
        <button className="primaryAction" disabled={remaining.length > 0} onClick={() => onRespond({ order })} type="button">Check</button>
      </div>
    </div>
  )
}

const DIRECTION_LABELS = { up: '↑ Up', down: '↓ Down', unchanged: '— Same' } as const

function PerturbationInput({ step, onRespond }: {
  step: Extract<LabStep, { kind: 'perturbation' }>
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
              <button key={direction} type="button" aria-pressed={predictions[variable.id] === direction} onClick={() => setPredictions({ ...predictions, [variable.id]: direction })}>{DIRECTION_LABELS[direction]}</button>
            ))}
          </div>
        </div>
      ))}
      <button className="primaryAction" disabled={!complete} onClick={() => onRespond({ predictions })} type="button">Check</button>
    </div>
  )
}
