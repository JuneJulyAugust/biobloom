import { TRAP_LABELS, TRAP_TAGS, type ReviewCard } from '@/lib/review/content-schema'
import { decemberCalendarDays, type ReviewState, type ReviewStateStatus } from '@/lib/review/scheduler'
import { computeTrapMetrics, type ReviewMetricEvent } from '@/lib/review/trap-metrics'

const WEEK_LABELS = ['Week 1 · Dec 1–6', 'Week 2 · Dec 7–13', 'Week 3 · Dec 14–20', 'Week 4 · Dec 21–31']

const EVIDENCE_LABELS = {
  unassessed: 'Not yet tested',
  suspected: 'Suspected',
  observed: 'Observed across chapters',
  immediate_improvement: 'Improving',
  delayed_verified: 'Fixed (delayed check)',
  reopened: 'Reopened',
} as const

const STATUS_ORDER: ReviewStateStatus[] = ['repair', 'reopened', 'learning', 'mastered', 'flagged']

export function DecemberPlan({ selectedDate, states, events, cardsById, onSelectDate }: {
  selectedDate: string
  states: Record<string, ReviewState>
  events: ReviewMetricEvent[]
  cardsById: Record<string, ReviewCard>
  onSelectDate: (date: string) => void
}) {
  const days = decemberCalendarDays()
  const totals = days.reduce((sum, day) => ({
    encounters: sum.encounters + day.targetEncounters,
    labs: sum.labs + day.targetLabs,
    minutes: sum.minutes + day.estimatedMinutes,
  }), { encounters: 0, labs: 0, minutes: 0 })
  const statusCounts = new Map<ReviewStateStatus, number>()
  for (const state of Object.values(states)) statusCounts.set(state.status, (statusCounts.get(state.status) ?? 0) + 1)
  const metrics = computeTrapMetrics(events, cardsById)

  return (
    <div className="decemberPlan">
      <section className="prepSurface decemberPlanSection">
        <h3>December 2026</h3>
        <p className="decemberPlanTotals">
          {totals.encounters} question encounters · {totals.labs} lab sessions · about {Math.round(totals.minutes / 60)} hours.
          Weekdays: 15 questions, 1 lab, about 60 minutes. Weekends: 30 questions, 2 labs, about 100 minutes in two sittings.
        </p>
        {WEEK_LABELS.map((label, weekIndex) => {
          const weekDays = days.filter((day) => day.week === weekIndex + 1)
          return (
            <div className="decemberPlanWeek" key={label}>
              <h4>{label} <span>{weekDays[0]!.focusTitle}</span></h4>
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
                    <strong>{day.dayOfWeek} {day.dayNumber}</strong>
                    <span>{day.targetEncounters} questions</span>
                    <span>{day.targetLabs} {day.targetLabs === 1 ? 'lab' : 'labs'} · {day.estimatedMinutes} min</span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </section>
      <section className="prepSurface decemberPlanSection">
        <h3>Mastery</h3>
        <p className="decemberPlanTotals">
          Mastered means two independent correct answers on different days, one at least 7 days after the last miss, plus a
          justification that proves the answer.
        </p>
        <dl className="decemberStatusCounts">
          {STATUS_ORDER.map((status) => (
            <div key={status}><dt>{status}</dt><dd>{statusCounts.get(status) ?? 0}</dd></div>
          ))}
        </dl>
      </section>
      <section className="prepSurface decemberPlanSection">
        <h3>Trap patterns</h3>
        <table className="decemberTrapTable">
          <thead>
            <tr><th>Pattern</th><th>Seen</th><th>Fell for</th><th>Evidence</th></tr>
          </thead>
          <tbody>
            {TRAP_TAGS.map((tag) => {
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
        <p className="decemberPlanTotals">
          Justifications that prove the answer: {metrics.justification.proves} of {metrics.justification.total}.
          Delayed transfer probes correct: {metrics.transferAccuracy.correct} of {metrics.transferAccuracy.total}.
        </p>
      </section>
    </div>
  )
}
