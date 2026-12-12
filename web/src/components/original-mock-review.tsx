import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'

import { MarkdownContent } from '@/components/markdown-content'
import { originalQuestions } from '@/content/mocks/originals'
import { reviewDateLabel } from '@/lib/review/december-inputs'
import { emptyMockAttemptsSnapshot, mockAttemptsSnapshot, parseMockAttempts, subscribeToMockAttempts } from '@/lib/study/mock-attempt-storage'
import { isOriginal, mockHref, mockSchedule, mockTitle } from '@/lib/study/mock-schedule'
import { isMockFinished, mockDeadline, mockResult, type MockAttempt, type MockQuestion } from '@/lib/study/open-mock'
import { needsReview } from '@/lib/study/original-review'

export function useMockAttempts(studentId: string) {
  const snapshot = useSyncExternalStore(
    subscribeToMockAttempts,
    () => mockAttemptsSnapshot(studentId),
    emptyMockAttemptsSnapshot,
  )
  return useMemo(() => parseMockAttempts(snapshot), [snapshot])
}

const originals = mockSchedule.flatMap(({ id, date, practiceNote }) =>
  isOriginal(id) ? [{ id, date, practiceNote }] : [])

export function OriginalReviewShelf({ studentId }: { studentId: string }) {
  const attempts = useMockAttempts(studentId)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const deadlines = originals.flatMap(({ id }) => {
      const attempt = attempts[id]
      return attempt && !isMockFinished(attempt, now) ? [mockDeadline(attempt)] : []
    })
    if (!deadlines.length) return
    const timer = window.setTimeout(() => setNow(Date.now()), Math.min(...deadlines) - Date.now())
    return () => window.clearTimeout(timer)
  }, [attempts, now])

  return (
    <section className="prepSurface originalShelf">
      <h3>BioBloom originals</h3>
      <p>Review missed, unanswered and flagged questions. A missed transfer also adds a question to your list. A correct retry clears it without changing your timed score. Progress saves in this browser.</p>
      {originals.map(({ id, date, practiceNote }) => {
        const attempt = attempts[id]
        const finished = attempt && isMockFinished(attempt, now)
        const questions = originalQuestions(id)
        const pending = finished ? questions.filter(question => needsReview(question, attempt)) : []
        const areas = new Set(pending.map(question => question.lesson!.area))
        const action = finished ? pending.length ? 'Resume review' : 'View solutions' : attempt ? 'Resume exam' : 'Open exam'
        return (
          <article key={id}>
            <div>
              <h4>{mockTitle(id)} · {reviewDateLabel(date)}</h4>
              {finished ? <>
                <p>Timed score {mockResult({ questions }, attempt).points} / {questions.length} · <strong>{pending.length} left to review</strong></p>
                {areas.size > 0 && <p>{[...areas].join(' · ')}</p>}
              </> : <p>{attempt ? 'In progress' : practiceNote ?? 'Sunday practice · 50 minutes'}</p>}
            </div>
            <a className="secondaryAction compact" href={mockHref(id)} aria-label={action + ' for ' + mockTitle(id)}>{action}</a>
          </article>
        )
      })}
    </section>
  )
}

export function OriginalLessonReview({ question, attempt, onRecord }: {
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
  const [selection, setSelection] = useState('')
  const passed = check === correct
  const solution = !retrying && (retry !== undefined || !needsReview(question, attempt))
  const retryHeading = useRef<HTMLLegendElement>(null)
  const result = useRef<HTMLParagraphElement>(null)
  const previousSolution = useRef(solution)
  useEffect(() => {
    if (previousSolution.current === solution) return
    previousSolution.current = solution
    if (solution) result.current?.focus()
    else if (retrying) retryHeading.current?.focus()
  }, [solution, retrying])
  const picked = (id: string | undefined) => id?.toUpperCase() ?? 'Blank'
  return (
    <div className="originalLesson">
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
      {!solution && passed && (
        <form className="originalRetry" onSubmit={event => {
          event.preventDefault()
          if (selection) {
            onRecord(selection)
            setRetrying(false)
            setSelection('')
          }
        }}>
          <fieldset className="prepChoices">
            <legend ref={retryHeading} tabIndex={-1}>Retry the original question</legend>
            {question.choices.map(choice => (
              <label key={choice.id} className="prepChoice" data-selected={selection === choice.id}>
                <input name="retry" type="radio" checked={selection === choice.id} onChange={() => setSelection(choice.id)} />
                <span className="prepChoiceLetter">{choice.label}</span>
                <MarkdownContent className="prepChoiceText" markdown={choice.markdown} />
              </label>
            ))}
          </fieldset>
          <button className="primaryAction" type="submit" disabled={!selection}>Check my answer</button>
        </form>
      )}
      {solution && (
        <section aria-label="Answer explanation" className="originalSolution">
          {retry && <p ref={result} tabIndex={-1} role="status" data-outcome={retry === key ? 'right' : 'wrong'}>
            {retry === key ? 'Correct on retry. This question is complete.' : 'Incorrect on retry. This question stays on your review list.'}
          </p>}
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
          {passed && <button className="secondaryAction compact" type="button" onClick={() => setRetrying(true)}>Retry without the solution</button>}
        </section>
      )}
    </div>
  )
}
