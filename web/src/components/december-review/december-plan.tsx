import { useState } from 'react'

import { TRAP_LABELS, TRAP_TAGS, type ReviewCard } from '@/lib/review/content-schema'
import { reviewDateLabel } from '@/lib/review/december-inputs'
import {
  decemberCalendarDays,
  REVIEW_START_DATE,
  type ReviewState,
  type ReviewStateStatus,
} from '@/lib/review/scheduler'
import { computeTrapMetrics, type ReviewMetricEvent } from '@/lib/review/trap-metrics'

const EVIDENCE_LABELS = {
  unassessed: 'Not yet tested',
  suspected: 'Suspected',
  observed: 'Observed across chapters',
  immediate_improvement: 'Improving',
  delayed_verified: 'Fixed (delayed check)',
  reopened: 'Reopened',
} as const

const STATUS_ORDER = ['repair', 'reopened', 'learning', 'mastered', 'flagged'] as const satisfies readonly ReviewStateStatus[]

const januaryWeeks = [
  ['Jan 1–3', 'Read the two mock exams', 'Use two 25-minute sessions to review the December 26 attempts on the 2020 and 2016 Opens. Mark misses, correct answers you marked as guesses, and blanks separately. Compare with the December class notes and choose two concepts that recur.'],
  ['Jan 4–10', 'Repair the two recurring concepts', 'On Monday, Wednesday and Saturday, spend 25 minutes on four missed items and two fresh transfer questions. For a vocabulary mix-up, draw the family tree. For a mechanism, predict what changes when one step stops. Record the specific choice that changed your mind.'],
  ['Jan 11–17', 'Test what lasted', 'On Monday and Thursday, retry four items from the previous week without hints. Wait at least seven days after each miss. On Saturday, try six previously unsubmitted questions, then use a matching lab for the two hardest. Record a new baseline for each blank.'],
  ['Jan 18–24', 'Mix topics under time pressure', 'On Tuesday and Saturday, answer 20 mixed questions in 20 minutes. Mark uncertain choices before checking. After each sitting, explain one tempting distractor from each of your two weakest topics and solve a new example.'],
  ['Jan 25–31', 'Rehearse a full Open', 'Choose an unused 50-question Open and reserve 50 uninterrupted minutes. The next day, review every miss, guess and blank. Retry the oldest unresolved concepts on Sunday and keep the ones you can explain unaided on a fresh question.'],
] as const

export function DecemberPlan({ selectedDate, states, events, cardsById, onSelectDate }: {
  selectedDate: string
  states: Record<string, ReviewState>
  events: ReviewMetricEvent[]
  cardsById: Record<string, ReviewCard>
  onSelectDate: (date: string) => void
}) {
  const days = decemberCalendarDays()
  const [week, setWeek] = useState<number | 'january'>(() => days.find((day) => day.localDate === selectedDate)?.week ?? 1)
  const weekDays = days.filter((day) => day.week === week)
  const first = weekDays[0]
  const last = weekDays.at(-1)
  const weekday = days.find((day) => day.dayType === 'weekday')!
  const weekendTargets = [...new Set(days.filter((day) => day.dayType === 'weekend').map((day) => day.targetEncounters))]
    .sort((left, right) => left - right)
  const totals = days.reduce((sum, day) => ({
    encounters: sum.encounters + day.targetEncounters,
    minutes: sum.minutes + day.estimatedMinutes,
  }), { encounters: 0, minutes: 0 })
  const statusCounts = new Map<ReviewStateStatus, number>()
  for (const state of Object.values(states)) statusCounts.set(state.status, (statusCounts.get(state.status) ?? 0) + 1)
  const metrics = computeTrapMetrics(events, cardsById)
  const seenTraps = TRAP_TAGS.filter((tag) => metrics.traps[tag].exposed > 0)
  const stateLabels = { repair: 'Needs repair', reopened: 'Needs another check', learning: 'Learning', mastered: 'Mastered', flagged: 'Key under review' }

  return (
    <div className="decemberPlan">
      <section className="prepSurface decemberPlanSection">
        <header className="decemberPlanHeader">
          <h3>Review calendar</h3>
          <p className="decemberPlanTotals">{week === 'january' ? 'January 2027' : `${reviewDateLabel(REVIEW_START_DATE)}–${reviewDateLabel(days.at(-1)!.localDate)}, 2026`}</p>
        </header>
        <div className="decemberPlanWeeks" role="group" aria-label="Plan week">
          {([1, 2, 3, 4] as const).map((number) => (
            <button key={number} type="button" aria-pressed={week === number} onClick={() => setWeek(number)}>Week {number}</button>
          ))}
          <button type="button" aria-pressed={week === 'january'} onClick={() => setWeek('january')}>January follow-up</button>
        </div>
        {week === 'january' ? (
          <ol className="januaryReviewWeeks" aria-label="January study plan">
            {januaryWeeks.map(([date, title, task]) => (
              <li key={date}>
                <span>{date}</span>
                <div><h4>{title}</h4><p>{task}</p></div>
              </li>
            ))}
          </ol>
        ) : first && last && (
          <>
            <div className="decemberPlanWeek">
              <header>
                <p>{reviewDateLabel(first.localDate)}–{reviewDateLabel(last.localDate)}</p>
                <h4>{first.focusTitle}</h4>
              </header>
              <div className="decemberPlanDays">
                {weekDays.map((day) => (
                  <button
                    key={day.localDate}
                    type="button"
                    className="decemberPlanDay"
                    data-day-type={day.dayType}
                    aria-pressed={day.localDate === selectedDate}
                    onClick={() => onSelectDate(day.localDate)}
                  >
                    <strong>{day.dayOfWeek} {reviewDateLabel(day.localDate)}</strong>
                    <span>{day.targetEncounters} questions · {day.estimatedMinutes} min</span>
                  </button>
                ))}
              </div>
            </div>
            <details className="decemberPlanDetails">
              <summary>Workload for the full plan</summary>
              <p>{totals.encounters} question encounters over about {Math.round(totals.minutes / 60)} hours. The plan targets {weekday.targetEncounters} questions on weekdays and {weekendTargets.join('–')} per weekend day, split into two sittings. Assigned labs appear in Today for the selected date.</p>
            </details>
          </>
        )}
      </section>
      <div className="decemberPlanOverview">
        <section className="prepSurface decemberPlanSection">
          <h3>Mastery</h3>
          {statusCounts.size ? (
            <dl className="decemberStatusCounts">
              {STATUS_ORDER.filter((status) => statusCounts.has(status) || status === 'mastered').map((status) => (
                <div key={status}><dt>{stateLabels[status]}</dt><dd>{statusCounts.get(status) ?? 0}</dd></div>
              ))}
            </dl>
          ) : <p className="decemberPlanTotals">Your mastery record begins after the first daily review.</p>}
          <details className="decemberPlanDetails">
            <summary>How mastery works</summary>
            <p>Answer correctly on two different days without help and give a reason that proves the answer. At least one correct answer must come seven days or more after the last miss.</p>
          </details>
        </section>
        <section className="prepSurface decemberPlanSection">
          <h3>Reasoning patterns</h3>
          {seenTraps.length ? <div className="decemberTrapTableScroll">
          <table className="decemberTrapTable">
            <thead>
              <tr><th scope="col">Pattern</th><th scope="col">Seen</th><th scope="col">Misses</th><th scope="col">Evidence</th></tr>
            </thead>
            <tbody>
              {seenTraps.map((tag) => {
                const trap = metrics.traps[tag]
                return (
                  <tr key={tag}>
                    <td>{TRAP_LABELS[tag]}</td>
                    <td>{trap.exposed}</td>
                    <td>{trap.selectionRate === null ? '—' : `${trap.selected} (${Math.round(trap.selectionRate * 100)}%)`}</td>
                    <td>{EVIDENCE_LABELS[trap.evidenceState]}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          </div> : <p className="decemberPlanTotals">Patterns appear after you answer questions in Today.</p>}
          {(metrics.justification.total > 0 || metrics.transferAccuracy.total > 0) && (
            <dl className="decemberStatusCounts">
              {metrics.justification.total > 0 && <div><dt>Justified answers</dt><dd>{metrics.justification.proves}/{metrics.justification.total}</dd></div>}
              {metrics.transferAccuracy.total > 0 && <div><dt>Delayed checks correct</dt><dd>{metrics.transferAccuracy.correct}/{metrics.transferAccuracy.total}</dd></div>}
            </dl>
          )}
        </section>
      </div>
    </div>
  )
}
