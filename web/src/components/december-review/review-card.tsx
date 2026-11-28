import { FlaskConical, ListChecks, ShieldAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { ClaimChain, JustificationProbe, choiceLabels } from '@/components/december-review/claim-parts'
import { ReviewDiagram } from '@/components/december-review/review-diagram'
import { VerifyMode } from '@/components/december-review/verify-mode'
import { MarkdownContent } from '@/components/markdown-content'
import {
  TACTIC_LABELS,
  TRAP_LABELS,
  type Claim,
  type DiagramSpec,
  type JustificationKind,
  type ReviewCard as ReviewCardSpec,
} from '@/lib/review/content-schema'
import { gradeSelection } from '@/lib/review/grading'
import type { HistoricalAttempt } from '@/lib/review/postgres-review'
import type { StudyQuestion } from '@/lib/study/types'

export type CardAttemptResult = {
  correct: boolean
  selectedChoiceIds: string[]
  confidence: 'sure' | 'unsure'
}

export type ReviewCardHandlers = {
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
  diagram,
  history,
  labTitles,
  needsJustification,
  positionLabel,
  reason,
  learnFirst,
  allowReveal = false,
  handlers,
  onNext,
}: {
  question: StudyQuestion
  card: ReviewCardSpec
  diagram: DiagramSpec | undefined
  history: HistoricalAttempt[]
  labTitles: Record<string, string>
  needsJustification: boolean
  positionLabel?: string
  reason?: string
  learnFirst?: boolean
  allowReveal?: boolean
  handlers: ReviewCardHandlers
  onNext?: () => void
}) {
  const [selected, setSelected] = useState<string[]>([])
  const [result, setResult] = useState<CardAttemptResult | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [verifyOpen, setVerifyOpen] = useState(false)
  const [focusChoiceId, setFocusChoiceId] = useState<string | null>(null)
  const feedbackHeading = useRef<HTMLHeadingElement>(null)
  const isMulti = card.responseFormat === 'select_all' || card.acceptedChoiceSets.some((set) => set.length > 1)
  const misses = history.filter((attempt) => !attempt.isCorrect)
  const showFeedback = result !== null || revealed
  const pickedIds = result?.selectedChoiceIds ?? []
  const answerLabels = card.acceptedChoiceSets.map((set) => choiceLabels(question, set)).join(' or ')

  useEffect(() => {
    if (showFeedback) feedbackHeading.current?.focus()
  }, [showFeedback])

  function submit(confidence: 'sure' | 'unsure') {
    const grade = gradeSelection(card.responseFormat, card.acceptedChoiceSets, selected)
    const attempt = { correct: grade.isCorrect, selectedChoiceIds: selected, confidence }
    setResult(attempt)
    if (!grade.isCorrect) setVerifyOpen(true)
    handlers.onAttempt?.(attempt)
  }

  function toggleChoice(choiceId: string) {
    setSelected((previous) => {
      if (!isMulti) return [choiceId]
      return previous.includes(choiceId) ? previous.filter((id) => id !== choiceId) : [...previous, choiceId]
    })
  }

  const focusRegion = card.options.find((option) => option.choiceId === focusChoiceId)?.diagramFocus

  return (
    <article className="prepSurface prepQuestion decemberCard">
      <header className="prepQuestionHeader">
        <div>
          <div className="prepQuestionMeta">
            Chapter {card.chapterNumber}
            {misses.length > 0 && ` · missed ${misses.length}× (${history.map((attempt) => choiceLabels(question, attempt.selectedChoiceIds)).join(', then ')})`}
            {reason && ` · ${reason}`}
          </div>
          <h3>{question.id}</h3>
        </div>
        {positionLabel && <span className="prepBadge" data-tone="neutral">{positionLabel}</span>}
      </header>
      {learnFirst && !showFeedback && (
        <p className="decemberNotice">New topic: answer cold, then use the card to learn the relationships.</p>
      )}
      {card.status === 'flagged' && (
        <p className="decemberNotice" data-tone="alert">
          <ShieldAlert aria-hidden="true" size={16} /> This answer key is under review: {card.keyAudit?.note}
        </p>
      )}
      <MarkdownContent markdown={question.promptMarkdown} />
      <fieldset className="prepChoices" disabled={showFeedback}>
        <legend>{FORMAT_LEGENDS[card.responseFormat]}</legend>
        {question.choices.map((choice) => {
          const isSelected = selected.includes(choice.id)
          const isKey = showFeedback && card.options.find((option) => option.choiceId === choice.id)?.isKeyChoice
          return (
            <label className="prepChoice" key={choice.id} data-selected={isSelected} data-correct={Boolean(isKey)} data-incorrect={showFeedback && isSelected && !isKey}>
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
      {!showFeedback ? (
        <div className="reviewActions">
          <button className="primaryAction" disabled={!selected.length} onClick={() => submit('sure')} type="button">Submit · sure</button>
          <button className="secondaryAction" disabled={!selected.length} onClick={() => submit('unsure')} type="button">Submit · unsure</button>
          {allowReveal && (
            <button className="prepTextButton" onClick={() => setRevealed(true)} type="button">Show card without answering</button>
          )}
        </div>
      ) : (
        <section className="decemberFeedback" aria-label="Relationship review">
          <h4 ref={feedbackHeading} tabIndex={-1} className="decemberVerdict" data-correct={result?.correct}>
            {result ? `${result.correct ? 'Correct' : 'Not yet'} · answer ${answerLabels}` : `Answer ${answerLabels}`}
          </h4>
          {card.keyAudit && card.keyAudit.disposition !== 'verified' && card.status !== 'flagged' && (
            <p className="decemberNotice">{card.keyAudit.note}</p>
          )}
          <dl className="decemberAskedFor">
            <div><dt>Asks for</dt><dd>{card.verifySteps.askedFor}</dd></div>
            <div><dt>Stem</dt><dd><span className="decemberPolarity" data-polarity={card.polarity}>{card.polarity === 'negative' ? 'Negative: pick the false statement' : 'Positive: pick the true statement'}</span></dd></div>
          </dl>
          <p className="decemberTakeaway"><strong>Takeaway</strong> {card.takeaway}</p>
          {card.tactics.length > 0 && (
            <ul className="decemberTactics">
              {card.tactics.map((tactic) => <li key={tactic}>{TACTIC_LABELS[tactic] ?? tactic}</li>)}
            </ul>
          )}
          {diagram && <ReviewDiagram spec={diagram} focusRegionId={focusRegion} />}
          <OptionRows
            card={card}
            question={question}
            history={history}
            todaySelection={pickedIds}
            onFocusChoice={setFocusChoiceId}
          />
          {verifyOpen ? (
            <VerifyMode
              card={card}
              question={question}
              pickedChoiceIds={pickedIds}
              onVerifyClaim={handlers.onVerifyClaim}
              onJustify={handlers.onJustify}
            />
          ) : (result ? result.correct && needsJustification : true) ? (
            <JustificationProbe seed={question.id} probe={card.justification} onAnswer={handlers.onJustify} />
          ) : null}
          <div className="reviewActions">
            {!verifyOpen && (
              <button className="secondaryAction" onClick={() => setVerifyOpen(true)} type="button">
                <ListChecks aria-hidden="true" size={16} /> Verify this question · 5 steps
              </button>
            )}
            {card.labIds.map((labId) => (
              <button className="secondaryAction" key={labId} onClick={() => handlers.onOpenLab?.(labId)} type="button">
                <FlaskConical aria-hidden="true" size={16} /> Lab: {labTitles[labId] ?? labId}
              </button>
            ))}
            {onNext && <button className="primaryAction" onClick={onNext} type="button">Next</button>}
          </div>
        </section>
      )}
    </article>
  )
}

function OptionRows({ card, question, history, todaySelection, onFocusChoice }: {
  card: ReviewCardSpec
  question: StudyQuestion
  history: HistoricalAttempt[]
  todaySelection: string[]
  onFocusChoice: (choiceId: string | null) => void
}) {
  return (
    <ol className="decemberOptions">
      {question.choices.map((choice) => {
        const option = card.options.find((entry) => entry.choiceId === choice.id)
        if (!option) return null
        const picks = history
          .map((attempt, index) => attempt.selectedChoiceIds.includes(choice.id) ? `${ORDINALS[index] ?? `${index + 1}th`} pick` : null)
          .filter((pick): pick is string => pick !== null)
        if (todaySelection.includes(choice.id)) picks.push('today')
        return (
          <li
            key={choice.id}
            className="decemberOption"
            data-key={option.isKeyChoice}
            onMouseEnter={() => onFocusChoice(choice.id)}
            onMouseLeave={() => onFocusChoice(null)}
            onFocus={() => onFocusChoice(choice.id)}
            tabIndex={0}
          >
            <div className="decemberOptionHead">
              <span className="prepChoiceLetter">{choice.label}</span>
              <MarkdownContent className="decemberOptionText" markdown={choice.markdown} />
              <span className="decemberOptionBadges">
                {picks.map((pick) => <span className="prepBadge" data-tone="amber" key={pick}>{pick}</span>)}
                {card.polarity === 'negative' && (
                  <span className="prepBadge" data-tone="neutral">statement {option.statementTruth ? 'true' : 'false'}</span>
                )}
                <span className="prepBadge" data-tone={option.isKeyChoice ? 'green' : 'neutral'}>{option.isKeyChoice ? 'answer' : 'eliminate'}</span>
              </span>
            </div>
            <ClaimChain claims={option.claims} decisiveClaimId={option.decisiveClaimId} />
            <p className="decemberRowSummary">
              {option.trap && !option.isKeyChoice && <strong>{TRAP_LABELS[option.trap]}: </strong>}
              {option.rowSummary}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
