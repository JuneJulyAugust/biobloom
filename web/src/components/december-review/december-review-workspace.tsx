import { ArrowLeft, BookOpen, CalendarDays, Check, ClipboardCopy, FlaskConical, ListChecks, Sun, X } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { choiceLabels } from '@/components/december-review/claim-parts'
import { DecemberPlan } from '@/components/december-review/december-plan'
import { GuidedLabPlayer } from '@/components/december-review/guided-lab-player'
import { ReviewQuestionCard, type ReviewCardHandlers } from '@/components/december-review/review-card'
import { LabCover } from '@/components/december-review/review-figure'
import { TransferNotebook, useTransferNotes } from './transfer-reason'
import { TransferProbeCard } from '@/components/december-review/transfer-probe-card'
import { OpenQuestionReview, ReviewQuestion, type QuestionBrowserProps } from '@/components/open-question-review'
import {
  TRAP_LABELS,
  conceptLessonFor,
  labTitleWithNumber,
  type ConceptCatalog,
  type DiagramSpec,
  type GuidedLab,
  type ReviewCard,
  type ReviewCorpus,
  type TransferProbe,
  type TrapTag,
} from '@/lib/review/content-schema'
import { chapterPracticeCandidates, questionReviewStatus, defaultDecemberDate, reviewDateInEasternTime, reviewDateLabel, scheduleCandidates, scheduledTransferProbes } from '@/lib/review/december-inputs'
import type { LabRunState } from '@/lib/review/lab-engine'
import type { HistoricalAttempt, RecordReviewEventInput, StudentReviewSnapshot } from '@/lib/review/postgres-review'
import { reviewSaves, type SaveStatus } from '@/lib/review/review-saves'
import { ReviewDrafts } from './review-drafts'
import { fetchReviewCorpus, fetchReviewSnapshot } from '@/lib/review/review-client'
import {
  addCalendarDays,
  applyJustification,
  buildDailyDeck,
  decemberCalendarDays,
  nextReviewState,
  REVISED_REVIEW_START,
  REVIEW_END_DATE,
  REVIEW_MOCK_DATE,
  SPRINGLIGHT_CLASS_START_DATE,
  type DailyDeck,
  type ReviewState,
} from '@/lib/review/scheduler'
import { mockHref, mockSchedule, mockTitle, practiceLabel, springLightClassTime, springLightScheduleUrl } from '@/lib/study/mock-schedule'
import { buildDailyTutorPacket } from '@/lib/review/tutor-packet'
import type { ChapterDetail, StudyQuestion } from '@/lib/study/types'

const MockReviewShelf = dynamic(() => import('@/components/original-mock-review').then(module => module.MockReviewShelf))

type Tab = 'today' | 'labs' | 'plan' | 'originals' | 'browser'

type ReviewSession = {
  deck: DailyDeck
  cursor: number
  labRuns: Record<string, LabRunState>
  completedAt: string | null
}

type DayResult = StudentReviewSnapshot['dailyAnswers'][string]

type LoadedSnapshot = { date: string; value: StudentReviewSnapshot | null }

type EventDetails = Omit<RecordReviewEventInput, 'studentId' | 'clientEventId' | 'localDate' | 'sessionId'>

type CorpusLookups = {
  cardsById: Record<string, ReviewCard>
  concepts: ConceptCatalog
  diagramsById: Map<string, DiagramSpec>
  labsById: Map<string, GuidedLab>
  probesById: Map<string, TransferProbe>
  labTitles: Record<string, string>
}

const TABS: { id: Tab; label: string; icon: typeof Sun }[] = [
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'labs', label: 'Labs', icon: FlaskConical },
  { id: 'plan', label: 'December plan', icon: CalendarDays },
  { id: 'originals', label: 'Mock review', icon: BookOpen },
  { id: 'browser', label: 'Question browser', icon: ListChecks },
]

function sessionId(studentId: string, date: string) {
  return `review-${studentId}-${date}`
}

export function DecemberReviewWorkspace({ chapters, studentId, questionBrowser }: {
  chapters: ChapterDetail[]
  studentId: string
  questionBrowser: Omit<QuestionBrowserProps, 'chapters' | 'studentId'>
}) {
  const [corpus, setCorpus] = useState<ReviewCorpus | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [retryLoad, setRetryLoad] = useState(0)
  const [date, setDate] = useState(() => defaultDecemberDate(reviewDateInEasternTime(new Date())))
  const [tab, setTab] = useState<Tab>('today')
  const [loaded, setLoaded] = useState<LoadedSnapshot | null>(null)
  const [states, setStates] = useState<Record<string, ReviewState>>({})
  const [session, setSession] = useState<ReviewSession | null>(null)
  const [results, setResults] = useState<Record<string, DayResult>>({})
  const [reviewingIndex, setReviewingIndex] = useState<number | null>(null)
  const [openLabId, setOpenLabId] = useState<string | null>(null)
  const [practiceRun, setPracticeRun] = useState<LabRunState | null>(null)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [storageError, setStorageError] = useState(false)
  const saves = useMemo(() => reviewSaves(studentId, setSaveStatus,
    state => setStates(previous => ({ ...previous, [state.questionId]: state })),
    () => setStorageError(true)), [studentId])
  const [newEvents, setNewEvents] = useState<StudentReviewSnapshot['events']>([])
  const questionNavigator = useRef<HTMLElement>(null)
  const focusPosition = useRef(false)
  const labTrigger = useRef<HTMLElement | null>(null)
  const initialLabLink = useRef(true)
  const activeLabKey = 'biobloom.activeLab.v1.' + encodeURIComponent(studentId)

  function retryLoading() {
    setLoadError(null)
    setRetryLoad(value => value + 1)
  }

  useEffect(() => {
    if (corpus) return
    fetchReviewCorpus().then(setCorpus, (error: Error) => setLoadError(error.message))
  }, [corpus, retryLoad])

  useEffect(() => {
    let cancelled = false
    saves.flush().then(saved => {
      if (!saved) throw new Error('Sync pending answers before loading this day.')
      return fetchReviewSnapshot(studentId, date)
    }).then((value) => {
      if (cancelled) return
      setLoaded({ date, value })
      setPracticeRun(null)
      setStates(value?.states ?? {})
      setNewEvents([])
      setSession(value?.session
        ? { deck: value.session.deck, cursor: value.session.cursor, labRuns: value.session.labRuns, completedAt: value.session.completedAt }
        : null)
      setResults(value?.dailyAnswers ?? {})
      setReviewingIndex(null)
      let linkedLab = initialLabLink.current ? new URLSearchParams(window.location.search).get('lab') : null
      try {
        if (initialLabLink.current) linkedLab ??= sessionStorage.getItem(activeLabKey)
        else sessionStorage.removeItem(activeLabKey)
      } catch { setStorageError(true) }
      initialLabLink.current = false
      if (linkedLab?.startsWith('lab-')) setTab('labs')
      setOpenLabId(linkedLab)
    }, (error: Error) => !cancelled && setLoadError(error.message))
    return () => { cancelled = true }
  }, [studentId, date, saves, activeLabKey, retryLoad])

  useEffect(() => {
    function resume() {
      if (document.visibilityState !== 'visible') return
      if (loadError) retryLoading()
      else void saves.flush()
    }
    window.addEventListener('online', resume)
    window.addEventListener('pageshow', resume)
    document.addEventListener('visibilitychange', resume)
    return () => {
      window.removeEventListener('online', resume)
      window.removeEventListener('pageshow', resume)
      document.removeEventListener('visibilitychange', resume)
    }
  }, [saves, loadError])

  const questionsById = useMemo(
    () => new Map(chapters.flatMap((chapter) => chapter.officialQuestions.map((question) => [question.id, question] as const))),
    [chapters],
  )
  const lookups = useMemo<CorpusLookups | null>(() => corpus && {
    cardsById: Object.fromEntries(corpus.cards.map((card) => [card.questionId, card])) as Record<string, ReviewCard>,
    concepts: corpus.concepts,
    diagramsById: new Map(corpus.diagrams.map((diagram) => [diagram.id, diagram])),
    labsById: new Map(corpus.labs.map((lab) => [lab.id, lab])),
    probesById: new Map(corpus.transferProbes.map((probe) => [probe.id, probe])),
    labTitles: Object.fromEntries(corpus.labs.map((lab) => [lab.id, labTitleWithNumber(lab)])),
  }, [corpus])

  const snapshot = loaded?.date === date ? loaded.value : undefined
  const isLoading = !corpus || loaded?.date !== date
  const isOffline = snapshot === null
  const attemptHistory = useMemo(() => snapshot?.attemptHistory ?? {}, [snapshot])
  const labCompletionDates = useMemo(() => {
    const dates = { ...snapshot?.labCompletionDates }
    for (const run of Object.values(session?.labRuns ?? {})) {
      if (run.completed) dates[run.labId] ??= date
    }
    return dates
  }, [date, session, snapshot])

  const events = useMemo(() => [...(snapshot?.events ?? []), ...newEvents], [snapshot, newEvents])
  const builtDeck = useMemo(() => {
    if (!corpus || snapshot === undefined) return null
    const answeredProbeIds = new Set(
      (snapshot?.events ?? []).filter((event) => event.eventType === 'transfer_probe').map((event) => event.questionId),
    )
    return buildDailyDeck({
      localDate: date,
      candidates: scheduleCandidates(corpus.cards, questionsById, attemptHistory),
      chapterPractice: chapterPracticeCandidates(chapters, corpus.cards, attemptHistory, snapshot?.events ?? []),
      savedSizes: snapshot?.savedSizes,
      states,
      transferProbes: scheduledTransferProbes(corpus.labs, corpus.transferProbes, labCompletionDates, answeredProbeIds),
      availableLabs: corpus.labs.map((lab) => ({
        number: lab.number,
        supplemental: lab.supplemental,
        id: lab.id,
        week: lab.week,
        conceptIds: lab.conceptIds,
        completed: Boolean(labCompletionDates[lab.id]),
      })),
    })
  }, [chapters, corpus, snapshot, date, questionsById, attemptHistory, states, labCompletionDates])

  const deck = useMemo(() => {
    if (!session) return builtDeck
    const saved = session.deck
    if (!builtDeck?.dayPlan.labNumbers || saved.dayPlan.labNumbers || session.completedAt ||
      saved.items.every(item => snapshot?.dailyAnswers[item.id]) && saved.items.length > 0) return saved
    // A deck started before the calendar change keeps its existing questions and order.
    const previous = new Set(saved.items.map(item => item.id))
    const additions = builtDeck.items.filter(item => !previous.has(item.id))
    return { ...builtDeck, items: [...saved.items, ...additions.slice(0, Math.max(0, builtDeck.items.length - saved.items.length))] }
  }, [session, builtDeck, snapshot])
  // Older clients sometimes saved all answers and then a lab save reset the cursor.
  const finishedEarlier = date < REVISED_REVIEW_START && deck && deck.items.length > 0 &&
    deck.items.every(item => snapshot?.dailyAnswers[item.id])
  const cursor = finishedEarlier ? deck.items.length : session?.cursor ?? 0
  const currentItem = deck?.items[cursor]
  const currentCard = currentItem?.kind === 'question' && lookups?.cardsById[currentItem.id]
  const pendingRecheck = currentCard && currentCard.status === 'verified' && results[currentCard.questionId]?.correct === false &&
    !results[currentCard.questionId]?.recheck ? currentCard.questionId : undefined
  const viewedIndex = reviewingIndex ?? cursor
  const viewedItem = deck?.items[viewedIndex]
  const visibleLinkedLabs = viewedItem?.kind === 'question' && (viewedIndex < cursor || results[viewedItem.id])
    ? lookups?.cardsById[viewedItem.id]?.labIds ?? [] : []
  const labRuns = { ...snapshot?.priorLabRuns, ...session?.labRuns }
  for (const [id, run] of Object.entries(snapshot?.priorLabRuns ?? {})) {
    if (run.completed) labRuns[id] = run
  }

  useEffect(() => {
    if (!focusPosition.current) return
    focusPosition.current = false
    questionNavigator.current?.querySelector<HTMLButtonElement>('[aria-current="step"]')?.focus()
  }, [viewedIndex])

  useEffect(() => {
    if (!openLabId && labTrigger.current?.isConnected) labTrigger.current.focus()
    if (!openLabId) labTrigger.current = null
  }, [openLabId])

  function openLabFromButton(labId: string) {
    labTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    try { sessionStorage.setItem(activeLabKey, labId) } catch { setStorageError(true) }
    setOpenLabId(labId)
  }

  function closeLab() {
    try { sessionStorage.removeItem(activeLabKey) } catch { setStorageError(true) }
    setOpenLabId(null)
  }

  /** The first interaction freezes today's deck so later state changes cannot reshuffle it mid-day. */
  function currentSession(): ReviewSession {
    return { deck: deck!, cursor, labRuns: session?.labRuns ?? {}, completedAt: session?.completedAt ?? null }
  }

  function persist(next: ReviewSession) {
    setSession(next)
    if (isOffline || finishedEarlier) return
    void saves.enqueue({
      id: sessionId(studentId, date),
      studentId,
      localDate: date,
      dayType: next.deck.dayPlan.dayType,
      deck: next.deck,
      cursor: next.cursor,
      labRuns: next.labRuns,
      completedAt: next.completedAt,
    })
  }

  function record(details: EventDetails) {
    const { eventType } = details
    const answeredAt = new Date()
    if (eventType !== 'skip' && eventType !== 'reveal' && eventType !== 'practice_choice' && eventType !== 'lab_prediction') {
      setNewEvents(previous => [...previous, {
        ...details, eventType, localDate: date, studyDate: reviewDateInEasternTime(answeredAt),
        questionId: details.questionId ?? '', relationship: details.relationshipKind,
      }])
    }
    if (isOffline) return
    const input = { ...details, studentId, clientEventId: crypto.randomUUID(), sessionId: sessionId(studentId, date),
      localDate: date, answeredAt: answeredAt.toISOString() }
    void saves.enqueue(input)
  }

  function deckCardHandlers(card: ReviewCard): ReviewCardHandlers {
    const questionId = card.questionId
    return {
      onAttempt: (attempt) => {
        if (deck !== session?.deck) persist(currentSession())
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
          }, reviewDateInEasternTime(new Date())),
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
      onRecheck: (recheck) => {
        setResults(previous => ({ ...previous, [questionId]: { ...previous[questionId], recheck } }))
        record({ eventType: 'post_transfer', questionId, ...recheck, independent: false, contentVersion: card.version })
      },
      onJustify: (kind) => {
        setResults(previous => ({ ...previous, [questionId]: { ...previous[questionId], reasonAnswered: true } }))
        setStates((previous) => {
          const current = previous[questionId]
          return current ? { ...previous, [questionId]: applyJustification(current, kind === 'proves', reviewDateInEasternTime(new Date())) } : previous
        })
        record({ eventType: 'justification_probe', questionId, correct: kind === 'proves', independent: true, justificationKind: kind })
      },
      onVerifyClaim: (claim, correct) => {
        record({ eventType: 'verify_claim', questionId, claimId: claim.id, relationshipKind: claim.kind, correct, independent: false })
      },
      onOpenLab: openLabFromButton,
    }
  }

  function advance() {
    const current = currentSession()
    const nextCursor = current.cursor + 1
    focusPosition.current = true
    persist({ ...current, cursor: nextCursor, completedAt: nextCursor >= current.deck.items.length ? new Date().toISOString() : null })
  }

  function viewQuestion(index: number) {
    setReviewingIndex(index < cursor ? index : null)
  }

  function updateLabRun(run: LabRunState) {
    if (labCompletionDates[run.labId] || finishedEarlier) {
      setPracticeRun(run)
      return
    }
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
      membraneAttack={lookups.labsById.get('lab-complement-antibodies')?.experiment?.scenarios.find(s => s.id === 'pore')}
      diagramsById={lookups.diagramsById}
      run={practiceRun?.labId === openLab.id ? practiceRun : labRuns[openLab.id]}
      onRunChange={updateLabRun}
      onStep={(step, outcome, evidence) => !finishedEarlier && !labCompletionDates[openLab.id] && record({
        eventType: 'lab_step',
        labId: openLab.id,
        stepId: step.id,
        relationshipKind: step.relationship,
        correct: outcome === 'correct',
        independent: evidence.independent,
        hintUsed: evidence.hintUsed,
        contentVersion: openLab.version,
      })}
      onClose={closeLab}
    />
  ) : null

  return (
    <ReviewDrafts.Provider value={{ studentId, date, record, onError: () => setStorageError(true) }}>
    <TransferNotebook key={studentId + date} studentId={studentId} date={date} corpus={corpus}>
    <section className="prepWorkspace decemberWorkspace" aria-labelledby="december-workspace-title">
      <header className="decemberWorkspaceHeader">
        <h2 id="december-workspace-title">December review</h2>
        <nav className="decemberTabs" aria-label="December review sections">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => {
            if (tab !== id) {
              labTrigger.current = null
              closeLab()
            }
            setTab(id)
          }}>
            <Icon aria-hidden="true" size={16} /> {label}
          </button>
        ))}
        </nav>
      </header>
      {tab !== 'browser' && tab !== 'originals' && isOffline && <p className="prepNotice" role="status">Review progress is available for this visit only.</p>}
      {!loadError && saveStatus === 'retry' && <p className="prepNotice" role="alert">Some progress could not be saved to the server. {storageError ? 'Keep this page open.' : 'Your answers are queued on this device.'} <button type="button" className="secondaryAction compact" onClick={() => void saves.flush()}>Retry save</button></p>}
      {storageError && <p className="prepNotice" role="alert">Browser storage is unavailable. Keep this page open until the server confirms your answers. Unfinished steps cannot be restored.</p>}
      {openLab && !isOffline && saveStatus !== 'retry' && <small className="decemberPlanTotals" role="status">
        {saveStatus === 'saving' ? 'Saving answers…' : saveStatus === 'saved' ? 'Answers synced' : 'Answers save automatically'}{!storageError && ' · Unfinished steps resume on this device'}
      </small>}
      {tab === 'originals' ? (
        <MockReviewShelf studentId={studentId} />
      ) : tab === 'browser' ? (
        <>
          {labPlayer}
          <div hidden={Boolean(labPlayer)}>
            <OpenQuestionReview
              {...questionBrowser}
              chapters={chapters}
              studentId={studentId}
              guided={lookups ? {
                ...lookups, attemptHistory, events, date, onOpenLab: deck ? openLabFromButton : undefined,
                pendingRecheck, onResume: () => { setReviewingIndex(null); setTab('today') },
                onRecheck: (questionId, recheck) => record({
                  eventType: 'browser_recheck', questionId, ...recheck, independent: false,
                }),
                onPractice: (questionId, correct, selectedChoiceIds) => record({
                  eventType: 'browser_attempt', questionId, correct, selectedChoiceIds, independent: false,
                }),
              } : undefined}
            />
          </div>
        </>
      ) : loadError ? (
        <p className="prepNotice" role="alert">December review could not load: {loadError} <button type="button" className="secondaryAction compact" onClick={retryLoading}>Retry</button></p>
      ) : isLoading || !deck || !lookups || !corpus ? (
        <p className="prepSurface prepEmpty" role="status">Loading December review…</p>
      ) : tab === 'labs' ? (
        <>
          {labPlayer}
          <div hidden={Boolean(labPlayer)}>
            <LabsGrid
              labs={corpus.labs}
              activeWeek={deck.dayPlan.week}
              labRuns={labRuns}
              labCompletionDates={labCompletionDates}
              recommended={deck.recommendedLabIds}
              onOpen={openLabFromButton}
            />
          </div>
        </>
      ) : tab === 'plan' ? (
        <DecemberPlan
          selectedDate={date}
          states={states}
          events={events}
          savedSizes={snapshot?.savedSizes}
          labs={corpus.labs}
          labCompletionDates={labCompletionDates}
          cardsById={lookups.cardsById}
          onSelectDate={selectDate}
        />
      ) : date > REVIEW_END_DATE ? (
        <TodayHeader deck={deck} cursor={0} date={date} onSelectDate={setDate} />
      ) : (
        <>
          <TodayHeader deck={deck} cursor={cursor + Number(!pendingRecheck && Boolean(results[deck.items[cursor]?.id]))} date={date} onSelectDate={setDate}>
            {deck.items.length > 0 && (
              <nav ref={questionNavigator} hidden={Boolean(openLab)} className="decemberQuestionNavigator" aria-label="Today's questions">
                <TodayQuestions deck={deck} cursor={cursor} viewedIndex={viewedIndex} results={results} onView={viewQuestion} />
              </nav>
            )}
          </TodayHeader>
          {labPlayer}
          <div className="decemberTodayDeck" hidden={Boolean(openLab)}>
            <div hidden={viewedIndex !== cursor}>
              <DeckItem
                deck={deck}
                index={cursor}
                date={date}
                questionsById={questionsById}
                lookups={lookups}
                attemptHistory={attemptHistory}
                states={states}
                savedAnswer={results[deck.items[cursor]?.id]}
                chapters={chapters}
                handlersFor={deckCardHandlers}
                onChapterAnswer={(questionId, correct, selectedChoiceIds) => {
                  if (deck !== session?.deck) persist(currentSession())
                  setResults(previous => ({ ...previous, [questionId]: { correct, selectedChoiceIds } }))
                  record({ eventType: 'chapter_attempt', questionId, correct, selectedChoiceIds, independent: false })
                }}
                onProbeAnswer={(probeId, labId, correct, choiceId) => {
                  if (deck !== session?.deck) persist(currentSession())
                  setResults((previous) => ({ ...previous, [probeId]: { correct, selectedChoiceIds: [choiceId] } }))
                  record({ eventType: 'transfer_probe', questionId: probeId, labId, correct, independent: true, selectedChoiceIds: [choiceId] })
                }}
                onNext={advance}
              />
              {cursor >= deck.items.length && (
                <DayClose deck={deck} date={date} results={results} states={states} questionsById={questionsById} cardsById={lookups.cardsById} />
              )}
            </div>
            {viewedIndex < cursor && (
              <DeckItem
                deck={deck}
                index={viewedIndex}
                date={date}
                questionsById={questionsById}
                lookups={lookups}
                attemptHistory={attemptHistory}
                states={states}
                savedAnswer={results[deck.items[viewedIndex].id]}
                chapters={chapters}
                reviewOnly
                onOpenLab={openLabFromButton}
                onNext={() => { focusPosition.current = true; viewQuestion(viewedIndex + 1) }}
              />
            )}
            <RecommendedLabs
              labIds={deck.recommendedLabIds.filter((labId) => !visibleLinkedLabs.includes(labId))}
              labTitles={lookups.labTitles}
              labRuns={labRuns}
              labCompletionDates={labCompletionDates}
              onOpen={openLabFromButton}
            />
          </div>
          {!openLab && <TutorHandoff pendingRecheck={pendingRecheck} deck={deck} date={date} results={results} questionsById={questionsById} lookups={lookups} />}
        </>
      )}
    </section>
    </TransferNotebook>
    </ReviewDrafts.Provider>
  )
}

function TodayHeader({ deck, cursor, date, onSelectDate, children }: {
  deck: DailyDeck
  cursor: number
  date: string
  onSelectDate: (date: string) => void
  children?: ReactNode
}) {
  const travelDay = date > REVIEW_END_DATE && date < REVIEW_MOCK_DATE
  const mockDay = date === REVIEW_MOCK_DATE
  const classHandoff = date >= SPRINGLIGHT_CLASS_START_DATE
  const practice = mockSchedule.filter(entry => entry.date === date)
  const inClass = mockSchedule.filter(entry => entry.classDate === date)
  return (
    <section className="prepSurface decemberToday" aria-label="Today's plan">
      <div className="decemberTodayToolbar">
        <label className="decemberDateControl">
          <CalendarDays size={16} aria-hidden="true" />
          <select aria-label="Review date" value={date} onChange={(event) => onSelectDate(event.target.value)}>
            {(travelDay || mockDay || classHandoff) && <option value={date}>{reviewDateLabel(date)}</option>}
            {decemberCalendarDays().map((day) => (
              <option key={day.localDate} value={day.localDate}>{day.dayOfWeek} {reviewDateLabel(day.localDate)}</option>
            ))}
          </select>
        </label>
        {!travelDay && !mockDay && !classHandoff && (
          <div className="decemberDayProgress">
            <span>{cursor} of {deck.items.length} done{deck.dayPlan.labNumbers && deck.dayPlan.dayType === 'weekend' && cursor < deck.items.length && ' · Sitting ' + deck.items[cursor].sitting}</span>
            {deck.items.length > 0 && <progress aria-label="Deck progress" max={deck.items.length} value={cursor} />}
          </div>
        )}
      </div>
      {travelDay ? (
        <p>Travel break · Daily review ended December 23. Use the date menu to revisit earlier work.</p>
      ) : mockDay || classHandoff ? (
        <div className="decemberTodaySummary">
          <div>
            <h3>{mockDay ? `Timed Open mocks · ${reviewDateLabel(date)}` : inClass.length || practice[0]?.classDate ? 'SpringLight USABO Test Prep' : 'Open exam practice'}</h3>
            {inClass.length > 0 && <p>In class today · {springLightClassTime(date)} · {inClass.map(entry => mockTitle(entry.id)).join(' and ')}</p>}
            {practice.length > 0 ? (
              <>
                <p>{practice[0]!.classDate ? `Practice today for the ${reviewDateLabel(practice[0]!.classDate)} class.` : practiceLabel(practice[0]!.id)}</p>
                <div className="reviewActions">
                  {practice.map(({ id }) => <a className="secondaryAction" key={id} href={mockHref(id)}>{mockTitle(id)}</a>)}
                </div>
              </>
            ) : <p>No mock scheduled today. Review your flagged questions or revisit an earlier day.</p>}
            <div className="reviewActions">
              <a href={mockHref(null)}>All mock exams</a>
              <a href={springLightScheduleUrl} target="_blank" rel="noreferrer">SpringLight class schedule</a>
            </div>
          </div>
        </div>
      ) : children}
    </section>
  )
}

function TodayQuestions({ deck, cursor, viewedIndex, results, onView }: {
  deck: DailyDeck
  cursor: number
  viewedIndex: number
  results: Record<string, DayResult>
  onView: (index: number) => void
}) {
  const complete = cursor >= deck.items.length
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const rail = strip.current
    const button = rail?.querySelector('[aria-current="step"]')
    if (!rail || !button) return
    const bounds = rail.getBoundingClientRect()
    const current = button.getBoundingClientRect()
    if (current.left < bounds.left) rail.scrollLeft += current.left - bounds.left - 3
    else if (current.right > bounds.right) rail.scrollLeft += current.right - bounds.right + 3
  }, [viewedIndex])
  return (
    <>
      <button type="button" className="secondaryAction compact decemberDeckPrevious" aria-label="Previous question" title="Previous question" disabled={viewedIndex === 0} onClick={() => onView(viewedIndex - 1)}>
        <ArrowLeft size={16} aria-hidden="true" />
      </button>
      <div className="questionStrip" ref={strip}>
        {deck.items.map((item, index) => {
          const result = results[item.id]
          const Icon = result ? result.correct ? Check : X : undefined
          const status = result ? (result.correct ? 'correct' : 'incorrect') : index < cursor ? 'finished' : index > cursor ? 'upcoming' : 'ready'
          return (
            <button
              key={item.id}
              type="button"
              className={`questionNumber${result ? result.correct ? ' correct' : ' wrong' : ''}${index === viewedIndex ? ' active' : ''}`}
              aria-label={`Question ${index + 1}, ${status}`}
              title={index > cursor ? 'Available after the earlier questions' : item.id}
              aria-current={index === viewedIndex ? 'step' : undefined}
              onClick={() => onView(index)}
              disabled={index > cursor}
            >
              {index + 1}{Icon && <Icon size={14} aria-hidden="true" />}
            </button>
          )
        })}
      </div>
      {complete ? (
        <button type="button" className="secondaryAction compact" aria-current={viewedIndex === cursor ? 'step' : undefined} onClick={() => onView(cursor)}>Summary</button>
      ) : viewedIndex < cursor && (
        <button type="button" className="secondaryAction compact" aria-label={`Return to question ${cursor + 1}`} onClick={() => onView(cursor)}>Resume</button>
      )}
    </>
  )
}

function DeckItem({ deck, index, date, chapters, onChapterAnswer, questionsById, lookups, attemptHistory, states, savedAnswer, reviewOnly, handlersFor, onOpenLab, onProbeAnswer, onNext }: {
  deck: DailyDeck
  index: number
  date: string
  chapters: ChapterDetail[]
  onChapterAnswer?: (id: string, correct: boolean, selected: string[]) => void
  questionsById: Map<string, StudyQuestion>
  lookups: CorpusLookups
  attemptHistory: Record<string, HistoricalAttempt[]>
  states: Record<string, ReviewState>
  savedAnswer?: DayResult
  reviewOnly?: boolean
  handlersFor?: (card: ReviewCard) => ReviewCardHandlers
  onOpenLab?: (labId: string) => void
  onProbeAnswer?: (probeId: string, labId: string | undefined, correct: boolean, choiceId: string) => void
  onNext: () => void
}) {
  const item = deck.items[index]
  if (!item) return null
  const positionLabel = `${index + 1} of ${deck.items.length}`
  const key = `${date}:${index}:${item.id}`
  const nextLabel = index + 1 === deck.items.length ? 'See deck summary' : 'Next question'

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
        savedChoiceId={savedAnswer?.selectedChoiceIds[0]}
        reviewOnly={reviewOnly}
        onAnswer={(correct, choiceId) => onProbeAnswer?.(probe.id, probe.linkedLabId, correct, choiceId)}
        onNext={onNext}
        nextLabel={nextLabel}
      />
    )
  }

  const card = lookups.cardsById[item.id]
  const question = questionsById.get(item.id)
  if (item.kind === 'chapter' && question) {
    const chapter = chapters.find(entry => entry.officialQuestions.includes(question))
    const history = attemptHistory[item.id]
    if (chapter) return <ReviewQuestion key={key} chapter={chapter} question={question}
      status={questionReviewStatus(history)} incorrectAttempt={history?.findLast(attempt => !attempt.isCorrect)}
      savedAnswer={savedAnswer} onNext={onNext} nextLabel={nextLabel}
      onAttempt={(correct, selected) => onChapterAnswer?.(question.id, correct, selected)} />
  }
  if (!card || !question) return <MissingItem id={item.id} onNext={onNext} />
  return (
    <ReviewQuestionCard
      key={key}
      question={question}
      card={card}
      concept={conceptLessonFor(card, lookups.concepts)}
      labsById={lookups.labsById}
      history={attemptHistory[item.id] ?? []}
      labTitles={lookups.labTitles}
      scheduledLabIds={deck.recommendedLabIds}
      needsJustification={!states[item.id]?.justified && !savedAnswer?.reasonAnswered}
      positionLabel={positionLabel}
      reason={item.reason}
      learnFirst={item.learnFirst}
      savedAnswer={savedAnswer}
      reviewOnly={reviewOnly}
      handlers={handlersFor?.(card) ?? { onOpenLab }}
      onNext={onNext}
      nextLabel={nextLabel}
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
  const answered = deck.items.flatMap(({ id }) => results[id] ? [[id, results[id]] as const] : [])
  const misses = answered.filter(([, result]) => !result.correct)
  const rechecked = misses.filter(([, result]) => result.recheck)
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
      <h3>{deck.items.length ? 'Deck complete' : 'No questions scheduled'}</h3>
      <p>
        {answered.length > 0 && `${answered.length - misses.length} of ${answered.length} answered correctly. `}
        {date === reviewDateInEasternTime(new Date()) && tomorrow <= REVIEW_END_DATE && `${dueTomorrow} due tomorrow.`}
      </p>
      {rechecked.length > 0 && <p>After transfer practice, you corrected {rechecked.filter(([, result]) => result.recheck?.correct).length} of {rechecked.length} missed questions. Your original score stays the same.</p>}
      {misses.length > 0 && (
        <ul>
          {misses.map(([questionId, result]) => {
            const question = questionsById.get(questionId)
            return (
              <li key={questionId}>
                <strong>{questionId}</strong> picked {question ? choiceLabels(question, result.selectedChoiceIds) : result.selectedChoiceIds.join('+')}
                {result.recheck && question && <> → {choiceLabels(question, result.recheck.selectedChoiceIds)} after practice · {result.recheck.correct ? 'Corrected' : 'Still missed'}</>}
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

function RecommendedLabs({ labIds, labTitles, labRuns, labCompletionDates, onOpen }: {
  labCompletionDates: Record<string, string>
  labIds: string[]
  labTitles: Record<string, string>
  labRuns: Record<string, LabRunState>
  onOpen: (labId: string) => void
}) {
  if (!labIds.length) return null
  return (
    <section className="prepSurface decemberRecommendedLabs" aria-label="Today's labs">
      <h3>Today&apos;s {labIds.length === 1 ? 'lab' : 'labs'}</h3>
      <div className="decemberLabButtons">
        {labIds.map((labId) => {
          const run = labRuns[labId]
          const done = run?.completed || labCompletionDates[labId]
          return (
            <button key={labId} className="secondaryAction" onClick={() => onOpen(labId)} type="button">
              <FlaskConical aria-hidden="true" size={16} /> {labTitles[labId] ?? labId}
              <span className="prepBadge" data-tone={done ? 'green' : run ? 'amber' : 'neutral'}>
                {done ? 'done' : run ? 'in progress' : 'start'}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function LabsGrid({ labs, activeWeek, labRuns, labCompletionDates, recommended, onOpen }: {
  labs: ReviewCorpus['labs']
  activeWeek: GuidedLab['week']
  labRuns: Record<string, LabRunState>
  labCompletionDates: Record<string, string>
  recommended: string[]
  onOpen: (labId: string) => void
}) {
  const [week, setWeek] = useState<GuidedLab['week'] | 'topics'>(activeWeek)
  const weeklyLabs = labs.filter((lab) => week === 'topics' ? lab.supplemental : !lab.supplemental && lab.week === week)
  return (
    <section className="decemberLabLibrary" aria-label="Lab library">
      <header className="decemberPlanHeader">
        <h3>Lab library</h3><p className="decemberPlanTotals">{labs.length} guided labs</p>
      </header>
      <div className="decemberPlanWeeks" role="group" aria-label="Lab week">
        {([1, 2, 3, 4] as const).map((number) => (
          <button key={number} type="button" aria-pressed={week === number} onClick={() => setWeek(number)}>
            Week {number} <span>{labs.filter((lab) => !lab.supplemental && lab.week === number).length}</span>
          </button>
        ))}
        <button type="button" aria-pressed={week === 'topics'} onClick={() => setWeek('topics')}>
          Topic labs <span>{labs.filter(lab => lab.supplemental).length}</span>
        </button>
      </div>
      <div className="decemberLabsGrid">
        {weeklyLabs.map((lab) => {
          const run = labRuns[lab.id]
          const assignedDate = decemberCalendarDays().find(day => day.labNumbers?.includes(lab.number))?.localDate
          const done = run?.completed || Boolean(labCompletionDates[lab.id])
          return (
            <button key={lab.id} type="button" className="prepSurface decemberLabTile" onClick={() => onOpen(lab.id)}>
              <LabCover labId={lab.id} />
              <span className="decemberLabTileBody">
                <strong>{labTitleWithNumber(lab)}</strong>
                <span className="decemberLabTileBadges">
                  <span>{assignedDate
                    ? reviewDateLabel(assignedDate) + ' · '
                    : lab.supplemental ? 'Additional practice · ' : ''}~{lab.estimatedMinutes} min</span>
                  {recommended.includes(lab.id) && <span className="prepBadge" data-tone="amber">Today&apos;s lab</span>}
                  {done && <span className="prepBadge" data-tone="green">Completed</span>}
                  {!done && run && <span className="prepBadge" data-tone="amber">In progress</span>}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function TutorHandoff({ deck, date, results, questionsById, lookups, pendingRecheck }: {
  pendingRecheck?: string
  deck: DailyDeck
  date: string
  results: Record<string, DayResult>
  questionsById: Map<string, StudyQuestion>
  lookups: CorpusLookups
}) {
  const { notes } = useTransferNotes()
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const missedIds = deck.items.filter(({ id, kind }) => kind !== 'transfer_probe' && results[id]?.correct === false).map(({ id }) => id)
  const itemIds = missedIds.length
    ? missedIds
    : deck.items.filter((item) => item.kind === 'question' && item.segment === 'repair').slice(0, 3).map((item) => item.id)
  if (!deck.items.length && !deck.recommendedLabIds.length) return null
  const packet = buildDailyTutorPacket({
    localDate: date,
    transferNotes: Object.values(notes),
    concepts: [...new Set(deck.items.map((item) => item.conceptKey))].slice(0, 6),
    labTitle: deck.recommendedLabIds.map(id => lookups.labTitles[id]).filter(Boolean).join(' · '),
    items: itemIds.flatMap((questionId) => {
      const question = questionsById.get(questionId)
      if (!question) return []
      const selected = results[questionId]?.selectedChoiceIds ?? []
      const card = lookups.cardsById[questionId]
      const concept = card && conceptLessonFor(card, lookups.concepts)
      const figure = card?.lesson?.figure ?? concept?.figure
      return [{
        questionId,
        stem: question.prompt,
        choices: question.choices.map((choice) => ({ label: choice.label, text: choice.text })),
        selectedChoiceLabels: question.choices.filter((choice) => selected.includes(choice.id)).map((choice) => choice.label),
        answerRevealed: questionId in results && questionId !== pendingRecheck,
        afterPractice: results[questionId]?.recheck?.selectedChoiceIds.map(id => id.toUpperCase()),
        openTraps: pickedTraps(card, selected),
        topic: concept?.title,
        figure: figure && { source: figure.source.label, caption: figure.caption },
        keyNote: card?.keyAudit?.disposition !== 'verified' ? card?.keyAudit?.note : undefined,
      }]
    }),
  })

  return (
    <details className="prepSurface decemberTutor">
      <summary>Learning packet for ChatGPT</summary>
      <p>Continue with one question at a time. After transfer practice, try the exam question again before discussing the answer.</p>
      <button
        className="secondaryAction"
        onClick={async () => {
          if (!navigator.clipboard) { setCopyStatus('error'); return }
          await navigator.clipboard.writeText(packet).then(() => setCopyStatus('copied'), () => setCopyStatus('error'))
        }}
        type="button"
      >
        <ClipboardCopy aria-hidden="true" size={16} /> Copy learning packet
      </button>
      {copyStatus !== 'idle' && <p role="status">{copyStatus === 'copied' ? 'Packet copied.' : 'Copy unavailable. Select and copy the text below.'}</p>}
      <details open={copyStatus === 'error' || undefined}>
        <summary>Preview packet</summary>
        <pre>{packet}</pre>
      </details>
    </details>
  )
}
