import { LockKeyhole } from 'lucide-react'
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { ClaimChain, choiceLabels } from '@/components/december-review/claim-parts'
import { ConceptStructure } from '@/components/december-review/concept-structure'
import { GuidedPractice } from '@/components/december-review/guided-practice'
import { MechanismPlayer, Prediction } from '@/components/december-review/lab-experiment'
import type { ReviewAnswer } from '@/lib/review/postgres-review'
import { ReviewFigure } from '@/components/december-review/review-figure'
import { MarkdownContent } from '@/components/markdown-content'
import { TRAP_LABELS, isCampbellTextbookFigure, type Claim, type ConceptLesson, type GuidedQuestion, type LabScenario, type ReviewCard } from '@/lib/review/content-schema'
import { gradeSelection } from '@/lib/review/grading'
import type { StudyQuestion } from '@/lib/study/types'

const LESSON = ['Question & concepts', 'Transfer questions']
const EXPLANATION = ['Options', 'Conclusion & traps']

export function verifyTargetChoiceId(card: ReviewCard, pickedChoiceIds: string[]): string {
  const grade = gradeSelection(card.responseFormat, card.acceptedChoiceSets, pickedChoiceIds)
  return grade.extraChoiceIds[0] ?? grade.missingChoiceIds[0] ?? grade.matchedSet?.[0] ?? card.options[0]!.choiceId
}

function startWithMissedRelationship(card: ReviewCard, questions: GuidedQuestion[], missedChoiceIds: string[]): GuidedQuestion[] {
  if (!missedChoiceIds.length || card.status !== 'verified') return questions
  const grade = gradeSelection(card.responseFormat, card.acceptedChoiceSets, missedChoiceIds)
  if (grade.isCorrect) return questions
  const targeted = questions.find(question => question.reviewsQuestionId === card.questionId)
  if (targeted) return [targeted, ...questions.filter(question => question !== targeted)]
  if (card.keyAudit && card.keyAudit.disposition !== 'verified') return questions
  const missed = card.options.filter(option => grade.extraChoiceIds.includes(option.choiceId) || grade.missingChoiceIds.includes(option.choiceId))
  const relationshipKinds = new Set(missed.map((option) => option.claims.find((claim) => claim.id === option.decisiveClaimId)?.kind))
  const specific = questions.findIndex((question) => question.reviewsChoices?.some((choiceId) => grade.extraChoiceIds.includes(choiceId)))
  const first = specific >= 0 ? specific : questions.findIndex((question) => question.relationship && relationshipKinds.has(question.relationship))
  return first > 0 ? [questions[first], ...questions.slice(0, first), ...questions.slice(first + 1)] : questions
}

export function VerifyMode({ card, question, concept, workedCase, practiceId, retryForm, recheck, pickedChoiceIds, missedChoiceIds = [], originalChoices, optionRows, onVerifyClaim, focusOnOpen = true }: {
  card: ReviewCard
  question: StudyQuestion
  concept?: ConceptLesson
  workedCase?: LabScenario
  practiceId?: string
  retryForm?: ReactNode
  recheck?: ReviewAnswer
  pickedChoiceIds: string[]
  missedChoiceIds?: string[]
  originalChoices: (options: { id: string; showChoices: boolean }) => ReactNode
  optionRows: ReactNode
  onVerifyClaim?: (claim: Claim, correct: boolean) => void
  focusOnOpen?: boolean
}) {
  const locked = Boolean(retryForm)
  const withCheck = locked || Boolean(recheck)
  const steps = withCheck ? [...LESSON, recheck ? 'Before & after' : 'Answer again', ...EXPLANATION] : [...LESSON, ...EXPLANATION]
  const [step, setStep] = useState(0)
  const [practiceDone, setPracticeDone] = useState(false)
  const available = locked ? (practiceDone ? 3 : 2) : steps.length
  const checking = withCheck && step === 2
  const showReference = !checking || !locked
  const [judgments, setJudgments] = useState<Record<string, boolean>>({})
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const id = useId()
  const target = card.options.find((option) => option.choiceId === verifyTargetChoiceId(card, pickedChoiceIds))!
  const grade = gradeSelection(card.responseFormat, card.acceptedChoiceSets, pickedChoiceIds)
  const finalGrade = recheck ? gradeSelection(card.responseFormat, card.acceptedChoiceSets, recheck.selectedChoiceIds) : grade
  const differences = !locked && card.status === 'verified' && pickedChoiceIds.length
    ? [...finalGrade.extraChoiceIds, ...finalGrade.missingChoiceIds]
    : []
  const answerLabels = card.acceptedChoiceSets.map((set) => choiceLabels(question, set)).join(' or ')
  const caveat = card.keyAudit?.disposition === 'intended_answer_with_caveat'
  const distractors = card.options.filter((option) => !option.isKeyChoice)
  const trapOption = distractors.find((option) => missedChoiceIds.includes(option.choiceId))
    ?? distractors.find((option) => option.trap) ?? distractors[0]
  const trap = trapOption?.claims.find((claim) => claim.id === trapOption.decisiveClaimId)
  const foundations = card.lesson?.foundations ?? concept?.foundations
  const figure = card.lesson?.figure ?? concept?.figure
  const practice = card.lesson?.practice ?? concept?.practice
  const maps = [...(concept ? [concept.map] : []), ...(card.lesson?.additionalMaps ?? [])]
  const trapTag = trap?.trap ?? trapOption?.trap
  const examTrap = card.lesson?.examTrap ?? (caveat ? card.keyAudit?.note : trap?.correction ?? trapOption?.rowSummary)

  const completePractice = useCallback(() => {
    setPracticeDone(true)
    setStep(2)
  }, [])

  useEffect(() => {
    if (focusOnOpen && !recheck && step === 0) tabs.current[0]?.focus({ preventScroll: true })
    if (checking) tabs.current[2]?.focus()
  }, [focusOnOpen, checking, recheck, step])

  function openStep(index: number) {
    setStep(index)
    tabs.current[index]?.focus()
  }

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>) {
    const next = {
      ArrowLeft: (step + available - 1) % available,
      ArrowRight: (step + 1) % available,
      Home: 0,
      End: available - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    openStep(next)
  }

  const panels = [
    <section key="concept-lesson" className="decemberConceptLesson" aria-label="Concept lesson">
      <header className="decemberConceptIntro">
        <h4>{concept?.title ?? 'Question and concepts'}</h4>
        <p>{card.verifySteps.askedFor}</p>
        {!withCheck && differences.map(choiceId => (
          <p key={choiceId}>
            <strong>{grade.extraChoiceIds.includes(choiceId) ? 'You chose' : 'You left out'} {choiceLabels(question, [choiceId])}. </strong>
            {card.options.find(option => option.choiceId === choiceId)?.rowSummary}
          </p>
        ))}
      </header>
      <div className="decemberConceptModels">
        {maps.map((map) => <ConceptStructure key={map.id} map={map} />)}
      </div>
      <div className="decemberConceptReading">
        {foundations && (
          <section className="decemberConceptNotes" aria-label="Concept notes">
            <h5>Concept notes</h5>
            <MarkdownContent className="decemberConceptProse" markdown={foundations} />
            {card.lesson?.textbook && <p className="decemberTextbook">{card.lesson.textbook}</p>}
          </section>
        )}
        {figure && (
          <section className="decemberConceptReference" aria-label="Lesson figure">
            <h5>{figure.source.provided || isCampbellTextbookFigure(figure.src) ? 'Textbook figure' : 'Reference figure'}</h5>
            <div className="decemberFigureExercise">
              <ReviewFigure figure={figure} className="decemberConceptFigure" />
              {concept?.figureCheck && figure.src === concept.figure.src && <Prediction question={concept.figureCheck} />}
            </div>
          </section>
        )}
      </div>
      {workedCase && <WorkedConceptCase scenario={workedCase} active={step === 0} />}
      {locked && <div className="reviewActions">
        <button type="button" className="primaryAction" onClick={() => openStep(practiceDone ? 2 : 1)}>
          {practiceDone ? 'Answer again' : 'Continue to transfer questions'}
        </button>
      </div>}
    </section>,
    practice && <GuidedPractice setId={`review/${card.questionId}`} practiceId={practiceId} canonicalQuestions={practice}
      questions={startWithMissedRelationship(card, practice, missedChoiceIds)} maps={maps}
      onComplete={locked ? completePractice : undefined} />,
    ...(withCheck ? [
      <section key="recheck" className="decemberRecheck" aria-label="Answer again">
        {recheck ? (
          <>
            <h4 role="status">{recheck.correct
              ? grade.isCorrect ? 'Correct both times' : 'You corrected your answer'
              : grade.isCorrect ? 'Your first answer was correct' : 'Still worth reviewing'}</h4>
            <div className="decemberComparison">
              <p className="decemberAnswerStatus" data-correct={grade.isCorrect}>Before practice · {choiceLabels(question, pickedChoiceIds)} · {grade.isCorrect ? 'Correct' : 'Incorrect'}</p>
              <p className="decemberAnswerStatus" data-correct={recheck.correct}>After practice · {choiceLabels(question, recheck.selectedChoiceIds)} · {recheck.correct ? 'Correct' : 'Incorrect'}</p>
            </div>
            <p><strong>{caveat ? 'Intended answer' : 'Answer'} {answerLabels}.</strong> {card.lesson?.conclusion ?? card.takeaway}</p>
            {differences.map(choiceId => (
              <p key={choiceId}><strong>{finalGrade.extraChoiceIds.includes(choiceId) ? 'You chose' : 'You left out'} {choiceLabels(question, [choiceId])}. </strong>
                {card.options.find(option => option.choiceId === choiceId)?.rowSummary}
              </p>
            ))}
            <div className="reviewActions">
              <button type="button" className="secondaryAction" onClick={() => openStep(3)}>Compare all options</button>
            </div>
          </>
        ) : (
          <>
            <h4>Try the exam question again</h4>
            <p>Use what you just practiced. Your first answer stays on record.</p>
            {retryForm}
          </>
        )}
      </section>,
    ] : []),
    <>
      <h4 className="decemberOptionsTitle">Why each choice fits or fails</h4>
      {card.polarity === 'negative' && <p className="decemberQuestionTask">The stem asks for the exception. Check what each choice does before deciding whether it belongs.</p>}
      {card.responseFormat === 'select_all' && card.polarity !== 'negative' && (
        <p className="decemberQuestionTask">Judge each choice on its own. A correct statement stays selected even when another one fails.</p>
      )}
      {optionRows}
      {onVerifyClaim && (
        <details className="decemberClaimDetails">
          <summary>Check a claim from option {choiceLabels(question, [target.choiceId])}</summary>
          {target.claims.map((claim) => (
            <div className="decemberJudgeCard" key={claim.id}>
              {claim.id in judgments ? <ClaimChain claims={[claim]} /> : (
                <>
                  <p className="decemberClaimText">{claim.subject} <em>{claim.relation}</em> {claim.object}</p>
                  {claim.truth === 'true_with_condition' && <p>Assume this condition holds. {claim.condition}</p>}
                  <div className="decemberSegmented" role="group" aria-label="Is this claim true?">
                    {[true, false].map((answer) => (
                      <button type="button" key={String(answer)} onClick={() => {
                        setJudgments((previous) => ({ ...previous, [claim.id]: answer }))
                        onVerifyClaim(claim, answer === (claim.truth !== 'false'))
                      }}>{answer ? 'True' : 'False'}</button>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </details>
      )}
    </>,
    <section key="conclusion" className="decemberConclusion" aria-label="Conclusion">
      <div className="decemberAnswerReason" data-flagged={card.status === 'flagged'}>
        <h4>{card.status === 'flagged' ? 'Stored key under review' : caveat ? 'Intended answer' : 'Answer'} {answerLabels}.</h4>
        <p>{card.lesson?.conclusion ?? card.takeaway}</p>
      </div>
      {card.status === 'flagged' && card.keyAudit && <p className="decemberNotice">{card.keyAudit.note}</p>}
      {examTrap ? (
        <div className="decemberExamTrap">
          <h5>{!card.lesson && !caveat && trapTag ? TRAP_LABELS[trapTag] : 'Exam trap'}</h5>
          <p>{examTrap}</p>
        </div>
      ) : null}
    </section>,
  ]

  return (
    <section className="decemberVerify" aria-label="Guided review">
      <div className="decemberVerifySteps" data-recheck={withCheck} role="tablist" aria-label="Review steps">
        {steps.map((label, index) => (
          <button
            key={index}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            ref={(element) => { tabs.current[index] = element }}
            aria-selected={index === step}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={index === step ? 0 : -1}
            disabled={index >= available}
            onClick={() => setStep(index)}
            onKeyDown={navigateTabs}
          >
            <span>{index + 1}</span>{' '}{label}
            {index >= available && <LockKeyhole size={14} aria-hidden="true" />}
          </button>
        ))}
      </div>
      {locked && !checking && <div className="decemberNotice">
        {practiceDone
          ? <button className="prepTextButton" type="button" onClick={() => openStep(2)}>Answer again to see the explanations</button>
          : 'Finish the transfer questions, then answer the exam question again to unlock the explanations.'}
      </div>}
      {showReference && <a className="decemberReferenceJump" href={`#${id}-exam-reference`}>View exam question ↓</a>}
      <div className="decemberVerifyBody" data-reference={showReference}>
        {steps.map((label, index) => (
          <div
            key={label}
            className="decemberPanel"
            id={`${id}-panel-${index}`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${index}`}
            tabIndex={0}
            hidden={step !== index}
          >
            <div className="decemberLesson">
              {index < available && panels[index]}
            </div>
          </div>
        ))}
        {showReference && originalChoices({ id: `${id}-exam-reference`, showChoices: step !== steps.length - 2 })}
      </div>
    </section>
  )
}

function WorkedConceptCase({ scenario, active }: { scenario: LabScenario; active: boolean }) {
  const section = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!section.current || !globalThis.IntersectionObserver) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(section.current)
    return () => observer.disconnect()
  }, [])
  return (
    <section ref={section} className="decemberWorkedCase" aria-label="Worked mechanism">
      <h5>{scenario.label}</h5>
      <p>{scenario.setup}</p>
      <MechanismPlayer showExplanation scenario={scenario} active={active && (visible || !globalThis.IntersectionObserver)} onActivate={() => setVisible(true)} />
    </section>
  )
}
