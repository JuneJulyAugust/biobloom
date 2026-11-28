import { useState } from 'react'

import { ReviewDiagram } from '@/components/december-review/review-diagram'
import { RELATIONSHIP_METADATA, TRAP_LABELS, type DiagramSpec, type TransferProbe } from '@/lib/review/content-schema'

export function TransferProbeCard({ probe, diagram, labTitle, positionLabel, savedChoiceId, reviewOnly = false, onAnswer, onNext, nextLabel = 'Next question' }: {
  probe: TransferProbe
  diagram: DiagramSpec | undefined
  labTitle?: string
  positionLabel?: string
  savedChoiceId?: string
  reviewOnly?: boolean
  onAnswer?: (correct: boolean, choiceId: string) => void
  onNext?: () => void
  nextLabel?: string
}) {
  const [choiceId, setPickedId] = useState<string | null>(null)
  const pickedId = choiceId ?? savedChoiceId
  const showFeedback = Boolean(pickedId) || reviewOnly
  return (
    <article className="prepSurface prepQuestion decemberCard">
      <header className="prepQuestionHeader">
        <div>
          <div className="prepQuestionMeta">
            Delayed transfer probe{labTitle && ` · after ${labTitle}`} · {RELATIONSHIP_METADATA[probe.relationship].label}
          </div>
          <h3>New context, same relationship</h3>
        </div>
        {positionLabel && <span className="prepBadge" data-tone="neutral">{positionLabel}</span>}
      </header>
      <p className="decemberProbePrompt">{probe.prompt}</p>
      <div className="decemberChoiceList">
        {probe.choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            disabled={showFeedback}
            data-outcome={showFeedback ? (choice.correct ? 'correct' : choice.id === pickedId ? 'incorrect' : undefined) : undefined}
            onClick={() => {
              setPickedId(choice.id)
              onAnswer?.(choice.correct, choice.id)
            }}
          >
            <span>{choice.text}</span>
            {showFeedback && (choice.correct || choice.id === pickedId) && (
              <small>{choice.trap && !choice.correct ? `${TRAP_LABELS[choice.trap]}: ` : ''}{choice.explanation}</small>
            )}
          </button>
        ))}
      </div>
      {showFeedback && (
        <section className="decemberFeedback">
          <p className="decemberTakeaway"><strong>Takeaway</strong> {probe.takeaway}</p>
          {diagram && <ReviewDiagram spec={diagram} />}
          {onNext && <div className="reviewActions"><button className="primaryAction" onClick={onNext} type="button">{nextLabel}</button></div>}
        </section>
      )}
    </article>
  )
}
