import { useContext, useEffect, useRef, useState } from 'react'

import { TransferCurriculum, TransferReason, TransferTutorLink } from './transfer-reason'
import { ConceptStructure } from '@/components/december-review/concept-structure'
import type { ChoiceQuestion, ConceptMap, GuidedQuestion } from '@/lib/review/content-schema'

import type { TransferAddress, LadderAim } from '@/lib/review/transfer-ladder'

type CompletedItem = TransferAddress & { prompt: string; correct: boolean }
type PracticeStage =
  | { kind: 'first' }
  | { kind: 'reason'; firstPick: number }
  | { kind: 'follow-up'; firstPick: number; question: ChoiceQuestion; picked?: number }
  | { kind: 'retry'; firstPick: number }
  | { kind: 'reviewed'; firstPick: number; picked: number }

export function GuidedPractice({ questions, maps, setId, canonicalQuestions = questions }: {
  questions: GuidedQuestion[]; maps?: ConceptMap[]; setId?: string; canonicalQuestions?: GuidedQuestion[]
}) {
  const sets = useContext(TransferCurriculum)
  const [answers, setAnswers] = useState<CompletedItem[]>([])
  const [adaptive, setAdaptive] = useState(true)
  const [offline, setOffline] = useState(false)
  const [loading, setLoading] = useState(false)
  const [rung, setRung] = useState<(TransferAddress & { cue: string })>()
  const summary = useRef<HTMLHeadingElement>(null)
  const index = answers.length
  const adaptiveSet = rung && sets?.get(rung.set_id)
  const unanswered = questions.find((item) => !answers.some((answer) => answer.prompt === item.prompt))
  const question = index < questions.length ? adaptiveSet?.questions[rung!.question_number - 1] ?? unanswered : undefined
  const questionNumber = rung?.question_number ?? (question ? canonicalQuestions.indexOf(question) + 1 : 0)
  const itemSetId = rung?.set_id ?? setId

  useEffect(() => {
    if (!question && index > 0) summary.current?.focus()
  }, [index, question])

  async function advance(firstCorrect: boolean, aim: LadderAim) {
    if (!question || loading) return
    const current = { set_id: itemSetId ?? '', question_number: questionNumber }
    const completed = [...answers, { ...current, prompt: question.prompt, correct: firstCorrect }]
    let next
    if (setId && sets && adaptive && completed.length < questions.length) {
      setLoading(true)
      try {
        const { requestTransferRung } = await import('@/lib/review/transfer-mcp-client')
        const requested = await requestTransferRung(setId, current, completed.map(({ set_id, question_number }) => ({ set_id, question_number })), aim)
        const candidate = requested && sets.get(requested.set_id)?.questions[requested.question_number - 1]
        if (candidate && !completed.some((answer) => answer.prompt === candidate.prompt)) next = requested
        else if (!candidate) { setAdaptive(false); setOffline(true) }
      } catch {
        setAdaptive(false)
        setOffline(true)
      } finally { setLoading(false) }
    }
    setRung(next)
    setAnswers(completed)
  }

  return (
    <section className="decemberPractice" aria-label="Guided transfer practice">
      {question ? (
        <>
          <header className="decemberPracticeProgress">
            <p className="decemberStepCount">Question {index + 1} of {questions.length}</p>
            {setId && sets && questions.length > 1 && <label className="decemberLadderMode">Practice mode
              <select disabled={loading} value={adaptive ? 'adaptive' : 'standard'} onChange={(e) => { setAdaptive(e.target.value === 'adaptive'); setOffline(false) }}>
                <option value="adaptive">Adaptive ladder</option>
                <option value="standard">Authored order</option>
              </select>
            </label>}
            <progress aria-label="Transfer practice progress" max={questions.length} value={index} />
          </header>
          {offline && <p role="status">The tutor connection is unavailable. Continuing with the authored questions.</p>}
          {rung && <p className="decemberPracticeStage">{rung.cue}</p>}
          <PracticeItem
            key={index}
            question={question}
            setId={itemSetId}
            questionNumber={questionNumber}
            maps={adaptiveSet ? adaptiveSet.maps : maps}
            focusOnStart={index > 0}
            loading={loading}
            last={index + 1 === questions.length}
            onContinue={advance}
          />
        </>
      ) : (
        <>
          <h5 ref={summary} tabIndex={-1}>Practice complete</h5>
          <p>{answers.filter((answer) => answer.correct).length} of {questions.length} correct on your first answer in this round.</p>
          <button className="secondaryAction" type="button" onClick={() => { setAnswers([]); setRung(undefined) }}>Practice again</button>
        </>
      )}
    </section>
  )
}

function PracticeItem({ question, setId, questionNumber, maps, focusOnStart, loading, last, onContinue }: {
  setId?: string
  questionNumber: number
  question: GuidedQuestion
  maps?: ConceptMap[]
  focusOnStart: boolean
  loading: boolean
  last: boolean
  onContinue: (firstAnswerCorrect: boolean, aim: LadderAim) => void
}) {
  const [stage, setStage] = useState<PracticeStage>({ kind: 'first' })
  const [reason, setReason] = useState('')
  const [smallerCheckCorrect, setSmallerCheckCorrect] = useState<boolean>()
  const heading = useRef<HTMLHeadingElement>(null)
  const isFollowUp = stage.kind === 'follow-up'
  const current = isFollowUp ? stage.question : question
  const picked = stage.kind === 'reason' ? stage.firstPick : stage.kind === 'reviewed' || isFollowUp ? stage.picked : undefined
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
      setStage({ kind: 'reason', firstPick: index })
    } else if (stage.kind === 'follow-up') {
      setSmallerCheckCorrect(index === stage.question.answerIndex)
      setStage({ ...stage, picked: index })
    } else if (stage.kind === 'retry') {
      setStage({ kind: 'reviewed', firstPick: stage.firstPick, picked: index })
    }
  }

  const choices = question.choices.map(({ text }) => text)
  function considerReason(reason: string) {
    if (stage.kind !== 'reason') return
    setReason(reason)
    const firstPick = stage.firstPick
    const checkReason = reason === 'I guessed' || reason === 'I ruled out another choice'
    const followUp = question.choices[firstPick].followUp ??
      (checkReason ? question.choices.find((choice) => choice.followUp)?.followUp : undefined)
    setStage(followUp ? { kind: 'follow-up', firstPick, question: followUp } : { kind: 'reviewed', firstPick, picked: firstPick })
  }

  return (
    <>
      {isFollowUp && <div className="decemberStepFeedback" data-outcome={stage.firstPick === question.answerIndex ? 'correct' : 'incorrect'}>
        <p>{stage.firstPick === question.answerIndex
          ? 'Your choice was correct. Check the reasoning with a smaller question.'
          : 'Your first choice missed a clue. ' + (question.choices[stage.firstPick].feedback ?? question.hint)}</p>
      </div>}
      {stage.kind === 'retry' && <p className="decemberPracticeStage">Try the original question again</p>}
      <h5 ref={heading} tabIndex={-1}>{current.prompt}</h5>
      <div className="decemberChoiceList decemberPracticeChoices" role="group" aria-label="Choose an answer">
        {current.choices.map((choice, index) => (
          <button
            key={choice.text}
            disabled={picked !== undefined}
            aria-pressed={picked === index}
            data-outcome={stage.kind === 'reason' || picked === undefined ? undefined : index === current.answerIndex ? 'correct' : picked === index ? 'incorrect' : undefined}
            onClick={() => choose(index)}
            type="button"
          >
            <span className="decemberPracticeLetter" aria-hidden="true">{'ABC'[index]}</span>
            <span>{choice.text}</span>
          </button>
        ))}
      </div>
      {picked === undefined && current.hint && <PracticeHint key={stage.kind} hint={current.hint} />}
      {stage.kind === 'reason' && <TransferReason setId={setId} questionNumber={questionNumber} prompt={question.prompt} choices={choices} picked={stage.firstPick} onContinue={considerReason} />}
      {stage.kind !== 'reason' && picked !== undefined && (
        <>
          <div className="decemberStepFeedback" data-outcome={picked === current.answerIndex ? 'correct' : 'incorrect'} role="status">
            {picked !== current.answerIndex && current.choices[picked].feedback && (
              <p>{current.choices[picked].feedback}</p>
            )}
            <p><strong>{picked === current.answerIndex ? 'Correct.' : 'Worked answer.'}</strong> {key.feedback}</p>
          </div>
          {isFollowUp && (
            <button className="primaryAction" type="button" onClick={() => setStage(stage.firstPick === question.answerIndex
              ? { kind: 'reviewed', firstPick: stage.firstPick, picked: stage.firstPick }
              : { kind: 'retry', firstPick: stage.firstPick })}>
              {stage.firstPick === question.answerIndex ? 'Review my first choice' : 'Try the original again'}
            </button>
          )}
          {stage.kind === 'reviewed' && (
            <button className="primaryAction" type="button" disabled={loading} onClick={() => {
              const correct = stage.firstPick === question.answerIndex
              const needsRepair = stage.picked !== question.answerIndex || smallerCheckCorrect === false
              const aim = needsRepair ? 'repair' : correct && reason === 'I used a clue' ? 'extend' : 'confirm'
              onContinue(correct, aim)
            }}>
              {loading ? 'Finding the next question…' : last ? 'Finish practice' : 'Next practice question'}
            </button>
          )}
        </>
      )}
      {setId && stage.kind !== 'reason' && <TransferTutorLink setId={setId} questionNumber={questionNumber} prompt={question.prompt} choices={choices} firstPick={stage.kind === 'first' ? undefined : stage.firstPick} />}
      {map && (isFollowUp || stage.kind === 'reviewed') && (
        <section aria-label="Concept diagram" className="decemberPracticeMap" key={stage.kind}>
          <ConceptStructure map={map} />
        </section>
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
