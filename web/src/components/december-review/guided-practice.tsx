import { useEffect, useRef, useState } from 'react'

import { ConceptStructure } from '@/components/december-review/concept-structure'
import type { ChoiceQuestion, ConceptMap, GuidedQuestion } from '@/lib/review/content-schema'

type PracticeStage =
  | { kind: 'first' }
  | { kind: 'follow-up'; firstPick: number; question: ChoiceQuestion; picked?: number }
  | { kind: 'retry'; firstPick: number }
  | { kind: 'reviewed'; firstPick: number; picked: number }

export function GuidedPractice({ questions, maps }: { questions: GuidedQuestion[]; maps?: ConceptMap[] }) {
  const [answers, setAnswers] = useState<boolean[]>([])
  const summary = useRef<HTMLHeadingElement>(null)
  const index = answers.length
  const question = questions[index]

  useEffect(() => {
    if (index === questions.length && index > 0) summary.current?.focus()
  }, [index, questions.length])

  return (
    <section className="decemberPractice" aria-label="Guided transfer practice">
      {question ? (
        <>
          <header className="decemberPracticeProgress">
            <p className="decemberStepCount">Question {index + 1} of {questions.length}</p>
            <progress aria-label="Transfer practice progress" max={questions.length} value={index} />
          </header>
          <PracticeItem
            key={index}
            question={question}
            maps={maps}
            focusOnStart={index > 0}
            last={index + 1 === questions.length}
            onContinue={(firstAnswerCorrect) => setAnswers([...answers, firstAnswerCorrect])}
          />
        </>
      ) : (
        <>
          <h5 ref={summary} tabIndex={-1}>Practice complete</h5>
          <p>{answers.filter(Boolean).length} of {questions.length} correct on your first answer in this round.</p>
          <button className="secondaryAction" type="button" onClick={() => setAnswers([])}>Practice again</button>
        </>
      )}
    </section>
  )
}

function PracticeItem({ question, maps, focusOnStart, last, onContinue }: {
  question: GuidedQuestion
  maps?: ConceptMap[]
  focusOnStart: boolean
  last: boolean
  onContinue: (firstAnswerCorrect: boolean) => void
}) {
  const [stage, setStage] = useState<PracticeStage>({ kind: 'first' })
  const heading = useRef<HTMLHeadingElement>(null)
  const isFollowUp = stage.kind === 'follow-up'
  const current = isFollowUp ? stage.question : question
  const picked = stage.kind === 'reviewed' || isFollowUp ? stage.picked : undefined
  const key = current.choices[current.answerIndex]
  const mapId = current.mapId ?? question.mapId
  const map = mapId ? maps?.find((entry) => entry.id === mapId) : maps?.[0]

  useEffect(() => {
    if (stage.kind === 'follow-up' || stage.kind === 'retry' || (stage.kind === 'first' && focusOnStart)) {
      heading.current?.focus()
    }
  }, [focusOnStart, stage.kind])

  function choose(index: number) {
    if (stage.kind === 'first') {
      const followUp = question.choices[index].followUp
      setStage(followUp && index !== question.answerIndex
        ? { kind: 'follow-up', firstPick: index, question: followUp }
        : { kind: 'reviewed', firstPick: index, picked: index })
    } else if (stage.kind === 'follow-up') {
      setStage({ ...stage, picked: index })
    } else if (stage.kind === 'retry') {
      setStage({ kind: 'reviewed', firstPick: stage.firstPick, picked: index })
    }
  }

  return (
    <>
      {isFollowUp && <p className="decemberPracticeStage">Follow-up · Check the idea behind your answer</p>}
      {stage.kind === 'retry' && <p className="decemberPracticeStage">Try the original question again</p>}
      <h5 ref={heading} tabIndex={-1}>{current.prompt}</h5>
      <div className="decemberChoiceList decemberPracticeChoices" role="group" aria-label="Choose an answer">
        {current.choices.map((choice, index) => (
          <button
            key={choice.text}
            disabled={picked !== undefined}
            data-outcome={picked === undefined ? undefined : index === current.answerIndex ? 'correct' : picked === index ? 'incorrect' : undefined}
            onClick={() => choose(index)}
            type="button"
          >
            <span className="decemberPracticeLetter" aria-hidden="true">{'ABC'[index]}</span>
            <span>{choice.text}</span>
          </button>
        ))}
      </div>
      {picked === undefined && current.hint && <PracticeHint key={stage.kind} hint={current.hint} />}
      {picked !== undefined && (
        <>
          <div className="decemberStepFeedback" data-outcome={picked === current.answerIndex ? 'correct' : 'incorrect'} role="status">
            {picked !== current.answerIndex && current.choices[picked].feedback && (
              <p>{current.choices[picked].feedback}</p>
            )}
            <p><strong>{picked === current.answerIndex ? 'Correct.' : 'Worked answer.'}</strong> {key.feedback}</p>
          </div>
          {isFollowUp && (
            <button className="primaryAction" type="button" onClick={() => setStage({ kind: 'retry', firstPick: stage.firstPick })}>
              Try the original again
            </button>
          )}
          {stage.kind === 'reviewed' && (
            <button className="primaryAction" type="button" onClick={() => onContinue(stage.firstPick === question.answerIndex)}>
              {last ? 'Finish practice' : 'Next practice question'}
            </button>
          )}
        </>
      )}
      {map && (isFollowUp || stage.kind === 'reviewed') && (
        <details className="decemberPracticeMap" key={stage.kind}>
          <summary>Review the concept diagram</summary>
          <ConceptStructure map={map} />
        </details>
      )}
    </>
  )
}

function PracticeHint({ hint }: { hint: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="prepTextButton" aria-expanded={open} type="button" onClick={() => setOpen(!open)}>
        {open ? 'Hide hint' : 'Show a hint'}
      </button>
      {open && <p className="decemberTeachNote">{hint}</p>}
    </>
  )
}
