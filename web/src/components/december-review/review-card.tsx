import { FlaskConical, ListChecks, ShieldAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { ClaimChain, JustificationProbe, choiceLabels } from '@/components/december-review/claim-parts'
import { ReviewFigure } from '@/components/december-review/review-figure'
import { useReviewDraft } from './review-drafts'
import { VerifyMode } from '@/components/december-review/verify-mode'
import { MarkdownContent } from '@/components/markdown-content'
import {
  type Claim,
  type ConceptLesson,
  type GuidedLab,
  type JustificationKind,
  type ReviewCard as ReviewCardSpec,
} from '@/lib/review/content-schema'
import { gradeSelection } from '@/lib/review/grading'
import type { HistoricalAttempt, ReviewAnswer } from '@/lib/review/postgres-review'
import type { StudyQuestion } from '@/lib/study/types'

export type CardAttemptResult = {
  correct: boolean
  selectedChoiceIds: string[]
  confidence: 'sure' | 'unsure'
}

export type ReviewCardHandlers = {
  onRecheck?: (result: ReviewAnswer) => void
  onAttempt?: (result: CardAttemptResult) => void
  onJustify?: (kind: JustificationKind) => void
  onVerifyClaim?: (claim: Claim, correct: boolean) => void
  onOpenLab?: (labId: string) => void
}

const FORMAT_LEGENDS = {
  single: 'Choose one answer',
  select_all: 'Choose every correct answer',
  combination: 'Choose the correct combination',
} as const

const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th']

export function ReviewQuestionCard({
  question,
  card,
  concept,
  labsById,
  history,
  labTitles,
  scheduledLabIds = [],
  needsJustification,
  positionLabel,
  reason,
  learnFirst,
  allowReveal = false,
  practiceId = 'review/' + card.questionId,
  savedAnswer,
  reviewOnly = false,
  onToggleReviewed,
  isReviewed,
  handlers,
  onNext,
  nextLabel = 'Next question',
}: {
  question: StudyQuestion
  card: ReviewCardSpec
  concept?: ConceptLesson
  labsById?: ReadonlyMap<string, GuidedLab>
  history: HistoricalAttempt[]
  labTitles: Record<string, string>
  scheduledLabIds?: string[]
  needsJustification: boolean
  positionLabel?: string
  reason?: string
  learnFirst?: boolean
  allowReveal?: boolean
  practiceId?: string
  savedAnswer?: ReviewAnswer & { recheck?: ReviewAnswer }
  reviewOnly?: boolean
  onToggleReviewed?: () => void
  isReviewed?: boolean
  handlers: ReviewCardHandlers
  onNext?: () => void
  nextLabel?: string
}) {
  const [retry, setRetry] = useState<ReviewAnswer | null>(null)
  const [result, setResult] = useState<CardAttemptResult | null>(null)
  const [revealed, setRevealed] = useState(false)
  const resumeReason = Boolean(savedAnswer?.correct && needsJustification && !reviewOnly)
  const [verifyOpen, setVerifyOpen] = useState((Boolean(savedAnswer) && !resumeReason) || reviewOnly)
  const [askIndependentReason, setAskIndependentReason] = useState(resumeReason)
  const [reasonAnswered, setReasonAnswered] = useState(false)
  const feedbackHeading = useRef<HTMLHeadingElement>(null)
  const misses = history.filter((attempt) => !attempt.isCorrect)
  const answer = result ?? savedAnswer
  const showFeedback = Boolean(answer) || revealed || reviewOnly
  const pickedIds = answer?.selectedChoiceIds ?? []
  const recheck = retry ?? savedAnswer?.recheck
  const practice = card.lesson?.practice ?? concept?.practice
  const checkAfterPractice = Boolean(answer && card.status === 'verified' && practice?.length && (!reviewOnly || recheck))
  const awaitingCheck = checkAfterPractice && !recheck

  useEffect(() => {
    if (askIndependentReason && !verifyOpen) feedbackHeading.current?.focus()
  }, [askIndependentReason, verifyOpen])

  function submit(selected: string[], confidence: 'sure' | 'unsure') {
    const grade = gradeSelection(card.responseFormat, card.acceptedChoiceSets, selected)
    const attempt = { correct: grade.isCorrect, selectedChoiceIds: selected, confidence }
    setResult(attempt)
    const independent = grade.isCorrect && needsJustification
    setAskIndependentReason(independent)
    setVerifyOpen(!independent)
    handlers.onAttempt?.(attempt)
  }

  function submitRecheck(selectedChoiceIds: string[]) {
    const correct = gradeSelection(card.responseFormat, card.acceptedChoiceSets, selectedChoiceIds).isCorrect
    const after = { selectedChoiceIds, correct }
    setRetry(after)
    handlers.onRecheck?.(after)
  }

  return (
    <article className="prepSurface prepQuestion decemberCard">
      <header className="prepQuestionHeader">
        <div>
          <div className="prepQuestionMeta">
            Chapter {card.chapterNumber}
            {verifyOpen && !awaitingCheck && misses.length > 0 && ` · missed ${misses.length}× (${misses.map((attempt) => choiceLabels(question, attempt.selectedChoiceIds)).join(', then ')})`}
            {reason && ` · ${reason}`}
          </div>
          <h3 tabIndex={-1}>{question.id}</h3>
        </div>
        <div className="decemberCardStatus">
          {positionLabel && <span className="prepBadge" data-tone="neutral">{positionLabel}</span>}
          {answer && verifyOpen && card.status !== 'flagged' && !recheck && (
            <p className="decemberAnswerStatus" data-correct={answer.correct}>
              {awaitingCheck && 'First try · '}{answer.correct ? 'Correct' : 'Incorrect'}{!awaitingCheck && ' · Your answer ' + choiceLabels(question, pickedIds)}
            </p>
          )}
        </div>
      </header>
      {learnFirst && !showFeedback && (
        <p className="decemberNotice">New topic: answer cold, then use the card to learn the relationships.</p>
      )}
      {card.status === 'flagged' && (
        <p className="decemberNotice" data-tone="alert">
          <ShieldAlert aria-hidden="true" size={16} /> This answer key is under review.
        </p>
      )}
      {!verifyOpen && <MarkdownContent markdown={question.promptMarkdown} />}
      {showFeedback && !verifyOpen && <OriginalChoices question={question} />}
      {!showFeedback ? (
        <ExamChoices card={card} question={question} onSubmit={submit}
          onReveal={allowReveal ? () => { setRevealed(true); setVerifyOpen(true) } : undefined} />
      ) : (
        <section className="decemberFeedback" aria-label="Worked question">
          {verifyOpen ? (
            <VerifyMode
              card={card}
              question={question}
              practiceId={practiceId}
              recheck={recheck}
              retryForm={awaitingCheck && (
                <ExamChoices card={card} question={question} draftKey={practiceId + '/recheck'} onRecheck={submitRecheck} />
              )}
              concept={concept}
              workedCase={concept?.workedCase && labsById?.get(concept.workedCase.labId)?.experiment?.scenarios.find((scenario) => scenario.id === concept.workedCase?.scenarioId)}
              pickedChoiceIds={pickedIds}
              missedChoiceIds={answer && !answer.correct ? pickedIds : misses.at(-1)?.selectedChoiceIds}
              onVerifyClaim={handlers.onVerifyClaim}
              focusOnOpen={!reviewOnly && (!savedAnswer || Boolean(result))}
              originalChoices={({ id, showChoices }) => <OriginalChoices question={question} id={id} showChoices={showChoices} selectedChoiceIds={awaitingCheck ? [] : pickedIds} />}
              optionRows={<OptionRows card={card} question={question} history={history} todaySelection={pickedIds} afterSelection={recheck?.selectedChoiceIds} />}
            />
          ) : askIndependentReason && (
            <>
              <h4 ref={feedbackHeading} tabIndex={-1} className="decemberVerdict" data-correct="true">Correct</h4>
              <p>Choose the reason that proves your answer before continuing. This check counts toward mastery.</p>
              <JustificationProbe seed={question.id} probe={card.justification} onAnswer={kind => {
                setReasonAnswered(true)
                handlers.onJustify?.(kind)
              }} />
            </>
          )}
          {(verifyOpen || reasonAnswered) && <div className="reviewActions">
            {onNext && (!awaitingCheck || answer?.correct) && <button className="primaryAction" onClick={onNext} type="button">{nextLabel}</button>}
            {onToggleReviewed && (!awaitingCheck || answer?.correct) && (
              <button className="primaryAction" onClick={onToggleReviewed} type="button">{isReviewed ? 'Review again later' : 'Mark reviewed'}</button>
            )}
            {handlers.onOpenLab && card.labIds.map((labId) => {
              const title = labTitles[labId] ?? labId
              const assigned = scheduledLabIds.includes(labId)
              const label = assigned ? 'Today’s lab' : 'Related lab'
              return (
                <button aria-label={`${title}, ${label}`} className="secondaryAction decemberLinkedLab" key={labId} onClick={() => handlers.onOpenLab?.(labId)} type="button">
                  <FlaskConical aria-hidden="true" size={16} /> <span>{title}</span>
                  <small className="prepBadge" data-tone={assigned ? 'amber' : 'neutral'}>{label}</small>
                </button>
              )
            })}
            {!verifyOpen && (
              <button className="secondaryAction" onClick={() => setVerifyOpen(true)} type="button">
                <ListChecks aria-hidden="true" size={16} /> Open guided review
              </button>
            )}
          </div>}
        </section>
      )}
    </article>
  )
}

function ExamChoices({ question, card, onSubmit, onReveal, onRecheck, draftKey }: {
  question: StudyQuestion
  card: ReviewCardSpec
  onSubmit?: (selected: string[], confidence: 'sure' | 'unsure') => void
  onReveal?: () => void
  onRecheck?: (selected: string[]) => void
  draftKey?: string
}) {
  const [selected, setSelected] = useReviewDraft<string[]>(draftKey ?? null, [])
  const isMulti = card.responseFormat === 'select_all' || card.acceptedChoiceSets.some(set => set.length > 1)

  function toggleChoice(choiceId: string) {
    if (!isMulti) setSelected([choiceId])
    else setSelected(selected.includes(choiceId) ? selected.filter(id => id !== choiceId) : [...selected, choiceId])
  }

  return (
    <>
      {onRecheck && <MarkdownContent markdown={question.promptMarkdown} />}
      <fieldset className="prepChoices">
        <legend>{FORMAT_LEGENDS[card.responseFormat]}</legend>
        <p className="decemberQuestionTask">
          {onRecheck
            ? isMulti ? 'Test every option again, including the boxes you leave empty.' : 'Which clue now rules out your closest alternative?'
            : isMulti
              ? 'Check every choice separately. Before submitting, give a reason for each box you left empty.'
              : card.polarity === 'negative'
                ? 'You need the exception. Which part of your choice contradicts the rule?'
                : card.responseFormat === 'combination'
                  ? 'Decide which statements hold before comparing the combinations. Check that your choice includes every one.'
                  : 'Before choosing “sure”, name the clue that rules out your closest alternative.'}
        </p>
        {question.choices.map((choice) => {
          const isSelected = selected.includes(choice.id)
          return (
            <label className="prepChoice" key={choice.id} data-selected={isSelected}>
              <input
                checked={isSelected}
                name={`december-${question.id}`}
                onChange={() => toggleChoice(choice.id)}
                type={isMulti ? 'checkbox' : 'radio'}
              />
              <span className="prepChoiceLetter">{choice.label}</span>
              <MarkdownContent className="prepChoiceText" markdown={choice.markdown} />
            </label>
          )
        })}
      </fieldset>
      <div className="reviewActions">
        {onRecheck ? (
          <button className="primaryAction" disabled={!selected.length} onClick={() => {
            onRecheck(selected)
            setSelected([])
          }} type="button">Check my answer</button>
        ) : (
          <>
            <button className="primaryAction" disabled={!selected.length} onClick={() => onSubmit?.(selected, 'sure')} type="button">Submit · sure</button>
            <button className="secondaryAction" disabled={!selected.length} onClick={() => onSubmit?.(selected, 'unsure')} type="button">Submit · unsure</button>
            {onReveal && <button className="prepTextButton" onClick={onReveal} type="button">Show card without answering</button>}
          </>
        )}
      </div>
    </>
  )
}

function OriginalChoices({ question, id, showChoices = true, selectedChoiceIds = [] }: {
  question: StudyQuestion
  id?: string
  showChoices?: boolean
  selectedChoiceIds?: string[]
}) {
  return (
    <aside className="decemberOriginalChoices" aria-label={id ? 'Exam question' : 'Original answer choices'} id={id} tabIndex={id ? -1 : undefined}>
      {showChoices && <>
        <h5>Original answer choices</h5>
        <ul aria-label="Original answer choices">
          {question.choices.map((choice) => (
            <li key={choice.id} data-picked={selectedChoiceIds.includes(choice.id) || undefined}>
              <span className="prepChoiceLetter">{choice.label}</span>
              <MarkdownContent className="prepChoiceText" markdown={choice.markdown} />
            </li>
          ))}
        </ul>
      </>}
      {id && <>
        <h5>Exam question</h5>
        <MarkdownContent className="decemberExamStem" markdown={question.promptMarkdown} />
      </>}
    </aside>
  )
}

function OptionRows({ card, question, history, todaySelection, afterSelection }: {
  card: ReviewCardSpec
  question: StudyQuestion
  history: HistoricalAttempt[]
  todaySelection: string[]
  afterSelection?: string[]
}) {
  return (
    <ol className="decemberOptions">
      {question.choices.map((choice) => {
        const option = card.options.find((entry) => entry.choiceId === choice.id)
        if (!option) return null
        const picks = history
          .map((attempt, index) => attempt.selectedChoiceIds.includes(choice.id) ? `${ORDINALS[index] ?? `${index + 1}th`} pick` : null)
          .filter((pick): pick is string => pick !== null)
        if (todaySelection.includes(choice.id)) picks.push(afterSelection ? 'Before practice' : 'today')
        if (afterSelection?.includes(choice.id)) picks.push('After practice')
        const figure = option.illustration
        return (
          <li key={choice.id} className="decemberOption">
            <div className="decemberOptionHead">
              <span className="prepChoiceLetter">{choice.label}</span>
              <MarkdownContent className="decemberOptionText" markdown={choice.markdown} />
              <span className="decemberOptionBadges">
                {card.status !== 'flagged' && <span className="decemberOptionVerdict" data-keep={option.isKeyChoice}>{option.isKeyChoice ? card.acceptedChoiceSets.length > 1 ? 'Accept' : 'Keep' : 'Eliminate'} {choice.label}</span>}
                {picks.map((pick) => <span className="prepBadge" data-tone="amber" key={pick}>{pick}</span>)}
              </span>
            </div>
            <div className="decemberOptionExplanation" data-illustrated={Boolean(figure)}>
              {figure && <ReviewFigure figure={figure} className="decemberOptionIllustration" />}
              <div>
                <p className="decemberRowSummary">{option.rowSummary}</p>
                <details className="decemberClaimDetails" open={option.claims.length > 1 ? true : undefined}>
                  <summary>{option.claims.length > 1 ? 'Test each part of this option' : 'Check the reasoning'}</summary>
                  <ClaimChain claims={option.claims} decisiveClaimId={option.decisiveClaimId} />
                </details>
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
