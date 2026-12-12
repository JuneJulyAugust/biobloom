import { ArrowRight, Headphones, Lightbulb, RotateCcw, Volume2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { ChallengeDraft, useChallengeDraft, useReviewDraft } from './review-drafts'
import { ConceptStructure } from '@/components/december-review/concept-structure'
import { GuidedPractice } from '@/components/december-review/guided-practice'
import { CHALLENGE_ACTIONS, LabChallenge, LabResponseReview } from '@/components/december-review/lab-challenge'
import { LabExperimentPlayer, MechanismPlayer } from '@/components/december-review/lab-experiment'
import { useLabSound, type LabSound } from '@/components/december-review/lab-sound'
import { ReviewDiagram } from '@/components/december-review/review-diagram'
import { LabCover } from '@/components/december-review/review-figure'
import {
  RELATIONSHIP_METADATA,
  labTitleWithNumber,
  type DiagramSpec,
  type GuidedLab,
  type LabStep,
  type LabScenario,
  type RelationshipKind,
} from '@/lib/review/content-schema'
import {
  advanceLabRun,
  createLabRun,
  evaluateLabStep,
  type LabRunState,
  type LabStepUserResponse,
} from '@/lib/review/lab-engine'

type LabPhase = 'explore' | 'challenges' | 'transfer'

type StepFeedback = {
  stepId: string
  outcome: 'correct' | 'incorrect' | 'unsure'
  text: string
  retrying: boolean
  response: LabStepUserResponse
}

export function GuidedLabPlayer({ lab, diagramsById, membraneAttack, run, onRunChange, onStep, onClose }: {
  lab: GuidedLab
  membraneAttack?: LabScenario
  diagramsById: Map<string, DiagramSpec>
  run: LabRunState | undefined
  onRunChange: (run: LabRunState) => void
  onStep?: (step: LabStep, outcome: StepFeedback['outcome'], evidence: { hintUsed: boolean; independent: boolean }) => void
  onClose: () => void
}) {
  const activeRun = run ?? createLabRun(lab)
  const experiment = lab.experiment
  const draft = 'lab/' + lab.id + '/v' + lab.version
  const [savedFeedback, setFeedback] = useReviewDraft<(StepFeedback & { count: number }) | null>(draft + '/feedback', null)
  const feedback = savedFeedback?.count === activeRun.history.length &&
    savedFeedback.stepId === activeRun.history.at(-1)?.stepId ? savedFeedback : null
  const [savedPhase, setPhase] = useReviewDraft<LabPhase>(draft + '/phase', activeRun.completed ? 'transfer' :
    experiment && !activeRun.history.length ? 'explore' : 'challenges')
  const phase = savedPhase === 'transfer' && (!activeRun.completed || feedback) ? 'challenges' : savedPhase
  const [scenarioId, setScenarioId] = useReviewDraft(draft + '/scenario', experiment?.scenarios[0]?.id ?? '')
  const [reviewId, setReviewId] = useState<string | null>(null)
  const sound = useLabSound()
  const heading = useRef<HTMLHeadingElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const focusOnPhaseChange = useRef(false)
  const stepsById = new Map(lab.steps.map((step) => [step.id, step]))
  const shownStep = stepsById.get(feedback?.stepId ?? activeRun.currentStepId)
  const completedChallenges = resolvedStepCount(activeRun, stepsById)
  const readyForTransfer = activeRun.completed && !feedback
  const visited = [...new Set(activeRun.history.map(record => record.stepId))].filter(id => stepsById.has(id))
  const currentId = shownStep?.id
  const trail = currentId && !visited.includes(currentId) ? [...visited, currentId] : visited
  const viewedId = reviewId ?? currentId ?? trail.at(-1)
  const index = trail.indexOf(viewedId ?? '')
  const reviewing = viewedId && viewedId !== currentId ? stepsById.get(viewedId) : undefined
  const reviewedRecord = reviewing ? activeRun.history.filter(record => record.stepId === reviewing.id).at(-1) : undefined
  const reviewedDiagram = reviewing?.diagramSpecId ? diagramsById.get(reviewing.diagramSpecId) : undefined
  const recap = feedback && experiment?.scenarios.find((scenario) => scenario.revisitSteps?.includes(feedback.stepId))

  useEffect(() => { heading.current?.focus() }, [])
  useEffect(() => {
    if (!focusOnPhaseChange.current) return
    focusOnPhaseChange.current = false
    content.current?.querySelector<HTMLElement>(':scope > div:not([hidden]) [data-lab-heading]')?.focus()
  }, [phase])

  function selectPhase(next: LabPhase, focus?: boolean) {
    if (next === phase) return
    focusOnPhaseChange.current = Boolean(focus)
    setPhase(next)
  }

  function respond(step: LabStep, response: LabStepUserResponse, hintUsed: boolean) {
    if (feedback || activeRun.completed || activeRun.currentStepId !== step.id) return
    const evaluation = evaluateLabStep(step, response)
    const next = advanceLabRun(lab, activeRun, response)
    setFeedback({ count: next.history.length, stepId: step.id, outcome: evaluation.outcome, text: evaluation.feedback, retrying: next.currentStepId === step.id, response })
    sound.play(next.completed ? 'complete' : evaluation.outcome === 'correct' ? 'correct' : 'retry')
    onRunChange(next)
    onStep?.(step, evaluation.outcome, { hintUsed, independent: !hintUsed && activeRun.attemptsOnCurrentStep === 0 && evaluation.outcome !== 'unsure' })
  }

  function continueLab() {
    if (activeRun.completed) selectPhase('transfer', true)
    setFeedback(null)
  }

  function restart() {
    setFeedback(null)
    setReviewId(null)
    setScenarioId(experiment?.scenarios[0]?.id ?? '')
    selectPhase(experiment ? 'explore' : 'challenges', true)
    onRunChange({ ...createLabRun(lab), restart: (activeRun.restart ?? 0) + 1 })
  }

  return (
    <article className="prepSurface decemberLab" aria-label={labTitleWithNumber(lab)}>
      <header className="decemberLabHeader">
        <div className="labTitleGroup">
          {experiment && <LabCover labId={lab.id} />}
          <div>
            <p className="prepQuestionMeta">{lab.supplemental ? 'Topic lab' : `Week ${lab.week}`} · ~{lab.estimatedMinutes} min core</p>
            <h3 ref={heading} tabIndex={-1}>{labTitleWithNumber(lab)}</h3>
          </div>
        </div>
        <div className="decemberLabHeaderActions">
          <button className="secondaryAction compact labSoundButton" type="button" aria-pressed={sound.enabled} onClick={sound.toggle}>
            {sound.enabled ? <Volume2 size={16} aria-hidden="true" /> : <Headphones size={16} aria-hidden="true" />} Sound {sound.enabled ? 'on' : 'off'}
          </button>
          <button className="secondaryAction compact" onClick={onClose} type="button"><X size={16} aria-hidden="true" /> Close lab</button>
        </div>
      </header>
      <div className="labPlayerGuide">
        <div className="labPhasePicker" role="group" aria-label="Lab activity">
          {experiment && <button type="button" aria-pressed={phase === 'explore'} onClick={() => selectPhase('explore')}>Explore</button>}
          <button type="button" aria-pressed={phase === 'challenges'} onClick={() => selectPhase('challenges')}>Challenges</button>
          {readyForTransfer && <button type="button" aria-pressed={phase === 'transfer'} onClick={() => selectPhase('transfer')}>Transfer practice</button>}
        </div>
        {completedChallenges > 0 && (
          <div className="labProgressActions">
            <span>{completedChallenges} {completedChallenges === 1 ? 'challenge' : 'challenges'} completed</span>
            <button className="prepTextButton" onClick={restart} type="button"><RotateCcw size={14} aria-hidden="true" /> Restart</button>
          </div>
        )}
      </div>
      <div ref={content} className="labPlayerContent">
        {experiment && (
          <div hidden={phase !== 'explore'}>
            <LabExperimentPlayer lab={lab} experiment={experiment} scenarioId={scenarioId} active={phase === 'explore'} onSelect={setScenarioId}
              nextLabel={readyForTransfer ? 'Go to transfer practice' : 'Go to challenges'}
              onStartChallenges={() => selectPhase(readyForTransfer ? 'transfer' : 'challenges', true)} playSound={sound.play} />
            {lab.model && <ConceptStructure map={lab.model} />}
          </div>
        )}
        {phase === 'challenges' && trail.length > 1 && <nav className="labHistoryNav" aria-label="Challenge history">
          <button type="button" className="secondaryAction compact" disabled={index <= 0} onClick={() => setReviewId(trail[index-1]!)}>Previous challenge</button>
          <span>Challenge {index + 1} of {trail.length} visited</span>
          {reviewing && index < trail.length-1 && <button type="button" className="secondaryAction compact" onClick={() => setReviewId(trail[index+1] === currentId ? null : trail[index+1]!)}>Next visited challenge</button>}
          {reviewing && currentId && <button type="button" className="prepTextButton" onClick={() => setReviewId(null)}>Resume current challenge</button>}
        </nav>}
        {phase === 'challenges' && reviewing && reviewedRecord && <section className="labChallengeStage" aria-label="Previous challenge review">
          <header className="labChallengeHeading"><h4>{reviewing.prompt}</h4></header>
          <strong>{reviewedRecord.outcome === 'correct' ? 'Correct' : reviewedRecord.outcome === 'unsure' ? 'Marked unsure' : 'Incorrect'}</strong>
          {reviewedRecord.response && <LabResponseReview step={reviewing} response={reviewedRecord.response} retrying={false} />}
          <p>{reviewing.feedback.correct}</p>
          {reviewedDiagram && <ReviewDiagram spec={reviewedDiagram} compact />}
        </section>}
        {shownStep && !readyForTransfer && (
          <div hidden={phase !== 'challenges' || Boolean(reviewing)}>
            <ChallengeDraft.Provider value={draft + '/' + (activeRun.restart ?? 0) + '/' + activeRun.history.length + '/' + shownStep.id}>
              <LabStepView
                key={`${activeRun.restart}:${shownStep.id}:${feedback ? 'feedback' : activeRun.attemptsOnCurrentStep}`}
                step={shownStep}
                active={phase === 'challenges' && !reviewing}
                mechanism={/membrane.attack|\bMAC\b|C5b|complement/i.test(JSON.stringify(shownStep)) ? membraneAttack ?? experiment?.scenarios.find(s => s.id === 'pore') : undefined}
                stepNumber={completedChallenges + (feedback && !feedback.retrying ? 0 : 1)}
                diagram={shownStep.diagramSpecId ? diagramsById.get(shownStep.diagramSpecId) : undefined}
                feedback={feedback}
                showTransfer={activeRun.completed}
                workedCase={recap || undefined}
                recapLabel={recap ? recap.label : undefined}
                onRecap={recap ? () => { setScenarioId(recap.id); selectPhase('explore', true) } : undefined}
                onRespond={(response, hintUsed) => respond(shownStep, response, hintUsed)}
                onContinue={continueLab}
                playSound={sound.play}
              />
            </ChallengeDraft.Provider>
          </div>
        )}
        {readyForTransfer && <div hidden={phase !== 'transfer'}><LabSummary lab={lab} run={activeRun} /></div>}
      </div>
    </article>
  )
}

/** A history record resolves its step unless an incorrect response still has a retry left. */
function resolvedStepCount(run: LabRunState, stepsById: Map<string, LabStep>): number {
  return run.history.filter((record) =>
    record.outcome !== 'incorrect' || record.attemptsOnStep >= (stepsById.get(record.stepId)?.maxRetries ?? 1),
  ).length
}

function LabSummary({ lab, run }: { lab: GuidedLab; run: LabRunState }) {
  const byRelationship = new Map<RelationshipKind, { correct: number; total: number }>()
  const firstMisses = new Set<string>()
  for (const record of run.history) {
    if (record.attemptsOnStep !== 1) continue
    const entry = byRelationship.get(record.relationship) ?? { correct: 0, total: 0 }
    entry.total += 1
    if (record.outcome === 'correct') entry.correct += 1
    else firstMisses.add(record.stepId)
    byRelationship.set(record.relationship, entry)
  }
  const toRevisit = lab.steps.filter((step) => firstMisses.has(step.id))
  // Start with the case covering the most first-pass misses. Saved answers use the original numbering.
  const relevance = (question: NonNullable<GuidedLab['practice']>[number]) =>
    question.reviewsSteps?.filter(id => firstMisses.has(id)).length ?? 0
  const practice = lab.practice?.slice().sort((a, b) => relevance(b) - relevance(a))
  return (
    <section className="decemberLabSummary">
      <div className="labCompleteHeading">
        <h4 tabIndex={-1} data-lab-heading>Challenges complete</h4>
        {lab.heldOutTransferProbeIds.length > 0 && <p>New questions on this topic become eligible for your daily deck after three days.</p>}
      </div>
      <ul className="decemberLabResults">
        {[...byRelationship].map(([kind, { correct, total }]) => (
          <li key={kind}><strong>{RELATIONSHIP_METADATA[kind].label}</strong> {correct} of {total} first-pass answers correct</li>
        ))}
      </ul>
      {toRevisit.length > 0 && (
        <section className="labReference labMissedNotes">
          <h5>Challenges to revisit</h5>
          <ul>{toRevisit.map((step) => <li key={step.id}><strong>{step.prompt}</strong><p>{step.feedback.correct}</p></li>)}</ul>
        </section>
      )}
      {practice && (
        <div className="decemberLabTransfer">
          <h5>Apply what you learned</h5>
          <GuidedPractice setId={`lab/${lab.id}`} questions={practice} canonicalQuestions={lab.practice} maps={lab.model ? [lab.model] : undefined} />
        </div>
      )}
    </section>
  )
}

function LabStepView({ step, active, mechanism, workedCase, stepNumber, diagram, feedback, showTransfer, recapLabel, onRecap, onRespond, onContinue, playSound }: {
  step: LabStep
  workedCase?: LabScenario
  mechanism?: LabScenario
  active: boolean
  stepNumber: number
  diagram: DiagramSpec | undefined
  feedback: StepFeedback | null
  showTransfer: boolean
  recapLabel?: string
  onRecap?: () => void
  onRespond: (response: LabStepUserResponse, hintUsed: boolean) => void
  onContinue: () => void
  playSound: (cue: LabSound) => void
}) {
  const [watching, setWatching] = useState(false)
  const [hintUsed, setHintUsed] = useChallengeDraft('hint', false)
  const [hintOpen, setHintOpen] = useState(false)
  const action = useRef<HTMLButtonElement>(null)
  const prompt = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (feedback) action.current?.focus()
    else if (stepNumber > 1) prompt.current?.focus()
  }, [feedback, stepNumber])

  return (
    <section className="labChallengeStage" aria-label="Current challenge">
      <header className="labChallengeHeading">
        <div><span>Challenge {stepNumber}</span><span>{CHALLENGE_ACTIONS[step.kind]}</span></div>
        <h4 ref={prompt} tabIndex={-1} data-lab-heading>{step.prompt}</h4>
      </header>
      {mechanism && <div className="labMechanismHelp">
        <button type="button" className="secondaryAction compact" aria-expanded={watching} onClick={()=>{setWatching(!watching); setHintUsed(true)}}>{watching ? 'Return to this challenge' : 'Watch membrane attack complex assembly'}</button>
        {watching && <><MechanismPlayer showExplanation scenario={mechanism} active={active} onActivate={()=>{}} /><p>{mechanism.takeaway}</p></>}
      </div>}
      {feedback ? (
        <div className="labChallengeResult">
          <div className="labResultMessage" data-outcome={feedback.outcome} role="status">
            <strong>{feedback.outcome === 'correct' ? 'Correct' : feedback.retrying ? 'Take another look' : 'Worked answer'}</strong>
            <p>{feedback.retrying ? feedback.text : step.feedback.correct}</p>
          </div>
          <LabResponseReview step={step} response={feedback.response} retrying={feedback.retrying} />
          <div className="reviewActions">
            <button ref={action} className="primaryAction" onClick={onContinue} type="button">
              {feedback.retrying ? 'Try this challenge again' : showTransfer ? 'Go to transfer practice' : 'Next challenge'} <ArrowRight size={16} aria-hidden="true" />
            </button>
            {onRecap && <button className="secondaryAction compact" type="button" onClick={onRecap}>Explore {recapLabel}</button>}
          </div>
          {workedCase && !diagram && !feedback.retrying && <MechanismPlayer showExplanation scenario={workedCase} active={active} onActivate={()=>{}} />}
          {diagram && !feedback.retrying && <section className="labReference" aria-label="Worked diagram"><ReviewDiagram spec={diagram} compact /></section>}
        </div>
      ) : (
        <div className="labChallengeBoard">
          <LabChallenge step={step} onRespond={(response) => onRespond(response, hintUsed)} playSound={playSound} />
          {step.teachNote && (
            <div className="labHint">
              <button className="prepTextButton" aria-expanded={hintOpen} type="button" onClick={() => { setHintUsed(true); setHintOpen(!hintOpen) }}>
                <Lightbulb size={16} aria-hidden="true" />{hintOpen ? 'Hide hint' : 'Show a hint'}
              </button>
              {hintOpen && <p>{step.teachNote}</p>}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
