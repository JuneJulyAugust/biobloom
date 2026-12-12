import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { ClaimChain, choiceLabels } from '@/components/december-review/claim-parts'
import { ConceptStructure } from '@/components/december-review/concept-structure'
import { GuidedPractice } from '@/components/december-review/guided-practice'
import { MechanismPlayer, Prediction } from '@/components/december-review/lab-experiment'
import { ReviewFigure } from '@/components/december-review/review-figure'
import { MarkdownContent } from '@/components/markdown-content'
import { TRAP_LABELS, isCampbellTextbookFigure, type Claim, type ConceptLesson, type GuidedQuestion, type LabScenario, type ReviewCard } from '@/lib/review/content-schema'
import { gradeSelection } from '@/lib/review/grading'
import type { StudyQuestion } from '@/lib/study/types'

const STEPS = ['Question & concepts', 'Transfer questions', 'Options', 'Conclusion & traps'] as const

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

export function VerifyMode({ card, question, concept, workedCase, pickedChoiceIds, missedChoiceIds = [], originalChoices, optionRows, onVerifyClaim, focusOnOpen = true }: {
  card: ReviewCard
  question: StudyQuestion
  concept?: ConceptLesson
  workedCase?: LabScenario
  pickedChoiceIds: string[]
  missedChoiceIds?: string[]
  originalChoices: (options: { id: string; showChoices: boolean }) => ReactNode
  optionRows: ReactNode
  onVerifyClaim?: (claim: Claim, correct: boolean) => void
  focusOnOpen?: boolean
}) {
  const [step, setStep] = useState(0)
  const [judgments, setJudgments] = useState<Record<string, boolean>>({})
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const id = useId()
  const target = card.options.find((option) => option.choiceId === verifyTargetChoiceId(card, pickedChoiceIds))!
  const grade = gradeSelection(card.responseFormat, card.acceptedChoiceSets, pickedChoiceIds)
  const differences = card.status === 'verified' && pickedChoiceIds.length
    ? [...grade.extraChoiceIds, ...grade.missingChoiceIds]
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

  useEffect(() => {
    if (focusOnOpen) tabs.current[0]?.focus({ preventScroll: true })
  }, [focusOnOpen])

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>) {
    const next = {
      ArrowLeft: (step + STEPS.length - 1) % STEPS.length,
      ArrowRight: (step + 1) % STEPS.length,
      Home: 0,
      End: STEPS.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setStep(next)
    tabs.current[next]?.focus()
  }

  const panels = [
    <section key="concept-lesson" className="decemberConceptLesson" aria-label="Concept lesson">
      <header className="decemberConceptIntro">
        <h4>{concept?.title ?? 'Question and concepts'}</h4>
        <p>{card.verifySteps.askedFor}</p>
        {differences.map(choiceId => (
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
    </section>,
    practice && <GuidedPractice setId={`review/${card.questionId}`} canonicalQuestions={practice} questions={startWithMissedRelationship(card, practice, missedChoiceIds)} maps={maps} />,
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
      <div className="decemberVerifySteps" role="tablist" aria-label="Review steps">
        {STEPS.map((label, index) => (
          <button
            key={label}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            ref={(element) => { tabs.current[index] = element }}
            aria-selected={index === step}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={index === step ? 0 : -1}
            onClick={() => setStep(index)}
            onKeyDown={navigateTabs}
          >
            <span>{index + 1}</span>{' '}{label}
          </button>
        ))}
      </div>
      <a className="decemberReferenceJump" href={`#${id}-exam-reference`}>View exam question ↓</a>
      <div className="decemberVerifyBody">
        {STEPS.map((label, index) => (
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
              {panels[index]}
            </div>
          </div>
        ))}
        {originalChoices({ id: `${id}-exam-reference`, showChoices: step !== 2 })}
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
