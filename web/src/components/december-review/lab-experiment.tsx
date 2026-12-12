import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { ReviewDrafts, useReviewDraft } from './review-drafts'

import type { ChoiceQuestion, GuidedLab, LabExperiment, LabScenario } from '@/lib/review/content-schema'
import { MechanismScene } from './lab-mechanisms'
import { ReviewFigure, VisualViewer } from './review-figure'
import type { LabSound } from './lab-sound'

const FRAME_MS = 5200

export function LabExperimentPlayer({
  lab,
  experiment,
  scenarioId,
  active,
  nextLabel,
  onSelect,
  onStartChallenges,
  playSound,
}: {
  lab: GuidedLab
  experiment: LabExperiment
  scenarioId: string
  active: boolean
  nextLabel: string
  onSelect: (id: string) => void
  onStartChallenges: () => void
  playSound: (cue: LabSound) => void
}) {
  const sections = useRef(new Map<string, HTMLElement>())
  const workedHeading = useRef<HTMLHeadingElement>(null)
  const lastScenario = useRef(scenarioId)
  useEffect(() => {
    if (active && lastScenario.current !== scenarioId) {
      sections.current.get(scenarioId)?.scrollIntoView?.({ block: 'start' })
      lastScenario.current = scenarioId
    }
  }, [active, scenarioId])
  return (
    <section className="labExperiment" aria-label="Explore the model">
      <header className="labExperimentHeader">
        <div>
          <h4 data-lab-heading tabIndex={-1}>
            Explore the model
          </h4>
          <p>{experiment.goal}</p>
        </div>
        <button className="primaryAction" type="button" onClick={onStartChallenges}>
          {nextLabel} <ArrowRight size={16} />
        </button>
      </header>
      <nav className="labScenarioPicker" aria-label="Jump to a case">
        {experiment.scenarios.map(({ id, label }) => (
          <button
            type="button"
            key={id}
            onClick={() => {
              onSelect(id)
              sections.current.get(id)?.scrollIntoView?.({ block: 'start' })
            }}
          >
            {label}
          </button>
        ))}
        {lab.referenceTables?.some(table => table.workedExample) && (
          <button type="button" onClick={() => {
            workedHeading.current?.focus({ preventScroll: true })
            workedHeading.current?.scrollIntoView?.({ block: 'start' })
          }}>Worked example</button>
        )}
      </nav>
      {experiment.scenarios.map((scenario) => (
        <section
          className="labExploreCase"
          key={scenario.id}
          ref={(el) => {
            if (el) sections.current.set(scenario.id, el)
            else sections.current.delete(scenario.id)
          }}
          aria-label={scenario.label}
        >
          <header>
            <h5>{scenario.label}</h5>
            <p>{scenario.setup}</p>
          </header>
          <MechanismPlayer
            scenario={scenario}
            active={active && scenarioId === scenario.id}
            onActivate={() => onSelect(scenario.id)}
            prediction={<Prediction question={scenario.prediction} playSound={playSound} lab={lab} scenarioId={scenario.id} />}
          />
          <p className="labCaseTakeaway">{scenario.takeaway}</p>
          {lab.figures
            ?.filter((figure) => figure.scenarioId === scenario.id)
            .map((figure) => (
              <ReviewFigure key={figure.src} figure={figure} className="labTextbookPlate" />
            ))}
        </section>
      ))}
      <section className="labConceptIndex" aria-label="Key concepts">
        <h5>What connects these cases</h5>
        <div className="labConceptTiles">
          {experiment.concepts.map(({ title, explanation }) => (
            <section key={title}>
              <h6>{title}</h6>
              <p>{explanation}</p>
            </section>
          ))}
        </div>
      </section>
      {lab.referenceTables?.map((table) => (
        <section key={table.title} className="labReferenceTable" data-worked={table.workedExample}>
          <h5 ref={table.workedExample ? workedHeading : undefined} tabIndex={table.workedExample ? -1 : undefined}>{table.title}</h5>
          <div tabIndex={0} role="region" aria-label={table.title}>
            <table>
              <thead>
                <tr>
                  {table.headers.map((h) => (
                    <th scope="col" key={h}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map(([heading, ...values]) => (
                  <tr key={heading}>
                    <th scope="row">{heading}</th>
                    {values.map((v, i) => (
                      <td key={i}>
                        {table.workedExample && <span className="labColumnLabel" aria-hidden="true">{table.headers[i + 1]}</span>}
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      {lab.figures
        ?.filter((figure) => !figure.scenarioId)
        .map((figure) => (
          <ReviewFigure key={figure.src} figure={figure} className="labTextbookPlate" />
        ))}
      {lab.supplemental && (
        <p className="labExamReferences">Related Open questions · {lab.linkedQuestionIds.join(' · ')}</p>
      )}
      {lab.sources?.length ? (
        <div className="labSources">
          <strong>Sources</strong>
          {lab.sources.map((s) =>
            s.url ? (
              <a key={s.url} href={s.url}>
                {s.label}
              </a>
            ) : (
              <span key={s.label}>{s.label}</span>
            )
          )}
        </div>
      ) : null}
    </section>
  )
}

export function Prediction({ question, playSound, lab, scenarioId }: {
  question: ChoiceQuestion; playSound?: (cue: LabSound) => void; lab?: GuidedLab; scenarioId?: string
}) {
  const scope = useContext(ReviewDrafts)
  const address = lab && scenarioId ? 'lab/' + lab.id + '/v' + lab.version + '/prediction/' + scenarioId : null
  const [picked, setPicked] = useReviewDraft<number | null>(address, null)
  const { prompt, choices, answerIndex } = question
  const correct = picked === answerIndex
  return (
    <section className="labScenarioTask">
      <h5>{prompt}</h5>
      <div className="labAnswerPicks" role="group" aria-label="Make a prediction">
        {choices.map((choice, i) => (
          <button
            type="button"
            key={choice.text}
            aria-pressed={picked === i}
            data-model-answer={picked === i ? correct : undefined}
            onClick={() => {
              setPicked(i)
              if (address && lab && scenarioId) scope?.record({
                eventType: 'lab_prediction', questionId: address, labId: lab.id, stepId: scenarioId, contentVersion: lab.version,
                selectedChoiceIds: [String.fromCharCode(97 + i)], correct: i === answerIndex, independent: false,
              })
              playSound?.(i === answerIndex ? 'correct' : 'retry')
            }}
          >
            <span aria-hidden="true">{String.fromCharCode(65 + i)}</span>
            {choice.text}
          </button>
        ))}
      </div>
      {picked !== null && (
        <div role="status" className="labPredictionResult" data-correct={correct}>
          <strong>{correct ? 'Correct' : 'Incorrect · try again'}</strong>
          <p>{choices[picked]?.feedback || choices[answerIndex]?.feedback}</p>
        </div>
      )}
    </section>
  )
}

export function MechanismPlayer({
  scenario,
  active,
  onActivate,
  showExplanation = false,
  prediction,
}: {
  scenario: LabScenario
  active: boolean
  onActivate: () => void
  showExplanation?: boolean
  prediction?: ReactNode
}) {
  const [elapsed, setElapsed] = useState(() =>
    globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? FRAME_MS - 1 : 0
  )
  const [playing, setPlaying] = useState(
    () => !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
  const total = scenario.frames.length * FRAME_MS
  const stage = Math.floor(elapsed / FRAME_MS),
    frame = scenario.frames[stage]!
  const playbackId = useId()
  const player = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!active || !playing) return
    let previous = performance.now()
    const resetTime = () => {
      previous = performance.now()
    }
    document.addEventListener('visibilitychange', resetTime)
    const timer = window.setInterval(() => {
      const now = performance.now(),
        delta = now - previous
      previous = now
      if (!document.hidden) setElapsed((time) => (time + delta) % total)
    }, 50)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', resetTime)
    }
  }, [active, playing, total])
  function seek(index: number) {
    setPlaying(false)
    setElapsed((index + 1) * FRAME_MS - 1)
  }

  function play() {
    onActivate()
    setPlaying(true)
  }

  const controls = (
    <div className="labModelControls" role="group" aria-label="Playback controls">
      <button type="button" className="secondaryAction compact" aria-label="Previous frame"
        onClick={() => seek((stage + scenario.frames.length - 1) % scenario.frames.length)}>
        <ChevronLeft size={16} />
      </button>
      <button type="button" className="secondaryAction compact" onClick={() => (active && playing ? setPlaying(false) : play())}>
        {active && playing ? <><Pause size={15} /> Pause</> : <><Play size={15} /> Play</>}
      </button>
      <button type="button" className="secondaryAction compact" aria-label="Next frame"
        onClick={() => seek((stage + 1) % scenario.frames.length)}>
        <ChevronRight size={16} />
      </button>
      <button type="button" className="secondaryAction compact" onClick={() => { setElapsed(0); play() }}>
        <RotateCcw size={15} /> Replay
      </button>
    </div>
  )
  const model = (
    <div ref={player} className="labModel" role="group" aria-label={scenario.label + ' animation'}>
      <figure className="labModelScene" id={playbackId}>
        <VisualViewer label={scenario.label} controls={controls}
          caption={<><strong>{stage + 1}. {frame.title}</strong> {frame.explanation}</>}>
          <MechanismScene
            id={scenario.visual ?? scenario.id}
            stage={stage}
            progress={(elapsed % FRAME_MS) / FRAME_MS}
            title={frame.title + '. ' + frame.explanation}
          />
        </VisualViewer>
        <figcaption className="labModelLabels">
          {frame.labels.map((v, i) => <span key={i}>{v}</span>)}
        </figcaption>
      </figure>
      <div className="labModelNarration">
        <p className="labModelCounter">Stage {stage + 1} of {scenario.frames.length}</p>
        <h6>{frame.title}</h6>
        {showExplanation && <p>{frame.explanation}</p>}
      </div>
      {controls}
    </div>
  )

  if (!prediction) return model
  return (
    <>
      <div className="labExperimentStage">{model}{prediction}</div>
      <ol className="labFrameGuide" aria-label="Study one stage at a time">
        {scenario.frames.map((item, index) => (
          <li key={item.title}>
            <button type="button" aria-controls={playbackId} aria-current={index === stage ? 'step' : undefined}
              onClick={() => {
                seek(index)
                player.current?.scrollIntoView?.({ block: 'nearest' })
              }}>
              <span>{index + 1}</span> {item.title}
            </button>
            <p>{item.explanation}</p>
          </li>
        ))}
      </ol>
    </>
  )
}
