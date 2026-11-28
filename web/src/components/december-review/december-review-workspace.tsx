import { CalendarDays, ClipboardCopy, FlaskConical, Layers, ListChecks, Sun } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'

import { CardsBrowser } from '@/components/december-review/cards-browser'
import { choiceLabels } from '@/components/december-review/claim-parts'
import { DecemberPlan } from '@/components/december-review/december-plan'
import { GuidedLabPlayer } from '@/components/december-review/guided-lab-player'
import { ReviewQuestionCard, type ReviewCardHandlers } from '@/components/december-review/review-card'
import { TransferProbeCard } from '@/components/december-review/transfer-probe-card'
import {
  TRAP_LABELS,
  type DiagramSpec,
  type GuidedLab,
  type ReviewCard,
  type ReviewCorpus,
  type TransferProbe,
  type TrapTag,
} from '@/lib/review/content-schema'
import { defaultDecemberDate, scheduleCandidates, scheduledTransferProbes } from '@/lib/review/december-inputs'
import type { LabRunState } from '@/lib/review/lab-engine'
import type { HistoricalAttempt, RecordReviewEventInput, StudentReviewSnapshot } from '@/lib/review/postgres-review'
import { fetchReviewCorpus, fetchReviewSnapshot, postReviewEvent, postReviewSession } from '@/lib/review/review-client'
import {
  addCalendarDays,
  buildDailyDeck,
  decemberCalendarDays,
  nextReviewState,
  type DailyDeck,
  type ReviewState,
} from '@/lib/review/scheduler'
import { buildDailyTutorPacket } from '@/lib/review/tutor-packet'
import type { ChapterDetail, StudyQuestion } from '@/lib/study/types'

type Tab = 'today' | 'cards' | 'labs' | 'plan' | 'browser'

type ReviewSession = {
  deck: DailyDeck
  cursor: number
  labRuns: Record<string, LabRunState>
  completedAt: string | null
}

type DayResult = { correct: boolean; selectedChoiceIds: string[] }

type LoadedSnapshot = { date: string; value: StudentReviewSnapshot | null }

type EventDetails = Omit<RecordReviewEventInput, 'studentId' | 'clientEventId' | 'localDate' | 'sessionId'>

type CorpusLookups = {
  cardsById: Record<string, ReviewCard>
  diagramsById: Map<string, DiagramSpec>
  labsById: Map<string, GuidedLab>
  probesById: Map<string, TransferProbe>
  labTitles: Record<string, string>
}

const TABS: { id: Tab; label: string; icon: typeof Sun }[] = [
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'cards', label: 'Cards', icon: Layers },
  { id: 'labs', label: 'Labs', icon: FlaskConical },
  { id: 'plan', label: 'December plan', icon: CalendarDays },
  { id: 'browser', label: 'Question browser', icon: ListChecks },
]

const SEGMENT_LABELS = {
  warmup: 'Delayed probes',
  repair: 'Repair',
  retention: 'Retention',
  coverage: 'Coverage',
} as const

function localToday(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function sessionId(studentId: string, date: string) {
  return `review-${studentId}-${date}`
}

export function DecemberReviewWorkspace({ chapters, studentId, questionBrowser }: {
  chapters: ChapterDetail[]
  studentId: string
  questionBrowser: ReactNode
}) {
  const [corpus, setCorpus] = useState<ReviewCorpus | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [date, setDate] = useState(() => defaultDecemberDate(localToday()))
  const [tab, setTab] = useState<Tab>('today')
  const [loaded, setLoaded] = useState<LoadedSnapshot | null>(null)
  const [states, setStates] = useState<Record<string, ReviewState>>({})
  const [session, setSession] = useState<ReviewSession | null>(null)
  const [results, setResults] = useState<Record<string, DayResult>>({})
  const [openLabId, setOpenLabId] = useState<string | null>(null)
  const [saveError, setSaveError] = useState(false)

  useEffect(() => {
    fetchReviewCorpus().then(setCorpus, (error: Error) => setLoadError(error.message))
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchReviewSnapshot(studentId, date).then((value) => {
      if (cancelled) return
      setLoaded({ date, value })
      setStates(value?.states ?? {})
      setSession(value?.session
        ? { deck: value.session.deck, cursor: value.session.cursor, labRuns: value.session.labRuns, completedAt: value.session.completedAt }
        : null)
      setResults({})
      setOpenLabId(null)
    }, (error: Error) => !cancelled && setLoadError(error.message))
    return () => { cancelled = true }
  }, [studentId, date])

  const questionsById = useMemo(
    () => new Map(chapters.flatMap((chapter) => chapter.officialQuestions.map((question) => [question.id, question] as const))),
    [chapters],
  )
  const lookups = useMemo<CorpusLookups | null>(() => corpus && {
    cardsById: Object.fromEntries(corpus.cards.map((card) => [card.questionId, card])) as Record<string, ReviewCard>,
    diagramsById: new Map(corpus.diagrams.map((diagram) => [diagram.id, diagram])),
    labsById: new Map(corpus.labs.map((lab) => [lab.id, lab])),
    probesById: new Map(corpus.transferProbes.map((probe) => [probe.id, probe])),
    labTitles: Object.fromEntries(corpus.labs.map((lab) => [lab.id, lab.title])),
  }, [corpus])

  const snapshot = loaded?.date === date ? loaded.value : undefined
  const isLoading = !corpus || loaded?.date !== date
  const isOffline = snapshot === null
  const attemptHistory = useMemo(() => snapshot?.attemptHistory ?? {}, [snapshot])
  const labCompletionDates = useMemo(() => snapshot?.labCompletionDates ?? {}, [snapshot])

  const builtDeck = useMemo(() => {
    if (!corpus || snapshot === undefined) return null
    const answeredProbeIds = new Set(
      (snapshot?.events ?? []).filter((event) => event.eventType === 'transfer_probe').map((event) => event.questionId),
    )
    return buildDailyDeck({
      localDate: date,
      candidates: scheduleCandidates(corpus.cards, questionsById, attemptHistory),
      states,
      transferProbes: scheduledTransferProbes(corpus.labs, corpus.transferProbes, labCompletionDates, answeredProbeIds),
      availableLabs: corpus.labs.map((lab) => ({
        id: lab.id,
        week: lab.week,
        conceptIds: lab.conceptIds,
        completed: Boolean(labCompletionDates[lab.id]),
      })),
    })
  }, [corpus, snapshot, date, questionsById, attemptHistory, states, labCompletionDates])

  const deck = session?.deck ?? builtDeck
  const cursor = session?.cursor ?? 0
  const labRuns = session?.labRuns ?? {}

  /** The first interaction freezes today's deck so later state changes cannot reshuffle it mid-day. */
  function currentSession(): ReviewSession {
    return session ?? { deck: builtDeck!, cursor: 0, labRuns: {}, completedAt: null }
  }

  function persist(next: ReviewSession) {
    setSession(next)
    if (isOffline) return
    postReviewSession({
      id: sessionId(studentId, date),
      studentId,
      localDate: date,
      dayType: next.deck.dayPlan.dayType,
      deck: next.deck,
      cursor: next.cursor,
      labRuns: next.labRuns,
      completedAt: next.completedAt,
    }).catch(() => setSaveError(true))
  }

  function record(details: EventDetails) {
    if (isOffline) return
    postReviewEvent({ ...details, studentId, clientEventId: crypto.randomUUID(), sessionId: sessionId(studentId, date), localDate: date })
      .then((response) => {
        const state = response.state
        if (state) setStates((previous) => ({ ...previous, [state.questionId]: state }))
      })
      .catch(() => setSaveError(true))
  }

  function deckCardHandlers(card: ReviewCard): ReviewCardHandlers {
    const questionId = card.questionId
    return {
      onAttempt: (attempt) => {
        if (!session) persist(currentSession())
        setResults((previous) => ({ ...previous, [questionId]: { correct: attempt.correct, selectedChoiceIds: attempt.selectedChoiceIds } }))
        setStates((previous) => ({
          ...previous,
          [questionId]: nextReviewState(previous[questionId], {
            questionId,
            correct: attempt.correct,
            independent: true,
            hintUsed: false,
            revealed: false,
            confidence: attempt.confidence,
            justified: previous[questionId]?.justified ?? false,
            flaggedKey: card.status === 'flagged',
          }, date),
        }))
        record({
          eventType: 'card_attempt',
          questionId,
          selectedChoiceIds: attempt.selectedChoiceIds,
          correct: attempt.correct,
          independent: true,
          confidence: attempt.confidence,
          flaggedKey: card.status === 'flagged',
          contentVersion: card.version,
        })
      },
      onJustify: (kind) => {
        setStates((previous) => {
          const current = previous[questionId]
          return current ? { ...previous, [questionId]: { ...current, justified: current.justified || kind === 'proves' } } : previous
        })
        record({ eventType: 'justification_probe', questionId, correct: kind === 'proves', independent: true, justificationKind: kind })
      },
      onVerifyClaim: (claim, correct) => {
        record({ eventType: 'verify_claim', questionId, claimId: claim.id, relationshipKind: claim.kind, correct, independent: false })
      },
      onOpenLab: setOpenLabId,
    }
  }

  function advance() {
    const current = currentSession()
    const nextCursor = current.cursor + 1
    persist({ ...current, cursor: nextCursor, completedAt: nextCursor >= current.deck.items.length ? new Date().toISOString() : null })
  }

  function updateLabRun(run: LabRunState) {
    const current = currentSession()
    persist({ ...current, labRuns: { ...current.labRuns, [run.labId]: run } })
  }

  function selectDate(nextDate: string) {
    setDate(nextDate)
    setTab('today')
  }

  const openLab = openLabId ? lookups?.labsById.get(openLabId) : undefined
  const labPlayer = openLab && lookups ? (
    <GuidedLabPlayer
      key={openLab.id}
      lab={openLab}
      diagramsById={lookups.diagramsById}
      run={labRuns[openLab.id]}
      onRunChange={updateLabRun}
      onStep={(step, outcome) => record({
        eventType: 'lab_step',
        labId: openLab.id,
        stepId: step.id,
        relationshipKind: step.relationship,
        correct: outcome === 'correct',
        independent: true,
      })}
      onClose={() => setOpenLabId(null)}
    />
  ) : null

  return (
    <section className="prepWorkspace decemberWorkspace" aria-labelledby="december-workspace-title">
      <header className="prepHero prepHeroArtwork reviewHero">
        <div>
          <h2 id="december-workspace-title">December review</h2>
          <p>Verify each relationship before choosing. One false link sinks an option.</p>
        </div>
      </header>
      <nav className="decemberTabs" aria-label="December review sections">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>
            <Icon aria-hidden="true" size={16} /> {label}
          </button>
        ))}
      </nav>
      {isOffline && <p className="prepNotice" role="status">Progress is not saved: the server has no PostgreSQL data source.</p>}
      {saveError && <p className="prepNotice" role="alert">Some progress could not be saved. Keep this tab open and check the server.</p>}
      {tab === 'browser' ? questionBrowser : loadError ? (
        <p className="prepNotice" role="alert">December review could not load: {loadError}</p>
      ) : isLoading || !deck || !lookups || !corpus ? (
        <p className="prepSurface prepEmpty" role="status">Loading December review…</p>
      ) : tab === 'cards' ? (
        <CardsBrowser
          cards={corpus.cards}
          questionsById={questionsById}
          diagramsById={lookups.diagramsById}
          attemptHistory={attemptHistory}
          labTitles={lookups.labTitles}
          onOpenLab={(labId) => { setOpenLabId(labId); setTab('labs') }}
        />
      ) : tab === 'labs' ? (
        labPlayer ?? (
          <LabsGrid
            labs={corpus.labs}
            labRuns={labRuns}
            labCompletionDates={labCompletionDates}
            recommended={deck.recommendedLabIds}
            onOpen={setOpenLabId}
          />
        )
      ) : tab === 'plan' ? (
        <DecemberPlan
          selectedDate={date}
          states={states}
          events={snapshot?.events ?? []}
          cardsById={lookups.cardsById}
          onSelectDate={selectDate}
        />
      ) : (
        <>
          <TodayHeader deck={deck} cursor={cursor} date={date} onSelectDate={setDate} />
          {labPlayer}
          {!openLab && (
            <DeckItem
              deck={deck}
              cursor={cursor}
              date={date}
              questionsById={questionsById}
              lookups={lookups}
              attemptHistory={attemptHistory}
              states={states}
              handlersFor={deckCardHandlers}
              onProbeAnswer={(probeId, labId, correct, choiceId) => {
                if (!session) persist(currentSession())
                record({ eventType: 'transfer_probe', questionId: probeId, labId, correct, independent: true, selectedChoiceIds: [choiceId] })
              }}
              onNext={advance}
            />
          )}
          {cursor >= deck.items.length && (
            <DayClose deck={deck} date={date} results={results} states={states} questionsById={questionsById} cardsById={lookups.cardsById} />
          )}
          <RecommendedLabs
            labIds={deck.recommendedLabIds}
            labTitles={lookups.labTitles}
            labRuns={labRuns}
            openLabId={openLabId}
            onOpen={setOpenLabId}
          />
          <TutorHandoff deck={deck} date={date} results={results} questionsById={questionsById} cardsById={lookups.cardsById} labTitles={lookups.labTitles} />
        </>
      )}
    </section>
  )
}

function TodayHeader({ deck, cursor, date, onSelectDate }: {
  deck: DailyDeck
  cursor: number
  date: string
  onSelectDate: (date: string) => void
}) {
  const plan = deck.dayPlan
  const segments = (['warmup', 'repair', 'retention', 'coverage'] as const)
    .map((segment) => ({ segment, count: deck.items.filter((item) => item.segment === segment).length }))
    .filter(({ count }) => count > 0)
  return (
    <section className="prepSurface decemberToday" aria-label="Today's plan">
      <div className="decemberDayStrip" role="group" aria-label="December day">
        {decemberCalendarDays().map((day) => (
          <button
            key={day.localDate}
            type="button"
            data-day-type={day.dayType}
            aria-pressed={day.localDate === date}
            onClick={() => onSelectDate(day.localDate)}
            title={`${day.dayOfWeek} Dec ${day.dayNumber}`}
          >
            <small>{day.dayOfWeek.slice(0, 2)}</small>{day.dayNumber}
          </button>
        ))}
      </div>
      <div className="decemberTodaySummary">
        <div>
          <h3>{plan.dayOfWeek} · December {plan.dayNumber} · week {plan.week}</h3>
          <p>{plan.focusTitle}</p>
        </div>
        <dl>
          <div><dt>Questions</dt><dd>{deck.items.length}</dd></div>
          <div><dt>Labs</dt><dd>{deck.recommendedLabIds.length}</dd></div>
          <div><dt>Time</dt><dd>~{plan.estimatedMinutes} min</dd></div>
        </dl>
      </div>
      <progress aria-label="Deck progress" max={Math.max(deck.items.length, 1)} value={Math.min(cursor, deck.items.length)} />
      <ul className="decemberSegments">
        {segments.map(({ segment, count }) => <li key={segment} data-segment={segment}>{SEGMENT_LABELS[segment]} · {count}</li>)}
        {cursor > 0 && <li>{Math.min(cursor, deck.items.length)} done</li>}
      </ul>
    </section>
  )
}

function DeckItem({ deck, cursor, date, questionsById, lookups, attemptHistory, states, handlersFor, onProbeAnswer, onNext }: {
  deck: DailyDeck
  cursor: number
  date: string
  questionsById: Map<string, StudyQuestion>
  lookups: CorpusLookups
  attemptHistory: Record<string, HistoricalAttempt[]>
  states: Record<string, ReviewState>
  handlersFor: (card: ReviewCard) => ReviewCardHandlers
  onProbeAnswer: (probeId: string, labId: string | undefined, correct: boolean, choiceId: string) => void
  onNext: () => void
}) {
  const item = deck.items[cursor]
  if (!item) return null
  const positionLabel = `${cursor + 1} of ${deck.items.length}`
  const key = `${date}:${cursor}:${item.id}`

  if (item.kind === 'transfer_probe') {
    const probe = lookups.probesById.get(item.id)
    if (!probe) return <MissingItem id={item.id} onNext={onNext} />
    return (
      <TransferProbeCard
        key={key}
        probe={probe}
        diagram={probe.diagramSpecId ? lookups.diagramsById.get(probe.diagramSpecId) : undefined}
        labTitle={probe.linkedLabId ? lookups.labTitles[probe.linkedLabId] : undefined}
        positionLabel={positionLabel}
        onAnswer={(correct, choiceId) => onProbeAnswer(probe.id, probe.linkedLabId, correct, choiceId)}
        onNext={onNext}
      />
    )
  }

  const card = lookups.cardsById[item.id]
  const question = questionsById.get(item.id)
  if (!card || !question) return <MissingItem id={item.id} onNext={onNext} />
  return (
    <ReviewQuestionCard
      key={key}
      question={question}
      card={card}
      diagram={lookups.diagramsById.get(card.diagramSpecId)}
      history={attemptHistory[item.id] ?? []}
      labTitles={lookups.labTitles}
      needsJustification={!states[item.id]?.justified}
      positionLabel={positionLabel}
      reason={item.reason}
      learnFirst={item.learnFirst}
      handlers={handlersFor(card)}
      onNext={onNext}
    />
  )
}

function MissingItem({ id, onNext }: { id: string; onNext: () => void }) {
  return (
    <div className="prepSurface prepEmpty">
      <p>{id} is in today&apos;s deck but its content is missing.</p>
      <button className="secondaryAction" onClick={onNext} type="button">Skip</button>
    </div>
  )
}

function pickedTraps(card: ReviewCard | undefined, selectedChoiceIds: string[]): TrapTag[] {
  if (!card) return []
  return [...new Set(card.options
    .filter((option) => selectedChoiceIds.includes(option.choiceId) && !option.isKeyChoice && option.trap)
    .map((option) => option.trap!))]
}

function DayClose({ deck, date, results, states, questionsById, cardsById }: {
  deck: DailyDeck
  date: string
  results: Record<string, DayResult>
  states: Record<string, ReviewState>
  questionsById: Map<string, StudyQuestion>
  cardsById: Record<string, ReviewCard>
}) {
  const answered = Object.entries(results)
  const misses = answered.filter(([, result]) => !result.correct)
  const trapCounts = new Map<TrapTag, number>()
  for (const [questionId, result] of misses) {
    for (const trap of pickedTraps(cardsById[questionId], result.selectedChoiceIds)) {
      trapCounts.set(trap, (trapCounts.get(trap) ?? 0) + 1)
    }
  }
  const tomorrow = addCalendarDays(date, 1)
  const dueTomorrow = Object.values(states).filter((state) => state.dueOn === tomorrow && state.status !== 'mastered').length
  return (
    <section className="prepSurface decemberClose" aria-label="Day summary">
      <h3>Deck complete</h3>
      <p>
        {answered.length ? `${answered.length - misses.length} of ${answered.length} correct this visit.` : `All ${deck.items.length} items done.`}
        {' '}{dueTomorrow} due tomorrow.
      </p>
      {misses.length > 0 && (
        <ul>
          {misses.map(([questionId, result]) => {
            const question = questionsById.get(questionId)
            return (
              <li key={questionId}>
                <strong>{questionId}</strong> picked {question ? choiceLabels(question, result.selectedChoiceIds) : result.selectedChoiceIds.join('+')}
                {pickedTraps(cardsById[questionId], result.selectedChoiceIds).map((trap) => ` · ${TRAP_LABELS[trap]}`).join('')}
              </li>
            )
          })}
        </ul>
      )}
      {trapCounts.size > 0 && (
        <p>Traps hit today: {[...trapCounts].map(([trap, count]) => `${TRAP_LABELS[trap]} ×${count}`).join(', ')}</p>
      )}
    </section>
  )
}

function RecommendedLabs({ labIds, labTitles, labRuns, openLabId, onOpen }: {
  labIds: string[]
  labTitles: Record<string, string>
  labRuns: Record<string, LabRunState>
  openLabId: string | null
  onOpen: (labId: string) => void
}) {
  if (!labIds.length) return null
  return (
    <section className="prepSurface decemberRecommendedLabs" aria-label="Today's labs">
      <h3>Today&apos;s {labIds.length === 1 ? 'lab' : 'labs'}</h3>
      <div className="decemberLabButtons">
        {labIds.map((labId) => {
          const run = labRuns[labId]
          return (
            <button key={labId} className="secondaryAction" disabled={openLabId === labId} onClick={() => onOpen(labId)} type="button">
              <FlaskConical aria-hidden="true" size={16} /> {labTitles[labId] ?? labId}
              <span className="prepBadge" data-tone={run?.completed ? 'green' : run ? 'amber' : 'neutral'}>
                {run?.completed ? 'done' : run ? 'in progress' : 'start'}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function LabsGrid({ labs, labRuns, labCompletionDates, recommended, onOpen }: {
  labs: ReviewCorpus['labs']
  labRuns: Record<string, LabRunState>
  labCompletionDates: Record<string, string>
  recommended: string[]
  onOpen: (labId: string) => void
}) {
  return (
    <div className="decemberLabsGrid">
      {labs.map((lab) => {
        const done = labRuns[lab.id]?.completed || Boolean(labCompletionDates[lab.id])
        return (
          <button key={lab.id} type="button" className="prepSurface decemberLabTile" onClick={() => onOpen(lab.id)}>
            <span className="prepQuestionMeta">
              Week {lab.week} · {lab.steps.length} steps · ~{lab.estimatedMinutes} min
            </span>
            <strong>{lab.title}</strong>
            <span className="decemberLabTraps">{lab.targetTraps.map((trap) => TRAP_LABELS[trap]).join(' · ')}</span>
            <span className="decemberLabTileBadges">
              {recommended.includes(lab.id) && <span className="prepBadge" data-tone="amber">today</span>}
              {done && <span className="prepBadge" data-tone="green">completed{labCompletionDates[lab.id] ? ` ${labCompletionDates[lab.id]!.slice(5)}` : ''}</span>}
              <span className="prepBadge" data-tone="neutral">{lab.linkedQuestionIds.length} linked questions</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

function TutorHandoff({ deck, date, results, questionsById, cardsById, labTitles }: {
  deck: DailyDeck
  date: string
  results: Record<string, DayResult>
  questionsById: Map<string, StudyQuestion>
  cardsById: Record<string, ReviewCard>
  labTitles: Record<string, string>
}) {
  const [copied, setCopied] = useState(false)
  const missedIds = Object.entries(results).filter(([, result]) => !result.correct).map(([id]) => id)
  const itemIds = missedIds.length
    ? missedIds
    : deck.items.filter((item) => item.kind === 'question' && item.segment === 'repair').slice(0, 3).map((item) => item.id)
  const packet = buildDailyTutorPacket({
    localDate: date,
    concepts: [...new Set(deck.items.map((item) => item.conceptKey))].slice(0, 6),
    labTitle: deck.recommendedLabIds[0] ? labTitles[deck.recommendedLabIds[0]] : undefined,
    items: itemIds.flatMap((questionId) => {
      const question = questionsById.get(questionId)
      if (!question) return []
      const selected = results[questionId]?.selectedChoiceIds ?? []
      return [{
        questionId,
        stem: question.prompt,
        choices: question.choices.map((choice) => ({ label: choice.label, text: choice.text })),
        selectedChoiceLabels: question.choices.filter((choice) => selected.includes(choice.id)).map((choice) => choice.label),
        answerRevealed: questionId in results,
        openTraps: pickedTraps(cardsById[questionId], selected),
      }]
    }),
  })

  return (
    <details className="prepSurface decemberTutor">
      <summary>Optional: continue in ChatGPT</summary>
      <p>Copy this packet into the ChatGPT app. It asks the tutor to walk the same five verification steps.</p>
      <button
        className="secondaryAction"
        onClick={() => navigator.clipboard.writeText(packet).then(() => setCopied(true), () => setCopied(false))}
        type="button"
      >
        <ClipboardCopy aria-hidden="true" size={16} /> {copied ? 'Copied' : 'Copy tutor packet'}
      </button>
      <pre>{packet}</pre>
    </details>
  )
}