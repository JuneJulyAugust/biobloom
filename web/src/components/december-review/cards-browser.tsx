import { useMemo, useState } from 'react'

import { ReviewQuestionCard, type ReviewCardHandlers } from '@/components/december-review/review-card'
import type { DiagramSpec, ReviewCard } from '@/lib/review/content-schema'
import { questionReviewStatus } from '@/lib/review/december-inputs'
import type { HistoricalAttempt } from '@/lib/review/postgres-review'
import type { StudyQuestion } from '@/lib/study/types'

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'incorrect', label: 'Still missed' },
  { id: 'corrected', label: 'Corrected' },
  { id: 'unsubmitted', label: 'Unsubmitted' },
  { id: 'flagged', label: 'Key under review' },
] as const

type StatusFilter = typeof STATUS_FILTERS[number]['id']

const STATUS_LABELS = { incorrect: 'missed', corrected: 'corrected', unsubmitted: 'new', solved: 'solved' } as const

export function CardsBrowser({ cards, questionsById, diagramsById, attemptHistory, labTitles, onOpenLab }: {
  cards: ReviewCard[]
  questionsById: Map<string, StudyQuestion>
  diagramsById: Map<string, DiagramSpec>
  attemptHistory: Record<string, HistoricalAttempt[]>
  labTitles: Record<string, string>
  onOpenLab: (labId: string) => void
}) {
  const chapters = useMemo(() => [...new Set(cards.map((card) => card.chapterNumber))].sort((left, right) => left - right), [cards])
  const [chapter, setChapter] = useState<number | 'all'>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const visible = cards
    .filter((card) => chapter === 'all' || card.chapterNumber === chapter)
    .filter((card) => {
      if (status === 'all') return true
      if (status === 'flagged') return card.status === 'flagged'
      return questionReviewStatus(attemptHistory[card.questionId]) === status
    })
    .sort((left, right) => left.chapterNumber - right.chapterNumber || left.questionId.localeCompare(right.questionId))
  const selected = cards.find((card) => card.questionId === selectedId) ?? visible[0]
  const question = selected ? questionsById.get(selected.questionId) : undefined
  const handlers: ReviewCardHandlers = { onOpenLab }

  return (
    <div className="decemberBrowser">
      <section className="prepSurface decemberBrowserFilters">
        <label className="prepSelectLabel">
          <span>Chapter</span>
          <select value={chapter} onChange={(event) => setChapter(event.target.value === 'all' ? 'all' : Number(event.target.value))}>
            <option value="all">All chapters ({cards.length} cards)</option>
            {chapters.map((number) => (
              <option key={number} value={number}>
                Chapter {number} ({cards.filter((card) => card.chapterNumber === number).length})
              </option>
            ))}
          </select>
        </label>
        <div className="reviewTypeFilters" role="group" aria-label="Card status">
          {STATUS_FILTERS.map((filter) => (
            <button key={filter.id} type="button" aria-pressed={status === filter.id} onClick={() => setStatus(filter.id)}>{filter.label}</button>
          ))}
        </div>
        <div className="decemberCardList" role="group" aria-label={`${visible.length} cards`}>
          {visible.map((card) => {
            const cardStatus = questionReviewStatus(attemptHistory[card.questionId])
            return (
              <button
                key={card.questionId}
                type="button"
                aria-current={card.questionId === selected?.questionId}
                data-status={card.status === 'flagged' ? 'flagged' : cardStatus}
                onClick={() => setSelectedId(card.questionId)}
              >
                <strong>{card.questionId}</strong>
                <span>Ch {card.chapterNumber} · {card.status === 'flagged' ? 'key review' : STATUS_LABELS[cardStatus]}</span>
              </button>
            )
          })}
        </div>
      </section>
      {selected && question ? (
        <div className="decemberBrowserReader">
          <p className="decemberNotice">Preview: answers here are not recorded. The Today deck schedules real reviews.</p>
          <ReviewQuestionCard
            key={selected.questionId}
            question={question}
            card={selected}
            diagram={diagramsById.get(selected.diagramSpecId)}
            history={attemptHistory[selected.questionId] ?? []}
            labTitles={labTitles}
            needsJustification
            allowReveal
            handlers={handlers}
          />
        </div>
      ) : (
        <p className="prepSurface prepEmpty">No cards match this filter.</p>
      )}
    </div>
  )
}
