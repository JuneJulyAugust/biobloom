import { useEffect, useRef, useState, type ReactNode } from 'react'

import { MarkdownContent } from '@/components/markdown-content'
import { guidedMock } from '@/lib/study/mock-plan'
import { reviewDateLabel } from '@/lib/review/december-inputs'
import { useMockAttempts } from './use-mock-attempts'
import { mockHref, mockSchedule, mockTitle } from '@/lib/study/mock-schedule'
import { isMockFinished, mockDeadline, mockResult, type MockAttempt, type MockQuestion } from '@/lib/study/open-mock'
import { fullCredit, needsReview } from '@/lib/study/original-review'

const guidedPapers = mockSchedule.map(guidedMock).filter(paper => paper !== undefined)

export function MockReviewShelf({ studentId }: { studentId: string }) {
  const { attempts, notice, loading, offline } = useMockAttempts(studentId)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const deadlines = guidedPapers.flatMap(({ id, minutes }) => {
      const attempt = attempts[id]
      return attempt && !isMockFinished(attempt, now, minutes) ? [mockDeadline(attempt, minutes)] : []
    })
    if (!deadlines.length) return
    const timer = window.setTimeout(() => setNow(Date.now()), Math.min(...deadlines) - Date.now())
    return () => window.clearTimeout(timer)
  }, [attempts, now])

  if (loading || offline) return notice
  const opens = mockSchedule.filter(({ id }) => {
    const attempt = attempts[id]
    return /^\d{4}$/.test(id) && attempt && isMockFinished(attempt, now)
  })
  return (
    <section className="prepSurface originalShelf">
      {notice}
      {opens.length > 0 && <>
        <h3>Open exams</h3>
        <p>Spend 30 minutes per paper. Start with missed questions and save anything unclear for class.</p>
        {opens.map(({ id }) => (
          <article key={id}>
            <h4>{mockTitle(id)}</h4>
            <a className="secondaryAction compact" href={mockHref(id)} aria-label={'Review ' + mockTitle(id)}>Review paper</a>
          </article>
        ))}
      </>}
      <h3>Semifinals and BioBloom originals</h3>
      <p>Review missed, partially correct, unanswered and flagged questions. A correct retry clears each one. Check written and disputed answers yourself. Review leaves the timed score unchanged.</p>
      {guidedPapers.map(({ id, title, date, minutes, questions }) => {
        const attempt = attempts[id]
        const finished = attempt && isMockFinished(attempt, now, minutes)
        const score = finished && mockResult({ questions }, attempt)
        const pending = finished ? questions.filter(question => needsReview(question, attempt)) : []
        const areas = new Set(pending.map(question => question.lesson!.area))
        const action = finished ? pending.length ? 'Resume review' : 'View solutions' : attempt ? 'Resume exam' : 'Open exam'
        return (
          <article key={id}>
            <div>
              <h4>{title} · {reviewDateLabel(date)}</h4>
              {score ? <>
                <p>{id === 'semi-2025' ? 'Provisional score' : 'Timed score'} {score.points} / {score.maximumPoints} · <strong>{pending.length} left to review</strong></p>
                {areas.size > 0 && <p>{[...areas].join(' · ')}</p>}
              </> : <p>{attempt ? 'In progress' : minutes + ' minutes'}</p>}
            </div>
            <a className="secondaryAction compact" href={mockHref(id)} aria-label={action + ' for ' + title}>{action}</a>
          </article>
        )
      })}
    </section>
  )
}

export function MockLessonReview({ question, attempt, onRecord, children }: {
  children: ReactNode
  question: MockQuestion
  attempt: MockAttempt
  onRecord: (choice: string | number) => void
}) {
  const { area, concept, transfer: [prompt, options, correct, explanation], reasons } = question.lesson!
  const history = attempt.review?.[question.id]
  const check = history?.transfer.at(-1)
  const retry = history?.retries.at(-1)
  const examAnswer = attempt.answers[question.id]?.[0]
  const key = question.correctChoiceIds[0]!
  const [retrying, setRetrying] = useState(false)
  const [selection, setSelection] = useState<string[]>()
  const single = question.format === 'single'
  const statements = question.format === 'true-false'
  const retryCorrect = retry !== undefined && fullCredit(question, [...retry])
  const passed = check === correct
  const solution = !retrying && (question.unscored || retry !== undefined || !needsReview(question, attempt))
  const retryHeading = useRef<HTMLLegendElement>(null)
  const result = useRef<HTMLParagraphElement>(null)
  const showRetry = passed && !solution
  const previousRetry = useRef(showRetry)
  useEffect(() => {
    if (previousRetry.current === showRetry) return
    previousRetry.current = showRetry
    if (showRetry) retryHeading.current?.focus()
    else result.current?.focus()
  }, [showRetry])
  const picked = (id: string | undefined) => id?.toUpperCase() ?? 'Blank'
  return (
    <div className="originalLesson">
      {!solution && !passed && !reasons && (
        <ol className="prepChoicesReadOnly" aria-label="Exam choices">
          {question.choices.map(choice => (
            <li className="prepChoice" key={choice.id}>
              <span className="prepChoiceLetter">{choice.label}</span>
              <MarkdownContent className="prepChoiceText" markdown={choice.markdown} />
            </li>
          ))}
        </ol>
      )}
      <section className="originalConcept">
        <h4>Concept review · {area}</h4>
        <p>{concept}</p>
      </section>
      <section className="originalTransfer">
        <h4>Transfer question</h4>
        <p>{prompt}</p>
        <div className="originalPair">
          {options.map((option, index) => (
            <button type="button" className="secondaryAction" key={option} disabled={passed || check === index}
              aria-pressed={check === index}
              data-outcome={history?.transfer.includes(index) ? index === correct ? 'right' : 'wrong' : undefined}
              onClick={() => onRecord(index)}>{option}</button>
          ))}
        </div>
        {check !== undefined && <p role="status" data-outcome={passed ? 'right' : 'wrong'}>
          <strong>{!passed ? 'Incorrect.' : history!.transfer.length > 1 ? 'Correct on the second try.' : 'Correct.'}</strong> {explanation}{!passed && ' Try again.'}
        </p>}
      </section>
      {!solution && check === undefined && <p className="prepMuted">Solve the transfer question to retry the exam question and see the full explanation.</p>}
      {showRetry && (
        <form className="originalRetry" onSubmit={event => {
          event.preventDefault()
          if (selection) {
            onRecord(selection.join(''))
            setRetrying(false)
            setSelection(undefined)
          }
        }}>
          <fieldset className="prepChoices">
            <legend ref={retryHeading} tabIndex={-1}>Retry the original question</legend>
            {!single && <p>{statements ? 'Select each true statement or record all false.' : 'Select all that apply.'}</p>}
            {question.choices.map(choice => (
              <label key={choice.id} className="prepChoice" data-selected={selection?.includes(choice.id) ?? false}>
                <input name="retry" type={single ? 'radio' : 'checkbox'} checked={selection?.includes(choice.id) ?? false}
                  onChange={event => {
                    const next = single ? [choice.id] : event.target.checked
                      ? [...(selection ?? []), choice.id].sort()
                      : selection!.filter(id => id !== choice.id)
                    setSelection(next.length ? next : undefined)
                  }} />
                <span className="prepChoiceLetter">{choice.label}</span>
                <MarkdownContent className="prepChoiceText" markdown={choice.markdown} />
              </label>
            ))}
            {statements && <button type="button" className="secondaryAction compact" aria-pressed={selection?.length === 0}
              onClick={() => setSelection([])}>Record all false</button>}
            {selection?.length === 0 && <p role="status">All statements recorded as false</p>}
          </fieldset>
          <button className="primaryAction" type="submit" disabled={!selection}>Check my answer</button>
        </form>
      )}
      {solution && (
        <section aria-label="Answer explanation" className="originalSolution">
          {retry !== undefined && <p ref={result} tabIndex={-1} role="status" data-outcome={retryCorrect ? 'right' : 'wrong'}>
            {reasons
              ? retryCorrect ? 'Correct on retry.' : 'Incorrect on retry.'
              : retryCorrect ? 'Your retry matches the key.' : 'Your retry differs from the key.'}
            {retryCorrect ? ' This question is complete.' : ' This question stays on your review list.'}
          </p>}
          {reasons ? <>
            <h4>Worked solution · {picked(key)}</h4>
            <p className="prepMuted">Exam answer {picked(examAnswer)}{retry && ' · Latest retry ' + picked(retry)}</p>
            <MarkdownContent markdown={question.explanation} />
            <h4>Compare the choices</h4>
            <ol className="prepChoicesReadOnly">
              {question.choices.map((choice, index) => {
                const selected = choice.id === examAnswer
                const recent = choice.id === retry
                const right = choice.id === key
                return (
                  <li className="prepChoice" key={choice.id} data-correct={right} data-incorrect={!right && (selected || recent)}>
                    <span className="prepChoiceLetter">{choice.label}</span>
                    <div className="prepChoiceText">
                      <strong>{choice.markdown}</strong>
                      <small>{[right && 'Correct', selected && 'Exam choice', recent && 'Retry choice'].filter(Boolean).join(' · ')}</small>
                      {reasons[index] && <p>{reasons[index]}</p>}
                    </div>
                  </li>
                )
              })}
            </ol>
          </> : <>
            <h4>{question.unscored ? 'Compare your reasoning' : 'Worked solution'}</h4>
            {retry !== undefined && <p>Latest retry · {retry ? [...retry].join(', ').toUpperCase() : 'All false'}</p>}
            {children}
          </>}
          {question.unscored && (history?.selfReviewed
            ? <p role="status">Reviewed · Unscored</p>
            : passed
              ? <button className="primaryAction compact" type="button" onClick={() => onRecord('reviewed')}>Mark reviewed</button>
              : <p>Compare your answer with the guide and solve the transfer question to mark this item reviewed.</p>)}
          {passed && !question.unscored && <button className="secondaryAction compact" type="button" onClick={() => setRetrying(true)}>Retry without the solution</button>}
        </section>
      )}
    </div>
  )
}
