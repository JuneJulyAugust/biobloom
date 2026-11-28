import { useState } from 'react'

import { ReviewDiagram } from '@/components/december-review/review-diagram'
import { RELATIONSHIP_METADATA, TRAP_LABELS, type DiagramSpec, type TransferProbe } from '@/lib/review/content-schema'

export function TransferProbeCard({ probe, diagram, labTitle, positionLabel, onAnswer, onNext }: {
  probe: TransferProbe
  diagram: DiagramSpec | undefined
  labTitle?: string
  positionLabel?: string
  onAnswer?: (correct: boolean, choiceId: string) => void
  onNext?: () => void
}) {
  const [pickedId, setPickedId] = useState<string | null>(null)
  const picked = probe.choices.find((choice) => choice.id === pickedId)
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
            disabled={picked !== undefined}
            data-outcome={picked ? (choice.correct ? 'correct' : choice.id === pickedId ? 'incorrect' : undefined) : undefined}
            onClick={() => {
              setPickedId(choice.id)
              onAnswer?.(choice.correct, choice.id)
            }}
          >
            <span>{choice.text}</span>
            {picked && (choice.correct || choice.id === pickedId) && (
              <small>{choice.trap && !choice.correct ? `${TRAP_LABELS[choice.trap]}: ` : ''}{choice.explanation}</small>
            )}
          </button>
        ))}
      </div>
      {picked && (
        <section className="decemberFeedback">
          <p className="decemberTakeaway"><strong>Takeaway</strong> {probe.takeaway}</p>
          {diagram && <ReviewDiagram spec={diagram} />}
          {onNext && <div className="reviewActions"><button className="primaryAction" onClick={onNext} type="button">Next</button></div>}
        </section>
      )}
    </article>
  )
}
