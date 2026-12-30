import { useState } from 'react'

import { TRAP_LABELS, TRAP_TAGS, type GuidedLab, type ReviewCard } from '@/lib/review/content-schema'
import { mockHref, mockSchedule, mockTitle, practiceLabel } from '@/lib/study/mock-schedule'
import { reviewDateLabel } from '@/lib/review/december-inputs'
import {
  decemberCalendarDays,
  needsMasteryReason,
  REVIEW_START_DATE,
  type SavedDeckSizes,
  type ReviewState,
  type ReviewStateStatus,
} from '@/lib/review/scheduler'
import { computeTrapMetrics, type ReviewMetricEvent } from '@/lib/review/trap-metrics'

const EVIDENCE_LABELS = {
  unassessed: 'Not yet tested',
  suspected: '1 chapter',
  observed: 'Multiple chapters',
  no_selections: 'None picked',
} as const

const patternAdvice: Record<keyof typeof TRAP_LABELS, string> = {
  partial_truth: 'Check both halves of a claim. One true clause can hide a false one.',
  purpose_for_mechanism: 'Trace the steps that produce the outcome. What changes first?',
  wrong_category: 'Name the larger group, then find one member outside the smaller group.',
  wrong_attribution: 'Match the action to the exact cell, molecule or organ that performs it.',
  skipped_step: 'Insert the missing link between the cause and the outcome.',
  reversed_direction: 'Label the source and destination before following the arrow.',
  sign_flip: 'Track each increase or decrease through the feedback loop.',
  wrong_condition: 'Identify the condition in the question that would change the result.',
  scope_overreach: 'Look for words like “always” or “every” and try a counterexample.',
  polarity_slip: 'Read the final line again. Does it ask for a true statement or an exception?',
}

const STATUS_ORDER = ['repair', 'reopened', 'learning', 'mastered', 'flagged'] as const satisfies readonly ReviewStateStatus[]

const januaryWeeks = [
  [1, 3, 'Finish the Open papers', 'Take one Open each day. Mark questions you guessed so you can review them after the exam.'],
  [4, 10, 'Prepare for the January 9 class', 'Use the January study map to find recurring mistakes. Bring questions from the 2023 and 2021 Opens to class.'],
  [11, 17, 'Prepare for the January 16 class', 'Review flagged questions from the 2022 and 2020 Opens. Write down the first step you cannot explain.'],
  [18, 24, 'Mix topics', 'Read the units and axes before choosing an answer. Explain why each tempting alternative fails.'],
  [25, 31, 'Consolidate the Open papers', 'Use the time between mocks to revisit one calculation and one mechanism without notes.'],
] as const

export function DecemberPlan({ selectedDate, states, events, cardsById, onSelectDate, savedSizes = {}, labs = [], labCompletionDates = {} }: {
  savedSizes?: SavedDeckSizes
  labs?: GuidedLab[]
  labCompletionDates?: Record<string, string>
  selectedDate: string
  states: Record<string, ReviewState>
  events: ReviewMetricEvent[]
  cardsById: Record<string, ReviewCard>
  onSelectDate: (date: string) => void
}) {
  const days = decemberCalendarDays(savedSizes)
  const [week, setWeek] = useState<number | 'january'>(() => days.find((day) => day.localDate === selectedDate)?.week ?? (selectedDate.startsWith('2027-01') ? 'january' : 1))
  const weekDays = days.filter((day) => day.week === week)
  const first = weekDays[0]
  const last = weekDays.at(-1)
  const total = days.reduce((sum, day) => sum + (savedSizes[day.localDate] ?? day.targetEncounters), 0)
  const guided = Object.values(states).filter(state => state.status !== 'flagged' &&
    cardsById[state.questionId]?.status !== 'flagged' && cardsById[state.questionId]?.keyAudit?.disposition !== 'flagged')
  const learning = guided.filter(state => state.status === 'learning')
  const needsReason = learning.filter(needsMasteryReason)
  const repeated = learning.filter(state => new Set(state.independentSuccessDates.filter(day => !state.lastMissDate || day > state.lastMissDate)).size >= 2)
  const statusCounts = new Map<ReviewStateStatus, number>()
  for (const state of guided) statusCounts.set(state.status, (statusCounts.get(state.status) ?? 0) + 1)
  const metrics = computeTrapMetrics(events, cardsById)
  const { firstAttempts, repeatAttempts, sureAttempts, selectAll, afterPractice, laterRecall } = metrics
  const seenTraps = TRAP_TAGS.filter((tag) => metrics.traps[tag].exposed > 0)
    .sort((a, b) => metrics.traps[b].selected - metrics.traps[a].selected)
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
            {januaryWeeks.map(([start, end, title, task]) => (
              <li key={start}>
                <span>Jan {start}–{end}</span>
                <div>
                  <h4>{title}</h4><p>{task}</p>
                  <div className="reviewActions">
                    {mockSchedule.filter(({ date }) => {
                      const day = Number(date.slice(-2))
                      return date.startsWith('2027-01') && start <= day && day <= end
                    })
                      .map(({ id, date, classDate }) => <a key={id} href={mockHref(id)}>{reviewDateLabel(date)} · {mockTitle(id)}{classDate ? ' · Class ' + reviewDateLabel(classDate) : ' · ' + practiceLabel(id)}</a>)}
                  </div>
                </div>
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
                    <span>{savedSizes[day.localDate] ?? day.targetEncounters} items · ~{day.estimatedMinutes} min</span>
                    {day.labNumbers?.map(number => {
                      const lab = labs.find(entry => entry.number === number)
                      return lab && <span key={lab.id} className="planLab" title={lab.title}>
                        {lab.supplemental && 'Topic · '}Lab {number}{labCompletionDates[lab.id] && ' ✓'}
                      </span>
                    })}
                  </button>
                ))}
              </div>
            </div>
            <details className="decemberPlanDetails">
              <summary>Workload for the full plan</summary>
              <p>{total} items through December 23, including repeat questions and delayed lab checks. Counts use saved decks where available. Labs are separate. December 24–25 are travel days.</p>
            </details>
          </>
        )}
        {week === 'january' && <a href={mockHref('open-study')}>January study map</a>}
        <a href={mockHref(null)}>View all mock dates and SpringLight classes</a>
      </section>
      <div className="decemberPlanOverview">
        <section className="prepSurface decemberPlanSection">
          <h3>Mastery</h3>
          {statusCounts.size ? <>
            <p className="decemberPlanTotals">{firstAttempts.total} distinct guided questions · {firstAttempts.correct + repeatAttempts.correct} correct in {firstAttempts.total + repeatAttempts.total} independent attempts</p>
            <dl className="decemberStatusCounts" aria-label="Correct answers by attempt type">
              <div><dt>First try</dt><dd>{firstAttempts.correct}/{firstAttempts.total}</dd></div>
              {repeatAttempts.total > 0 && <div><dt>Repeat tries</dt><dd>{repeatAttempts.correct}/{repeatAttempts.total}</dd></div>}
              {sureAttempts.total > 0 && <div><dt>Marked sure</dt><dd>{sureAttempts.correct}/{sureAttempts.total}</dd></div>}
              {selectAll.total > 0 && <div><dt>Select all</dt><dd>{selectAll.correct}/{selectAll.total}</dd></div>}
            </dl>
            <p className="decemberPlanTotals">Each fraction shows correct answers out of attempts across all days. First try means the first independent answer in Today. The confidence and format counts include repeats.</p>
            {selectAll.omissions > 0 && <p className="decemberPlanTotals">You left out a correct choice in {selectAll.omissions} of {selectAll.total - selectAll.correct} select-all misses. Give each unchecked option one final test before submitting.</p>}
            <h4>After transfer practice</h4>
            {afterPractice.missed + afterPractice.initiallyCorrect ? (
              <div className="decemberPracticeResults">
                {afterPractice.missed > 0 && <p><strong>{afterPractice.corrected} of {afterPractice.missed}</strong> missed questions corrected on the second try.</p>}
                {afterPractice.initiallyCorrect > 0 && <p>{afterPractice.stayedCorrect} of {afterPractice.initiallyCorrect} initially correct answers stayed correct.</p>}
                {afterPractice.corrected > 0 && <p>{laterRecall.total
                  ? <><strong>{laterRecall.correct} of {laterRecall.total}</strong> corrections held up on the first independent try on a later day.</>
                  : 'No corrected questions have been tested independently on a later day yet.'}</p>}
                {afterPractice.stillMissed.length > 0 && <p>Revisit {afterPractice.stillMissed.join(', ')}.</p>}
                <p className="decemberPlanTotals">Only pairs answered in the same daily deck count here. The second try measures immediate understanding. A later independent answer tests recall.</p>
              </div>
            ) : <p className="decemberPlanTotals">Finish a transfer round in Today and answer the original question again to compare both attempts here.</p>}
            <h4>Latest status by question</h4>
            <dl className="decemberStatusCounts">
              {STATUS_ORDER.filter((status) => statusCounts.has(status) || status === 'mastered').map((status) => (
                <div key={status}><dt>{stateLabels[status]}</dt><dd>{statusCounts.get(status) ?? 0}</dd></div>
              ))}
            </dl>
            {learning.length > 0 && <>
              <h4>Progress toward mastery</h4>
              <p className="decemberPlanTotals">Of the {learning.length} still learning, {repeated.length} have correct answers on two or more days. {learning.length - repeated.length} need another day of practice.</p>
              {needsReason.length > 0 && <p className="reviewReady"><strong>{needsReason.length} ready for a mastery check</strong><br />
                {needsReason.map(state => state.questionId).join(', ')}<br />
                You met the spacing rule. In Today, answer confidently and choose the reason that proves it. These questions get priority when a new deck is built.
              </p>}
            </>}
            <p className="decemberPlanTotals">Needs repair means the latest attempt needs another try. A transfer question tests a related idea and is counted separately.</p>
          </> : <p className="decemberPlanTotals">Your mastery record begins after the first daily review.</p>}
          <h4>How to master a question</h4>
          <p className="decemberPlanTotals">Answer independently on two different days after a miss. Get a confident answer at least seven days after the miss, or seven days after the first success if you never missed it. Choose a reason that proves the answer.</p>
          <p className="decemberPlanTotals">Only guided questions in Today count. Chapter practice, browser practice, lab checks and disputed keys are separate.</p>
          <dl className="decemberStatusCounts">
            <div><dt>Justified answers</dt><dd>{metrics.justification.proves}/{metrics.justification.total}</dd></div>
            <div><dt>Delayed checks correct</dt><dd>{metrics.transferAccuracy.correct}/{metrics.transferAccuracy.total}</dd></div>
          </dl>
          <p className="decemberPlanTotals">These fractions count correct reasons out of reason checks answered, and correct delayed lab questions out of those attempted.</p>
        </section>
        <section className="prepSurface decemberPlanSection">
          <h3>Reasoning patterns</h3>
          {seenTraps.length ? <>
          <p className="decemberPlanTotals">Offered counts independent attempts with this type of wrong option. Picked counts attempts where you chose it. One question can appear in several rows. The labels describe answer choices. Only you can explain why you picked one.</p>
          <div className="decemberTrapTableScroll">
          <table className="decemberTrapTable">
            <thead>
              <tr><th scope="col">Pattern</th><th scope="col">Offered</th><th scope="col">Picked</th><th scope="col">Where picked</th></tr>
            </thead>
            <tbody>
              {seenTraps.map((tag) => {
                const trap = metrics.traps[tag]
                return (
                  <tr key={tag}>
                    <td>{trap.questionIds.length ? <details>
                      <summary>{TRAP_LABELS[tag]}</summary>
                      <small>{patternAdvice[tag]}</small>
                      <small>{trap.questionIds.join(', ')}</small>
                    </details> : TRAP_LABELS[tag]}</td>
                    <td>{trap.exposed}</td>
                    <td>{trap.selectionRate === null ? '—' : `${trap.selected} (${Math.round(trap.selectionRate * 100)}%)`}</td>
                    <td>{trap.distinctChapters > 1 ? trap.distinctChapters + ' chapters' : EVIDENCE_LABELS[trap.evidenceState]}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          </div>
          <p className="decemberPlanTotals">Select a pattern for a strategy and the question IDs. Search for an ID in Question browser to revisit its options.</p>
          </> : <p className="decemberPlanTotals">Patterns appear after you answer questions in Today.</p>}
        </section>
      </div>
    </div>
  )
}
