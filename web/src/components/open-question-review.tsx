import { ArrowLeft, ArrowRight, BookOpen, Check, Lightbulb, ListChecks } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { ReviewQuestionCard } from '@/components/december-review/review-card'
import { MarkdownContent } from '@/components/markdown-content'
import { conceptLessonFor, type ConceptCatalog, type GuidedLab, type ReviewCard } from '@/lib/review/content-schema'
import { reviewDateInEasternTime } from '@/lib/review/december-inputs'
import type { ReviewMetricEvent } from '@/lib/review/trap-metrics'
import type { HistoricalAttempt, ReviewAnswer } from '@/lib/review/postgres-review'
import { DECEMBER_ACTIVITY_TARGET, REVIEW_END_DATE, REVIEW_START_DATE } from '@/lib/review/scheduler'
import {
  decemberReviewAreas,
  openQuestionsForReview,
  otherReviewAreas,
  type ReviewArea,
} from '@/lib/study/open-question-review'
import { acceptsEitherChoice, isCorrectChoiceSet } from '@/lib/study/answer-key'
import type { ChapterDetail, QuestionAttempt, StudyQuestion } from '@/lib/study/types'

export type QuestionBrowserProps = {
  chapters: ChapterDetail[]
  attempts: Record<string, QuestionAttempt>
  newIncorrectAttempts: Record<string, QuestionAttempt>
  guideHref: (chapterId: string, documentId: string) => string
  studentId: string
}

type ReviewItem = ReturnType<typeof openQuestionsForReview>[number]

const statusLabels = {
  incorrect: 'Still incorrect',
  corrected: 'Corrected after a miss',
  unsubmitted: 'Unsubmitted',
  solved: 'Solved',
}

const reviewFilters = [
  { id: 'all', label: 'All' },
  { id: 'missed', label: 'Missed' },
  { id: 'unsubmitted', label: 'Unsubmitted' },
  { id: 'guided', label: 'Guided lessons' },
] as const

function chapterPriority(item: ReviewItem) {
  return item.status === 'incorrect' || item.status === 'unsubmitted'
}

function reviewKey(item: ReviewItem) {
  const miss = item.incorrectAttempt
  return miss
    ? `${item.question.id}:${miss.id}:${miss.attemptNumber}`
    : `${item.question.id}:${item.status}`
}

function readReviewed(storageKey: string): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : []
  } catch {
    return []
  }
}

export function OpenQuestionReview({
  chapters, attempts, newIncorrectAttempts, guideHref, studentId, guided,
}: QuestionBrowserProps & {
  guided?: {
    cardsById: Record<string, ReviewCard>
    concepts: ConceptCatalog
    labsById?: ReadonlyMap<string, GuidedLab>
    attemptHistory: Record<string, HistoricalAttempt[]>
    labTitles: Record<string, string>
    onOpenLab?: (id: string) => void
    events?: ReviewMetricEvent[]
    date?: string
    pendingRecheck?: string
    onResume?: () => void
    onRecheck?: (id: string, answer: ReviewAnswer) => void
    onPractice?: (id: string, correct: boolean, selected: string[]) => void
  }
}) {
  const storageKey = `biobloom.reviewedOpenQuestions.${studentId}`
  const areaStorageKey = `biobloom.openReviewArea.${studentId}`
  const [reviewed, setReviewed] = useState(() => readReviewed(storageKey))
  const [storageError, setStorageError] = useState(false)
  const [area, setArea] = useState<ReviewArea>(() => {
    try {
      const saved = window.localStorage.getItem(areaStorageKey)
      return [...decemberReviewAreas, ...otherReviewAreas].find(({ id }) => id === saved)?.id ?? 'animal-physiology'
    } catch {
      return 'animal-physiology'
    }
  })
  const [filter, setFilter] = useState<typeof reviewFilters[number]['id']>('all')
  const [showReviewed, setShowReviewed] = useState(false)
  const [overview, setOverview] = useState(true)
  const [search, setSearch] = useState('')
  const [progressFilter, setProgressFilter] = useState('all')
  const [overviewFilter, setOverviewFilter] = useState<typeof filter>('all')
  const [fullBank, setFullBank] = useState(false)
  const lastOpened = useRef<string | null>(null)
  const [topic, setTopic] = useState('all')
  const [position, setPosition] = useState(0)
  const questionReader = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(false)

  const includePlantUnsubmitted = reviewDateInEasternTime(new Date()) >= REVIEW_START_DATE
  const guidedCards = guided?.cardsById
  const guidedQuestionIds = useMemo(() => guidedCards ? new Set(Object.keys(guidedCards)) : undefined, [guidedCards])
  const allIds = useMemo(() => new Set(chapters.flatMap(chapter => chapter.officialQuestions.map(q => q.id))), [chapters])
  const areas = useMemo(() => [...decemberReviewAreas, ...otherReviewAreas].map(part => ({
    ...part,
    items: openQuestionsForReview(chapters, attempts, newIncorrectAttempts, part.id, true, allIds),
  })).filter(part => part.items.length), [chapters, attempts, newIncorrectAttempts, allIds])
  const counts = new Map<string, number>()
  const daily = new Set<string>()
  let delayed = 0
  for (const event of guided?.events ?? []) {
    if (event.localDate && event.localDate >= REVIEW_START_DATE && event.localDate <= REVIEW_END_DATE &&
      ['card_attempt', 'chapter_attempt', 'transfer_probe'].includes(event.eventType)) {
      const slot = event.localDate + '/' + event.questionId
      if (event.eventType === 'transfer_probe' && !daily.has(slot)) delayed++
      daily.add(slot)
    }
    if (allIds.has(event.questionId) && ['card_attempt', 'chapter_attempt', 'browser_attempt'].includes(event.eventType)) {
      counts.set(event.questionId, (counts.get(event.questionId) ?? 0) + 1)
    }
  }
  const queue = useMemo(
    () => openQuestionsForReview(chapters, attempts, newIncorrectAttempts, area, includePlantUnsubmitted, filter === 'guided' ? guidedQuestionIds : fullBank ? allIds : undefined),
    [chapters, attempts, newIncorrectAttempts, area, includePlantUnsubmitted, filter, guidedQuestionIds, fullBank, allIds],
  )
  const matchesFilter = queue.filter((item) => filter === 'all' || filter === 'guided' || (
    filter === 'unsubmitted' ? item.status === 'unsubmitted' : item.incorrectAttempt !== undefined
  ))
  const topics = [...new Set(matchesFilter.map((item) => item.recurringConceptId ?? ''))]
  const filtered = topic === 'all' ? matchesFilter : matchesFilter.filter((item) => (item.recurringConceptId ?? '') === topic)
  const remaining = filtered.filter((item) => !reviewed.includes(reviewKey(item)))
  const unsubmittedCount = remaining.filter((item) => item.status === 'unsubmitted').length
  const reviewedCount = filtered.length - remaining.length
  const visibleQueue = showReviewed ? filtered : remaining
  const index = Math.min(position, visibleQueue.length - 1)
  const item = visibleQueue[index]
  const questionGroups = new Map<string | undefined, { entry: ReviewItem; index: number }[]>()
  visibleQueue.forEach((entry, index) => {
    const group = questionGroups.get(entry.recurringConceptId) ?? []
    group.push({ entry, index })
    questionGroups.set(entry.recurringConceptId, group)
  })

  useEffect(() => {
    if (overview && lastOpened.current) {
      document.getElementById('overview-' + lastOpened.current)?.focus()
      return
    }
    if (!moveFocus.current) return
    moveFocus.current = false
    questionReader.current?.querySelector('h3')?.focus()
  }, [item, overview])

  function goToQuestion(nextIndex: number) {
    if (nextIndex === index) return
    moveFocus.current = true
    setPosition(nextIndex)
  }

  function selectArea(nextArea: ReviewArea) {
    if (area === nextArea) return
    setArea(nextArea)
    setFilter('all')
    setTopic('all')
    setPosition(0)
    try {
      window.localStorage.setItem(areaStorageKey, nextArea)
    } catch {
      // The selection still applies for this visit when browser storage is unavailable.
    }
  }

  const concepts = useMemo(
    () => new Map(chapters.flatMap((chapter) => [
      ...chapter.concepts.map((concept) => [concept.id, concept.title] as const),
      ...(chapter.studyGuide?.concepts ?? []).map((document) => [document.id, document.title] as const),
    ])),
    [chapters],
  )
  const guideDocuments = useMemo(
    () => new Map(chapters.flatMap((chapter) => {
      if (!chapter.studyGuide) return []
      const { concepts, essentials } = chapter.studyGuide
      return [...concepts, essentials]
        .filter((document) => document.markdown.trim())
        .map((document) => [document.id, { chapterId: chapter.id, document }] as const)
    })),
    [chapters],
  )

  function toggleReviewed(item: ReviewItem) {
    const key = reviewKey(item)
    // Merge with the current browser value so marking a question in another tab is preserved.
    const previous = storageError ? reviewed : readReviewed(storageKey)
    const next = reviewed.includes(key) ? previous.filter((entry) => entry !== key) : [...new Set([...previous, key])]
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
    moveFocus.current = !showReviewed
    setReviewed(next)
    setPosition(index)
  }

  function tagLabel(id?: string) {
    return id ? concepts.get(id) ?? id.slice(id.lastIndexOf('/') + 1).replaceAll('-', ' ') : 'Untagged questions'
  }

  if (overview) {
    const priorities = areas.flatMap(part => part.items.filter(chapterPriority))
    const missed = priorities.filter(entry => entry.status === 'incorrect').length
    const covered = priorities.filter(entry => counts.has(entry.question.id)).length
    const term = search.trim().toLowerCase()
    const matches = areas.map(part => ({ ...part, items: part.items.filter(entry => {
      const id = entry.question.id
      if (overviewFilter === 'guided' && !guidedQuestionIds?.has(id)) return false
      if (overviewFilter === 'missed' && !entry.incorrectAttempt) return false
      if (overviewFilter === 'unsubmitted' && entry.status !== 'unsubmitted') return false
      if (progressFilter === 'covered' && (!chapterPriority(entry) || !counts.has(id))) return false
      if (progressFilter === 'priority' && !chapterPriority(entry)) return false
      if (progressFilter === 'todo' && (!chapterPriority(entry) || counts.has(id))) return false
      if (progressFilter === 'reviewed' && !counts.has(id)) return false
      if (progressFilter === 'new' && counts.has(id)) return false
      return !term || [id, part.name, entry.chapter.title, tagLabel(entry.recurringConceptId)]
        .some(label => label.toLowerCase().includes(term))
    }) })).filter(part => part.items.length)
    return (
      <section className="prepWorkspace reviewWorkspace" aria-label="Question browser">
        <div className="prepSurface reviewBrowserControls">
          <header className="reviewProgressHeading">
            <h3>December review · {daily.size} of {DECEMBER_ACTIVITY_TARGET} activities</h3>
            <strong>{Math.round(100 * daily.size / DECEMBER_ACTIVITY_TARGET)}%</strong>
            <progress aria-label="December activities answered" value={daily.size} max={DECEMBER_ACTIVITY_TARGET} />
            <p>{daily.size - delayed} Open answers including repeats + {delayed} delayed lab checks.</p>
            <p><strong>{counts.size} distinct questions reviewed</strong> in Today and the browser · {covered} chapter priorities + {counts.size - covered} other questions</p>
          </header>
          <div className="reviewPriority">
            <div>
              <strong>{priorities.length} chapter priorities out of {allIds.size.toLocaleString('en-US')} Open questions</strong>
              <p>{missed} still missed + {priorities.length - missed} unsubmitted. The daily plan selects from this list and revisits past mistakes.</p>
            </div>
            <div className="reviewLegend" role="group" aria-label="Chapter priority">
              {([['covered', 'Reviewed', covered], ['todo', 'Unreviewed', priorities.length - covered]] as const).map(([selected, label, n]) => {
                return <button type="button" key={selected} aria-pressed={progressFilter === selected} onClick={() => {
                  setOverviewFilter('all')
                  setSearch('')
                  setProgressFilter(progressFilter === selected ? 'all' : selected)
                }}><span className="reviewMarker" data-mark={selected === 'covered' ? 'done' : 'todo'} />{n} {label.toLowerCase()}</button>
              })}
            </div>
          </div>
          <div className="reviewBrowserFilters">
            <input type="search" aria-label="Find questions" placeholder="Question ID, area or topic" value={search} onChange={event => setSearch(event.target.value)} />
            <div className="reviewTypeFilters" role="group" aria-label="Question type">
              {reviewFilters.filter(({ id }) => id !== 'guided' || guidedQuestionIds?.size).map(({ id, label }) => (
                <button key={id} type="button" aria-pressed={overviewFilter === id} onClick={() => setOverviewFilter(id)}>{label}</button>
              ))}
            </div>
            <select aria-label="Review status" value={progressFilter} onChange={event => setProgressFilter(event.target.value)}>
              <option value="all">Any review count</option>
              <option value="priority">Chapter priority</option>
              <option value="todo">Priority · unreviewed</option>
              <option value="covered">Priority · reviewed</option>
              <option value="new">Never reviewed</option>
              <option value="reviewed">Reviewed</option>
            </select>
            <button type="button" className="secondaryAction compact" onClick={() => {
              setFullBank(false)
              setFilter('all')
              setTopic('all')
              setPosition(0)
              setShowReviewed(false)
              setOverview(false)
            }}>Browse by topic</button>
          </div>
          <small className="decemberPlanTotals">Green means reviewed. Amber marks chapter priorities still to review. Gray marks other questions. A manual ✓ is a device bookmark.</small>
          <nav className="reviewAreaLinks" aria-label="Jump to area">
            {matches.map(part => <a key={part.id} href={'#area-' + part.id}>{part.name} · {part.items.length}</a>)}
          </nav>
          {!matches.length && <p role="status">No Open questions match these filters.</p>}
        </div>
        {matches.map(part => {
          const groups = new Map<string, ReviewItem[]>()
          for (const entry of part.items) {
            const title = tagLabel(entry.recurringConceptId)
            const group = groups.get(title) ?? []
            group.push(entry)
            groups.set(title, group)
          }
          return (
            <section key={part.id} className="prepSurface reviewArea" aria-labelledby={'area-' + part.id}>
              <header className="decemberPlanHeader">
                <h3 id={'area-' + part.id}>{part.name}</h3>
                <span>{part.items.filter(entry => counts.has(entry.question.id)).length} / {part.items.length} reviewed</span>
              </header>
              {[...groups].map(([title, entries]) => (
                <div className="reviewTopic" key={title}>
                  <h4>{title}</h4>
                  <div className="reviewIdGrid">
                    {entries.map(entry => {
                      const id = entry.question.id
                      const count = counts.get(id) ?? 0
                      const flagged = guidedCards?.[id]?.status === 'flagged' || guidedCards?.[id]?.keyAudit?.disposition === 'flagged'
                      const mark = count ? 'done' : chapterPriority(entry) ? 'todo' : 'other'
                      return <button key={id} id={'overview-' + id} type="button" data-reviewed={count > 0} data-mark={mark} onClick={() => {
                        lastOpened.current = id
                        selectArea(part.id)
                        setFullBank(true)
                        setFilter('all')
                        setTopic('all')
                        setShowReviewed(true)
                        setPosition(areas.find(group => group.id === part.id)!.items.indexOf(entry))
                        moveFocus.current = true
                        setOverview(false)
                      }}>
                        <strong>{id}{reviewed.includes(reviewKey(entry)) && ' ✓'}</strong>
                        <span className="reviewMarkLabel"><span className="reviewMarker" data-mark={mark} />{count ? 'Reviewed ×' + count : mark === 'other' ? 'Optional' : 'Unreviewed'}</span>
                        <small data-status={entry.status}>Chapter · {entry.status === 'incorrect' ? 'Missed' : entry.status === 'corrected' ? 'Missed · corrected' : statusLabels[entry.status]}{flagged && ' · Key disputed'}</small>
                      </button>
                    })}
                  </div>
                </div>
              ))}
            </section>
          )
        })}
      </section>
    )
  }

  const otherArea = otherReviewAreas.find(({ id }) => id === area)
  const card = item && guided?.cardsById[item.question.id]
  const practiceEvents = guided?.events?.filter(event => event.questionId === card?.questionId &&
    event.localDate === guided.date && (event.eventType === 'browser_attempt' || event.eventType === 'browser_recheck')) ?? []
  const lastPractice = practiceEvents.at(-1)
  const unfinished = lastPractice?.eventType === 'browser_attempt' && !lastPractice.correct && lastPractice.selectedChoiceIds
    ? { correct: false, selectedChoiceIds: lastPractice.selectedChoiceIds } : undefined
  const isReviewed = item ? reviewed.includes(reviewKey(item)) : false
  const recurringConcept = item?.recurringConceptId ? tagLabel(item.recurringConceptId) : undefined
  const readingIds = item ? [...new Set([...item.question.explanation.readMore, ...item.question.conceptIds])] : []
  const reading = readingIds.flatMap((id) => {
    const target = guideDocuments.get(id)
    return target ? [{ title: target.document.title, href: guideHref(target.chapterId, id) }] : []
  })
  if (item && !reading.length) {
    const essentials = item.chapter.studyGuide?.essentials
    if (essentials?.markdown.trim()) {
      reading.push({ title: essentials.title, href: guideHref(item.chapter.id, essentials.id) })
    }
  }

  return (
    <section className="prepWorkspace reviewWorkspace" aria-label="Question browser">
      {storageError && <p className="prepNotice" role="alert">Your browser could not save review progress. Progress will last until you leave this view.</p>}
      <section className="prepSurface reviewBrowserControls" aria-label="Browse questions">
        <div className="reviewBrowserAreas">
          <button className="secondaryAction compact" type="button" onClick={() => setOverview(true)}><ArrowLeft size={15} /> Overview</button>
          <h3 id="december-review-title">Focus areas</h3>
          <div className="reviewFocusAreas" role="group" aria-labelledby="december-review-title">
            {decemberReviewAreas.map(({ id, name }) => (
              <button key={id} aria-pressed={area === id} onClick={() => selectArea(id)} type="button">{name}</button>
            ))}
          </div>
          <select aria-label="Other review areas" value={otherArea?.id ?? ''} onChange={(event) => {
            const nextArea = otherReviewAreas.find(({ id }) => id === event.target.value)
            if (nextArea) selectArea(nextArea.id)
          }}>
            <option value="" disabled>Other areas</option>
            {otherReviewAreas.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>
        <div className="reviewFilters reviewBrowserFilters">
          <div className="reviewTypeFilters" role="group" aria-label="Question type">
            {reviewFilters.filter(({ id }) => id !== 'guided' || guidedQuestionIds?.size).map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => { setFilter(id); setTopic('all'); setPosition(0) }}>
                {label}
              </button>
            ))}
          </div>
          {topics.length > 1 && <select aria-label="Topic" value={topic} onChange={(event) => { setTopic(event.target.value); setPosition(0) }}>
            <option value="all">All topics</option>
            {topics.map((id) => <option key={id} value={id}>{tagLabel(id)}</option>)}
          </select>}
          <label className="reviewShowReviewed">
            <input type="checkbox" checked={showReviewed} onChange={(event) => { setShowReviewed(event.target.checked); setPosition(0) }} />
            Show reviewed
          </label>
        </div>
        <div className="reviewBrowserReaderBar">
          {item && (
            <nav className="reviewNavigator" aria-label="Review question navigation">
              <label className="prepSelectLabel">
                <span>Question</span>
                <select aria-label="Question" value={index} onChange={(event) => goToQuestion(Number(event.target.value))}>
                  {[...questionGroups].map(([tagId, group]) => (
                    <optgroup key={tagId ?? ''} label={tagLabel(tagId)}>
                      {group.map(({ entry, index }) => (
                        <option key={entry.question.id} value={index}>
                          {index + 1} of {visibleQueue.length} · {entry.question.id} · {reviewed.includes(reviewKey(entry)) ? 'Reviewed' : statusLabels[entry.status]}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              <div className="prepPagination">
                <button aria-label="Previous question" className="secondaryAction compact" disabled={index <= 0} onClick={() => goToQuestion(index - 1)} type="button">
                  <ArrowLeft aria-hidden="true" size={16} /> <span>Previous</span>
                </button>
                <button aria-label="Next question" className="secondaryAction compact" disabled={index + 1 >= visibleQueue.length} onClick={() => goToQuestion(index + 1)} type="button">
                  <span>Next</span> <ArrowRight aria-hidden="true" size={16} />
                </button>
              </div>
            </nav>
          )}
          <div className="reviewBrowserProgress">
            <p role="status">{remaining.length} to review · {reviewedCount} reviewed</p>
            {unsubmittedCount > 0 && <p>{unsubmittedCount} unsubmitted in this selection</p>}
          </div>
        </div>
      </section>
      <div ref={questionReader} className="reviewReader">
        {item && guided?.pendingRecheck === item.question.id ? (
          <section className="prepSurface prepQuestion">
            <h3>{item.question.id}</h3>
            <p>Finish this question in Today to unlock its explanations.</p>
            <button className="primaryAction" type="button" onClick={guided.onResume}>Resume in Today</button>
          </section>
        ) : item ? (card && guided ? (
            <ReviewQuestionCard
              key={reviewKey(item)}
              question={item.question}
              card={card}
              concept={conceptLessonFor(card, guided.concepts)}
              labsById={guided.labsById}
              history={guided.attemptHistory[card.questionId] ?? (item.incorrectAttempt ? [item.incorrectAttempt] : [])}
              labTitles={guided.labTitles}
              needsJustification={false}
              allowReveal
              practiceId={`browser/${card.questionId}/${practiceEvents.filter(event => event.eventType === 'browser_attempt').length}`}
              savedAnswer={unfinished}
              isReviewed={isReviewed}
              onToggleReviewed={() => toggleReviewed(item)}
              handlers={{
                onOpenLab: guided.onOpenLab,
                onAttempt: attempt => guided.onPractice?.(item.question.id, attempt.correct, attempt.selectedChoiceIds),
                onRecheck: answer => guided.onRecheck?.(item.question.id, answer),
              }}
            />
          ) : (
            <ReviewQuestion
              key={reviewKey(item)}
              question={item.question}
              chapter={item.chapter}
              incorrectAttempt={item.incorrectAttempt}
              status={item.status}
              yearCount={item.yearCount}
              onAttempt={(correct, selected) => guided?.onPractice?.(item.question.id, correct, selected)}
              isReviewed={isReviewed}
              onToggleReviewed={() => toggleReviewed(item)}
              recurringConcept={recurringConcept}
              reading={reading}
            />
          )) : (
          <div className="prepSurface prepEmpty">
            {filtered.length ? <Check aria-hidden="true" size={24} /> : <ListChecks aria-hidden="true" size={24} />}
            <h3 tabIndex={-1}>{filtered.length ? 'You reviewed every question in this selection.' : 'No Open questions match this selection.'}</h3>
          </div>
        )}
      </div>
    </section>
  )
}

export function ReviewQuestion({ question, chapter, status, incorrectAttempt, yearCount = 0, isReviewed, onToggleReviewed,
  recurringConcept, reading = [], onAttempt, savedAnswer, onNext, nextLabel }: {
  question: StudyQuestion
  chapter: Pick<ChapterDetail, 'number' | 'title'>
  status: ReviewItem['status']
  incorrectAttempt?: Pick<HistoricalAttempt, 'selectedChoiceIds'>
  yearCount?: number
  isReviewed?: boolean
  onToggleReviewed?: () => void
  onAttempt?: (correct: boolean, selected: string[]) => void
  savedAnswer?: { correct: boolean; selectedChoiceIds: string[] }
  onNext?: () => void
  nextLabel?: string
  recurringConcept?: string
  reading?: { title: string; href: string }[]
}) {
  const [result, setResult] = useState<'correct' | 'incorrect' | 'revealed' | null>(savedAnswer ? savedAnswer.correct ? 'correct' : 'incorrect' : null)
  const [selectedChoiceIds, setSelectedChoiceIds] = useState<string[]>(savedAnswer?.selectedChoiceIds ?? [])
  const [visibleHintCount, setVisibleHintCount] = useState(0)
  const explanationHeading = useRef<HTMLHeadingElement>(null)
  const isMultiAnswer = !acceptsEitherChoice(question.id, question.correctChoiceIds) &&
    (question.correctChoiceIds.length > 1 || /\bselect all\b/i.test(question.promptMarkdown))
  const revealed = result !== null
  const keyLabels = question.choices
    .filter((choice) => question.correctChoiceIds.includes(choice.id))
    .map((choice) => choice.label)
  const missedLabels = question.choices
    .filter((choice) => incorrectAttempt?.selectedChoiceIds.includes(choice.id))
    .map((choice) => choice.label)

  useEffect(() => {
    if (revealed) explanationHeading.current?.focus()
  }, [revealed])

  function checkAnswer() {
    const correct = isCorrectChoiceSet(selectedChoiceIds, question.correctChoiceIds, question.id)
    setResult(correct ? 'correct' : 'incorrect')
    onAttempt?.(correct, selectedChoiceIds)
  }

  return (
    <article className="prepSurface prepQuestion">
      <header className="prepQuestionHeader">
        <div>
          <div className="prepQuestionMeta">{onNext && 'Chapter practice · '}Chapter {chapter.number} · {chapter.title}</div>
          <h3 tabIndex={-1}>{question.id}</h3>
        </div>
        <span className="prepBadge" data-tone={status === 'incorrect' ? 'amber' : status === 'corrected' ? 'green' : 'neutral'}>{statusLabels[status]}</span>
      </header>
      {recurringConcept && (
        <p className="reviewConcept"><strong>{recurringConcept}</strong>{yearCount > 1 && ` · Tagged in ${yearCount} Open exam years`}</p>
      )}
      <MarkdownContent markdown={question.promptMarkdown} />
      <fieldset className="prepChoices" disabled={revealed}>
        <legend>{isMultiAnswer ? 'Choose all that apply' : 'Choose one answer'}</legend>
        {!revealed && <p className="decemberQuestionTask">{isMultiAnswer
          ? 'Check each choice on its own. Give a reason for each box you left empty.'
          : 'What does the question ask you to find? Pick a clue that rules out the closest alternative.'}</p>}
        {question.choices.map((choice) => {
          const selected = selectedChoiceIds.includes(choice.id)
          const correct = revealed && question.correctChoiceIds.includes(choice.id)
          return (
            <label className="prepChoice" key={choice.id} data-selected={selected} data-correct={correct} data-incorrect={revealed && selected && !correct}>
              <input
                checked={selected}
                name={question.id}
                onChange={() => setSelectedChoiceIds((previous) => isMultiAnswer
                  ? (selected ? previous.filter((id) => id !== choice.id) : [...previous, choice.id])
                  : [choice.id])}
                type={isMultiAnswer ? 'checkbox' : 'radio'}
              />
              <span className="prepChoiceLetter">{choice.label}</span>
              <MarkdownContent className="prepChoiceText" markdown={choice.markdown} />
            </label>
          )
        })}
      </fieldset>
      {revealed ? (
        <section className="prepExplanation reviewExplanation" aria-label="Worked explanation">
          <h4 ref={explanationHeading} tabIndex={-1}>Worked explanation</h4>
          {result !== 'revealed' && <p className="reviewAnswerFeedback" data-correct={result === 'correct'}>{result === 'correct' ? 'Correct' : 'Incorrect'}</p>}
          <dl className="prepAnswerPair">
            {incorrectAttempt && (
              <div>
                <dt>Last incorrect answer</dt>
                <dd>{missedLabels.join(', ') || 'Unavailable'}</dd>
              </div>
            )}
            <div><dt>Answer key</dt><dd>{keyLabels.join(isMultiAnswer ? ', ' : ' or ') || 'Unavailable'}</dd></div>
          </dl>
          <MarkdownContent markdown={question.explanation.plainWords} />
          <MarkdownContent markdown={question.explanation.coreRule} />
          <MarkdownContent markdown={question.explanation.answer} />
          {question.analysis.reasoningWalkthrough.length > 0 && (
            <details open>
              <summary>Reasoning walkthrough</summary>
              <MarkdownContent markdown={question.analysis.reasoningWalkthrough.join('\n\n')} />
            </details>
          )}
          {question.analysis.optionAnalysis.length > 0 && (
            <details open>
              <summary>Answer choices explained</summary>
              <MarkdownContent markdown={question.analysis.optionAnalysis.map((line) => `- ${line}`).join('\n')} />
            </details>
          )}
          {question.analysis.tryItYourself.length > 0 && (
            <>
              <h4>Check your understanding</h4>
              <MarkdownContent markdown={question.analysis.tryItYourself.join('\n\n')} />
            </>
          )}
          {reading.length > 0 && (
            <>
              <h4>Read in the Campbell 12e study guide</h4>
              <ul>
                {reading.map(({ title, href }) => (
                  <li key={href}><a href={href} target="_blank" rel="noreferrer"><BookOpen aria-hidden="true" size={15} />{title}</a></li>
                ))}
              </ul>
            </>
          )}
          {onToggleReviewed && <button className="primaryAction" onClick={onToggleReviewed} type="button">
            {isReviewed ? 'Review again later' : 'Mark reviewed'}
          </button>}
          {onNext && <button className="primaryAction" onClick={onNext} type="button">{nextLabel}</button>}
        </section>
      ) : (
        <>
          {question.hints.slice(0, visibleHintCount).map((hint, index) => (
            <div className="reviewHint" key={index}>
              <h4>{hint.title}</h4>
              <MarkdownContent markdown={hint.body} />
            </div>
          ))}
          <div className="reviewActions">
            <button className="primaryAction" disabled={selectedChoiceIds.length === 0} onClick={checkAnswer} type="button">Check answer</button>
            {visibleHintCount < question.hints.length && (
              <button className="secondaryAction" onClick={() => setVisibleHintCount(visibleHintCount + 1)} type="button"><Lightbulb aria-hidden="true" size={16} /> Show hint</button>
            )}
            {!onNext && <button className="prepTextButton" onClick={() => setResult('revealed')} type="button">Show worked explanation</button>}
          </div>
        </>
      )}
    </article>
  )
}
