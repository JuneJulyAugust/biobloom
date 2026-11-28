import { ArrowLeft, ArrowRight, BookOpen, Check, Lightbulb, ListChecks } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { ReviewQuestionCard } from '@/components/december-review/review-card'
import { MarkdownContent } from '@/components/markdown-content'
import { conceptLessonFor, type ConceptCatalog, type GuidedLab, type ReviewCard } from '@/lib/review/content-schema'
import { reviewDateInEasternTime } from '@/lib/review/december-inputs'
import type { HistoricalAttempt } from '@/lib/review/postgres-review'
import { REVIEW_START_DATE } from '@/lib/review/scheduler'
import {
  decemberReviewAreas,
  openQuestionsForReview,
  otherReviewAreas,
  type ReviewArea,
} from '@/lib/study/open-question-review'
import type { ChapterDetail, QuestionAttempt } from '@/lib/study/types'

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
  const [topic, setTopic] = useState('all')
  const [position, setPosition] = useState(0)
  const questionReader = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(false)

  const includePlantUnsubmitted = reviewDateInEasternTime(new Date()) >= REVIEW_START_DATE
  const guidedCards = guided?.cardsById
  const guidedQuestionIds = useMemo(() => guidedCards ? new Set(Object.keys(guidedCards)) : undefined, [guidedCards])
  const queue = useMemo(
    () => openQuestionsForReview(chapters, attempts, newIncorrectAttempts, area, includePlantUnsubmitted, filter === 'guided' ? guidedQuestionIds : undefined),
    [chapters, attempts, newIncorrectAttempts, area, includePlantUnsubmitted, filter, guidedQuestionIds],
  )
  const matchesFilter = queue.filter((item) => filter === 'all' || filter === 'guided' || (
    filter === 'unsubmitted' ? item.status === 'unsubmitted' : item.status !== 'unsubmitted'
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
    if (!moveFocus.current) return
    moveFocus.current = false
    questionReader.current?.querySelector('h3')?.focus()
  }, [item])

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

  const otherArea = otherReviewAreas.find(({ id }) => id === area)
  const card = item && guided?.cardsById[item.question.id]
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
        {item ? (card && guided ? (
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
              isReviewed={isReviewed}
              onToggleReviewed={() => toggleReviewed(item)}
              handlers={{ onOpenLab: guided.onOpenLab }}
            />
          ) : (
            <ReviewQuestion
              key={reviewKey(item)}
              item={item}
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

function ReviewQuestion({ item, isReviewed, onToggleReviewed, recurringConcept, reading }: {
  item: ReviewItem
  isReviewed: boolean
  onToggleReviewed: () => void
  recurringConcept?: string
  reading: { title: string; href: string }[]
}) {
  const { chapter, question, status, incorrectAttempt, yearCount } = item
  const [result, setResult] = useState<'correct' | 'incorrect' | 'revealed' | null>(null)
  const [selectedChoiceIds, setSelectedChoiceIds] = useState<string[]>([])
  const [visibleHintCount, setVisibleHintCount] = useState(0)
  const explanationHeading = useRef<HTMLHeadingElement>(null)
  const isMultiAnswer = question.correctChoiceIds.length > 1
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
    const correct = selectedChoiceIds.length === question.correctChoiceIds.length &&
      question.correctChoiceIds.every((id) => selectedChoiceIds.includes(id))
    setResult(correct ? 'correct' : 'incorrect')
  }

  return (
    <article className="prepSurface prepQuestion">
      <header className="prepQuestionHeader">
        <div>
          <div className="prepQuestionMeta">Chapter {chapter.number} · {chapter.title}</div>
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
            <div><dt>Answer key</dt><dd>{keyLabels.join(', ') || 'Unavailable'}</dd></div>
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
            <details>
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
          <button className="primaryAction" onClick={onToggleReviewed} type="button">
            {isReviewed ? 'Review again later' : 'Mark reviewed'}
          </button>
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
            <button className="prepTextButton" onClick={() => setResult('revealed')} type="button">Show worked explanation</button>
          </div>
        </>
      )}
    </article>
  )
}
