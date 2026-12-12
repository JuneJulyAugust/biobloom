import { useState } from 'react'

import {
  RELATIONSHIP_METADATA,
  type Claim,
  type JustificationChoice,
  type JustificationKind,
  type JustificationProbe as JustificationProbeSpec,
} from '@/lib/review/content-schema'
import type { StudyQuestion } from '@/lib/study/types'

const JUSTIFICATION_LABELS: Record<JustificationKind, string> = {
  proves: 'Proves the answer',
  related_not_proving: 'Related, but does not prove it',
  true_insufficient: 'True, but not enough',
  false: 'False statement',
}

const TRUTH_GLYPHS: Record<Claim['truth'], string> = { true: '✓', false: '✗', true_with_condition: '◐' }

export function choiceLabels(question: StudyQuestion, choiceIds: string[]): string {
  return question.choices.filter((choice) => choiceIds.includes(choice.id)).map((choice) => choice.label).join('+') || '—'
}

function stableHash(text: string): number {
  let hash = 0
  for (const character of text) hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  return hash
}

/** Deterministic order per question so the proving reason is not always first. */
export function orderedJustificationChoices(seed: string, choices: JustificationChoice[]): JustificationChoice[] {
  const result = [...choices]
  for (let i = result.length - 1; i > 0; i--) {
    const j = stableHash(`${i}:${seed}`) % (i + 1)
    const previous = result[i]
    result[i] = result[j]
    result[j] = previous
  }
  return result
}

export function ClaimChain({ claims, decisiveClaimId }: { claims: Claim[]; decisiveClaimId?: string }) {
  return (
    <ol className="decemberClaimChain">
      {claims.map((claim) => (
        <li key={claim.id} data-truth={claim.truth} data-decisive={claim.id === decisiveClaimId}>
          <span className="decemberClaimText">
            {claim.subject} <em>{claim.relation}</em> {claim.object}
          </span>
          <span className="decemberClaimVerdict" aria-label={claim.truth.replaceAll('_', ' ')}>{TRUTH_GLYPHS[claim.truth]}</span>
          <span className="decemberClaimKind">{RELATIONSHIP_METADATA[claim.kind].label}</span>
          {claim.truth === 'false' && claim.correction && <span className="decemberClaimCorrection">{claim.correction}</span>}
          {claim.truth === 'true_with_condition' && claim.condition && <span className="decemberClaimCorrection">Only if: {claim.condition}</span>}
        </li>
      ))}
    </ol>
  )
}

export function JustificationProbe({ seed, probe, onAnswer }: {
  seed: string
  probe: JustificationProbeSpec
  onAnswer?: (kind: JustificationKind) => void
}) {
  const [pickedId, setPickedId] = useState<string | null>(null)
  const picked = probe.choices.find((choice) => choice.id === pickedId)
  return (
    <section className="decemberProbe" aria-label="Justification check">
      <h5>{probe.prompt}</h5>
      <div className="decemberProbeChoices">
        {orderedJustificationChoices(seed, probe.choices).map((choice) => (
          <button
            key={choice.id}
            type="button"
            className="decemberProbeChoice"
            disabled={picked !== undefined}
            data-kind={picked ? choice.kind : undefined}
            data-picked={choice.id === pickedId}
            onClick={() => {
              setPickedId(choice.id)
              onAnswer?.(choice.kind)
            }}
          >
            <span>{choice.text}</span>
            {picked && <small>{JUSTIFICATION_LABELS[choice.kind]}</small>}
          </button>
        ))}
      </div>
      {picked && (
        <p className="decemberStepFeedback" data-outcome={picked.kind === 'proves' ? 'correct' : 'incorrect'}>
          {picked.kind === 'proves'
            ? 'Yes. This reason proves the answer.'
            : `${JUSTIFICATION_LABELS[picked.kind]}. ${probe.choices.find(choice => choice.kind === 'proves')?.text}`}
        </p>
      )}
    </section>
  )
}
