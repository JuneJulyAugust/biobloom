import { useEffect, useState } from 'react'

import { guidedMock, paperForAttempt } from '@/lib/study/mock-plan'
import { reviewDateLabel } from '@/lib/review/december-inputs'
import { useMockAttempts } from './use-mock-attempts'
import { mockHref, mockSchedule, mockTitle } from '@/lib/study/mock-schedule'
import { decemberRetestMinutes, isMockFinished, mockDeadline, mockResult, openMockMinutes, pausedAt, type MockAttempt, type MockQuestion } from '@/lib/study/open-mock'
import { needsReview } from '@/lib/study/original-review'

const guidedPapers = mockSchedule.filter(paper => paper.id !== 'dec-retest').map(guidedMock).filter(paper => paper !== undefined)

export function MockReviewShelf({ studentId }: { studentId: string }) {
  const { attempts, notice, loading, offline } = useMockAttempts(studentId)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const deadlines = mockSchedule.flatMap(({ id }) => {
      const minutes = id === 'dec-retest' ? decemberRetestMinutes : guidedPapers.find(paper => paper.id === id)?.minutes ?? openMockMinutes
      const attempt = attempts[id]
      return attempt && pausedAt(attempt) === undefined && !isMockFinished(attempt, now, minutes) ? [mockDeadline(attempt, minutes)] : []
    })
    if (!deadlines.length) return
    const timer = window.setTimeout(() => setNow(Date.now()), Math.min(...deadlines) - Date.now())
    return () => window.clearTimeout(timer)
  }, [attempts, now])

  if (loading || offline) return notice
  const opens = mockSchedule.filter(({ id }) => {
    const attempt = attempts[id]
    return attempt && (id === 'dec-retest' ? isMockFinished(attempt, now, decemberRetestMinutes) : /^\d{4}$/.test(id) && isMockFinished(attempt, now))
  })
  return (
    <section className="prepSurface originalShelf">
      {notice}
      {opens.length > 0 && <>
        <h3>Open exams</h3>
        <a className="secondaryAction compact" href={mockHref('open-study')}>January study map</a>
        <p>Spend 30 minutes per paper. Start with missed questions and save anything unclear for class.</p>
        {opens.map(({ id }) => (
          <article key={id}>
            <h4>{mockTitle(id)}</h4>
            <a className="secondaryAction compact" href={mockHref(id)} aria-label={'Review ' + mockTitle(id)}>Review paper</a>
          </article>
        ))}
      </>}
      <h3>Semifinals and BioBloom originals</h3>
      <p>Start with missed, partial and flagged answers. Compare written responses with the guide. Choose Got it or Ask in class to save your place. Practice is optional and leaves the timed score unchanged.</p>
      {guidedPapers.map(paper => {
        const attempt = attempts[paper.id]
        const { id, title, date, minutes, questions } = paperForAttempt(paper, attempt, now)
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

export function MockLessonReview({ question, attempt, onRecord }: {
  question: MockQuestion
  attempt: MockAttempt
  onRecord: (choice: 'reviewed' | number) => void
}) {
  const [prompt, options, correct, explanation] = question.lesson!.transfer
  const history = attempt.review?.[question.id]
  const check = history?.transfer.at(-1)
  const passed = check === correct
  return (
    <div className="originalLesson">
      <section className="originalTransfer">
        <h4>Optional follow-up · Unscored</h4>
        <p>{prompt}</p>
        <div className="originalPair">
          {options.map((option, index) => (
            <button type="button" className="secondaryAction" key={option} disabled={check !== undefined}
              aria-pressed={check === index}
              data-outcome={check === undefined ? undefined : index === correct ? 'right' : index === check ? 'wrong' : undefined}
              onClick={() => onRecord(index)}>{option}</button>
          ))}
        </div>
        {check !== undefined && <p role="status" data-outcome={passed ? 'right' : 'wrong'}>
          <strong>{passed ? 'Correct.' : 'Incorrect.'}</strong> {!passed && <>The answer is <b>{options[correct]}</b>{/[.?!]$/.test(options[correct]) ? ' ' : '. '}</>}{explanation}
        </p>}
      </section>
      {question.unscored && check !== undefined && (history?.selfReviewed
        ? <p role="status">Reviewed · Unscored</p>
        : <button className="secondaryAction compact" type="button" onClick={() => onRecord('reviewed')}>Mark reviewed</button>)}
    </div>
  )
}
