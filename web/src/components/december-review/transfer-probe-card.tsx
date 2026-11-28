import { useContext, useState } from 'react'

import { TransferCurriculum, TransferReason, TransferTutorLink, useTransferNotes } from './transfer-reason'
import { GuidedPractice } from './guided-practice'
import { ReviewDiagram } from '@/components/december-review/review-diagram'
import { RELATIONSHIP_METADATA, TRAP_LABELS, type DiagramSpec, type TransferProbe } from '@/lib/review/content-schema'
import { nextTransferRung, type LadderAim, type TransferAddress } from '@/lib/review/transfer-ladder'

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
  const [pending, setPending] = useState<number | null>(null)
  const setId = 'probe/' + probe.id
  const choices = probe.choices.map((choice) => choice.text)
  const pickedId = choiceId ?? savedChoiceId
  const { notes } = useTransferNotes()
  const aim: LadderAim = pickedId && !probe.choices.find((choice) => choice.id === pickedId)?.correct ? 'repair'
    : notes[setId + '#1']?.reasoning === 'I used a clue' ? 'extend' : 'confirm'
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
        {probe.choices.map((choice, index) => (
          <button
            key={choice.id}
            type="button"
            disabled={showFeedback || pending !== null}
            data-outcome={showFeedback ? (choice.correct ? 'correct' : choice.id === pickedId ? 'incorrect' : undefined) : undefined}
            onClick={() => setPending(index)}
          >
            <span>{choice.text}</span>
            {showFeedback && (choice.correct || choice.id === pickedId) && (
              <small>{choice.trap && !choice.correct ? `${TRAP_LABELS[choice.trap]}: ` : ''}{choice.explanation}</small>
            )}
          </button>
        ))}
      </div>
      {pending !== null && !showFeedback && <TransferReason setId={setId} questionNumber={1} prompt={probe.prompt} choices={choices} picked={pending} onContinue={() => {
        const choice = probe.choices[pending]
        setPickedId(choice.id)
        setPending(null)
        onAnswer?.(choice.correct, choice.id)
      }} />}
      {(pending === null || showFeedback) && <TransferTutorLink setId={setId} questionNumber={1} prompt={probe.prompt} choices={choices} firstPick={pickedId ? probe.choices.findIndex((choice) => choice.id === pickedId) : undefined} />}
      {showFeedback && (
        <section className="decemberFeedback">
          <p className="decemberTakeaway"><strong>Takeaway</strong> {probe.takeaway}</p>
          <ProbePractice key={setId} setId={setId} aim={aim} />
          {diagram && <ReviewDiagram spec={diagram} />}
          {onNext && <div className="reviewActions"><button className="primaryAction" onClick={onNext} type="button">{nextLabel}</button></div>}
        </section>
      )}
    </article>
  )
}

function ProbePractice({ setId, aim }: { setId: string; aim: LadderAim }) {
  const sets = useContext(TransferCurriculum)
  const [rung, setRung] = useState<TransferAddress>()
  const [loading, setLoading] = useState(false)
  if (!sets) return null
  const source = rung && sets.get(rung.set_id)
  const question = source && source.questions[rung!.question_number - 1]
  if (question && source && rung) return <section aria-label="Extra practice">
    <h4>Practice this distinction</h4>
    <GuidedPractice setId={rung.set_id} canonicalQuestions={source.questions} questions={[question]} maps={source.maps} />
  </section>
  return <button type="button" className="secondaryAction compact" disabled={loading} onClick={async () => {
    setLoading(true)
    const current = { set_id: setId, question_number: 1 }
    let next
    try {
      const { requestTransferRung } = await import('@/lib/review/transfer-mcp-client')
      next = await requestTransferRung(setId, current, [current], aim)
    } catch { /* An offline probe uses the same authored curriculum already loaded on the page. */ }
    setRung(next ?? nextTransferRung(sets, setId, current, [current], aim))
    setLoading(false)
  }}>{loading ? 'Finding a related question…' : 'Practice this distinction'}</button>
}
