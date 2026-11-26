import { ArrowLeft, ArrowRight, BookOpen, Check, Lightbulb, ListChecks } from 'lucide-react'
import { useMemo, useState } from 'react'

import { MarkdownContent } from '@/components/markdown-content'
import {
  allChapters,
  allFocusAreas,
  openQuestionsForReview,
} from '@/lib/study/open-question-review'
import { studyParts } from '@/lib/study/study-parts'
import type { ChapterDetail, QuestionAttempt } from '@/lib/study/types'

type ReviewProps = {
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
}

const reviewFilters = [
  { id: 'all', label: 'All' },
  { id: 'missed', label: 'Missed' },
  { id: 'unsubmitted', label: 'Unsubmitted' },
] as const

function reviewKey(item: ReviewItem) {
  const miss = item.incorrectAttempt
  return miss
    ? `${item.question.id}:${miss.id}:${miss.attemptNumber}`
    : `${item.question.id}:unsubmitted`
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
  chapters, attempts, newIncorrectAttempts, guideHref, studentId,
}: ReviewProps) {
  const storageKey = `biobloom.reviewedOpenQuestions.${studentId}`
  const [reviewed, setReviewed] = useState(() => readReviewed(storageKey))
  const [storageError, setStorageError] = useState(false)
  const [area, setArea] = useState(allFocusAreas)
  const [filter, setFilter] = useState<typeof reviewFilters[number]['id']>('all')
  const [showReviewed, setShowReviewed] = useState(false)
  const [position, setPosition] = useState(0)

  const queue = useMemo(
    () => openQuestionsForReview(chapters, attempts, newIncorrectAttempts, area),
    [chapters, attempts, newIncorrectAttempts, area],
  )
  const filtered = queue.filter((item) => filter === 'all' || (
    filter === 'unsubmitted' ? item.status === 'unsubmitted' : item.status !== 'unsubmitted'
  ))
  const remaining = filtered.filter((item) => !reviewed.includes(reviewKey(item)))
  const unsubmittedCount = remaining.filter((item) => item.status === 'unsubmitted').length
  const reviewedCount = filtered.length - remaining.length
  const visibleQueue = showReviewed ? filtered : remaining
  const index = Math.min(position, visibleQueue.length - 1)
  const item = visibleQueue[index]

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
    setReviewed(next)
    setPosition(index)
  }

  const recurringConcept = item?.recurringConceptId ? concepts.get(item.recurringConceptId) : undefined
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
    <section className="prepWorkspace" aria-labelledby="open-review-title">
      <header className="prepHero">
        <div>
          <h2 id="open-review-title">Review Open questions</h2>
          <p>Revisit misses and practice questions you’ve yet to submit. Topics tested in more exam years rise to the top.</p>
        </div>
        <span className="prepIcon"><ListChecks aria-hidden="true" size={26} /></span>
      </header>
      {storageError && <p className="prepNotice" role="alert">Your browser could not save review progress. Progress will last until you leave this view.</p>}
      <div className="prepSplit">
        <aside className="prepSurface prepRail" aria-label="Review queue">
          <h3>Review queue</h3>
          <label className="prepSelectLabel">
            Review area
            <select value={area} onChange={(event) => { setArea(event.target.value); setPosition(0) }}>
              {[allFocusAreas, ...studyParts.map((part) => part.name), allChapters].map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <div className="reviewTypeFilters" role="group" aria-label="Question type">
            {reviewFilters.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => { setFilter(id); setPosition(0) }}>
                {label}
              </button>
            ))}
          </div>
          <div className="reviewProgress">
            <p role="status">{remaining.length} to review · {reviewedCount} reviewed</p>
            <progress aria-label="Review progress" max={Math.max(filtered.length, 1)} value={reviewedCount} />
            {unsubmittedCount > 0 && <p>{unsubmittedCount} unsubmitted in this selection</p>}
          </div>
          <label className="reviewShowReviewed">
            <input type="checkbox" checked={showReviewed} onChange={(event) => { setShowReviewed(event.target.checked); setPosition(0) }} />
            Show reviewed questions
          </label>
          {item && (
            <label className="prepSelectLabel">
              Question
              <select value={index} onChange={(event) => setPosition(Number(event.target.value))}>
                {visibleQueue.map((entry, entryIndex) => (
                  <option key={entry.question.id} value={entryIndex}>
                    {entryIndex + 1} of {visibleQueue.length} · {entry.question.id} · {statusLabels[entry.status]}
                  </option>
                ))}
              </select>
            </label>
          )}
        </aside>
        {item ? (
          <ReviewQuestion
            key={reviewKey(item)}
            item={item}
            isReviewed={reviewed.includes(reviewKey(item))}
            onToggleReviewed={() => toggleReviewed(item)}
            recurringConcept={recurringConcept}
            reading={reading}
            position={index + 1}
            total={visibleQueue.length}
            onPrevious={index > 0 ? () => setPosition(index - 1) : undefined}
            onNext={index + 1 < visibleQueue.length ? () => setPosition(index + 1) : undefined}
          />
        ) : (
          <div className="prepSurface prepEmpty">
            {filtered.length ? <Check aria-hidden="true" size={24} /> : <ListChecks aria-hidden="true" size={24} />}
            <p>{filtered.length ? 'You reviewed every question in this selection.' : 'No Open questions match this selection.'}</p>
          </div>
        )}
      </div>
    </section>
  )
}

function ReviewQuestion({ item, isReviewed, onToggleReviewed, recurringConcept, reading, position, total, onPrevious, onNext }: {
  item: ReviewItem
  isReviewed: boolean
  onToggleReviewed: () => void
  recurringConcept?: string
  reading: { title: string; href: string }[]
  position: number
  total: number
  onPrevious?: () => void
  onNext?: () => void
}) {
  const { chapter, question, status, incorrectAttempt, yearCount } = item
  const [revealed, setRevealed] = useState(false)
  const [visibleHintCount, setVisibleHintCount] = useState(0)
  const keyLabels = question.choices
    .filter((choice) => question.correctChoiceIds.includes(choice.id))
    .map((choice) => choice.label)
  const missedLabels = question.choices
    .filter((choice) => incorrectAttempt?.selectedChoiceIds.includes(choice.id))
    .map((choice) => choice.label)

  return (
    <article className="prepSurface prepQuestion">
      <header className="prepQuestionHeader">
        <div>
          <div className="prepQuestionMeta">Chapter {chapter.number} · {chapter.title}</div>
          <h3>{question.id}</h3>
        </div>
        <span className="prepBadge" data-tone={status === 'incorrect' ? 'amber' : status === 'corrected' ? 'green' : 'neutral'}>{statusLabels[status]}</span>
      </header>
      {recurringConcept && yearCount > 1 && (
        <p className="reviewConcept"><strong>{recurringConcept}</strong> was tagged in {yearCount} Open exam years in this review bank.</p>
      )}
      <MarkdownContent markdown={question.promptMarkdown} />
      <ul className="prepChoicesReadOnly">
        {question.choices.map((choice) => (
          <li className="prepChoice" key={choice.id} data-correct={revealed && question.correctChoiceIds.includes(choice.id)}>
            <span className="prepChoiceLetter">{choice.label}</span>
            <MarkdownContent className="prepChoiceText" markdown={choice.markdown} />
          </li>
        ))}
      </ul>
      {revealed ? (
        <section className="prepExplanation reviewExplanation" aria-label="Worked explanation">
          <h4>Worked explanation</h4>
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
            {visibleHintCount < question.hints.length && (
              <button className="secondaryAction" onClick={() => setVisibleHintCount(visibleHintCount + 1)} type="button"><Lightbulb aria-hidden="true" size={16} /> Show hint</button>
            )}
            <button className="primaryAction" onClick={() => setRevealed(true)} type="button">Show worked explanation</button>
          </div>
        </>
      )}
      <nav className="prepQuestionFooter" aria-label="Review question navigation">
        <span className="prepMuted">{position} of {total}</span>
        <div className="prepPagination">
          <button className="secondaryAction compact" disabled={!onPrevious} onClick={onPrevious} type="button"><ArrowLeft aria-hidden="true" size={16} /> Previous</button>
          <button className="secondaryAction compact" disabled={!onNext} onClick={onNext} type="button">Next <ArrowRight aria-hidden="true" size={16} /></button>
        </div>
      </nav>
    </article>
  )
}
