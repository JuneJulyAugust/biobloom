import { useState } from 'react'

import { ClaimChain, JustificationProbe, choiceLabels } from '@/components/december-review/claim-parts'
import {
  RELATIONSHIP_METADATA,
  TRAP_LABELS,
  type Claim,
  type JustificationKind,
  type ReviewCard,
  type ReviewResponseFormat,
} from '@/lib/review/content-schema'
import { gradeSelection } from '@/lib/review/grading'
import type { StudyQuestion } from '@/lib/study/types'

const STEP_TITLES = [
  'Understand the exact question',
  'Identify the biological entities',
  'Extract the claimed relationships',
  'Verify every relationship',
  'Select and justify',
] as const

const FORMAT_OPTIONS: { id: ReviewResponseFormat; label: string }[] = [
  { id: 'single', label: 'One best answer' },
  { id: 'select_all', label: 'Every true statement' },
  { id: 'combination', label: 'A combination of statements' },
]

/** The option worth verifying is the first wrong pick; a correct student verifies the key instead. */
export function verifyTargetChoiceId(card: ReviewCard, pickedChoiceIds: string[]): string {
  const wrongPick = card.options.find((option) => pickedChoiceIds.includes(option.choiceId) && !option.isKeyChoice)
  return (wrongPick ?? card.options.find((option) => option.isKeyChoice) ?? card.options[0]!).choiceId
}

export function VerifyMode({ card, question, pickedChoiceIds, onVerifyClaim, onJustify }: {
  card: ReviewCard
  question: StudyQuestion
  pickedChoiceIds: string[]
  onVerifyClaim?: (claim: Claim, correct: boolean) => void
  onJustify?: (kind: JustificationKind) => void
}) {
  const [step, setStep] = useState(0)
  const target = card.options.find((option) => option.choiceId === verifyTargetChoiceId(card, pickedChoiceIds))!
  const targetLabel = choiceLabels(question, [target.choiceId])

  return (
    <section className="decemberVerify" aria-label="Verify Mode">
      <ol className="decemberVerifySteps">
        {STEP_TITLES.map((title, index) => (
          <li key={title} data-state={index < step ? 'done' : index === step ? 'active' : 'todo'}>
            <span>{index + 1}</span>{title}
          </li>
        ))}
      </ol>
      {step === 0 && <UnderstandStep card={card} onDone={() => setStep(1)} />}
      {step === 1 && <EntitiesStep entities={card.verifySteps.entities} optionLabel={targetLabel} onDone={() => setStep(2)} />}
      {step === 2 && <ExtractStep claims={target.claims} optionLabel={targetLabel} onDone={() => setStep(3)} />}
      {step === 3 && <VerifyClaimsStep claims={target.claims} optionLabel={targetLabel} onVerifyClaim={onVerifyClaim} onDone={() => setStep(4)} />}
      {step === 4 && <SelectAndJustifyStep card={card} question={question} onJustify={onJustify} />}
    </section>
  )
}

function UnderstandStep({ card, onDone }: { card: ReviewCard; onDone: () => void }) {
  const [polarity, setPolarity] = useState<ReviewCard['polarity'] | null>(null)
  const [format, setFormat] = useState<ReviewResponseFormat | null>(null)
  const answered = polarity !== null && format !== null
  const correct = polarity === card.polarity && format === card.responseFormat
  return (
    <div className="decemberVerifyBody">
      <p className="decemberStepPrompt">Before judging options: what kind of answer does the stem want?</p>
      <div className="decemberSegmented" role="group" aria-label="Stem polarity">
        <button type="button" aria-pressed={polarity === 'positive'} disabled={answered} onClick={() => setPolarity('positive')}>Find the true statement</button>
        <button type="button" aria-pressed={polarity === 'negative'} disabled={answered} onClick={() => setPolarity('negative')}>Find the false one (NOT / EXCEPT)</button>
      </div>
      <div className="decemberSegmented" role="group" aria-label="Answer format">
        {FORMAT_OPTIONS.map((option) => (
          <button key={option.id} type="button" aria-pressed={format === option.id} disabled={answered} onClick={() => setFormat(option.id)}>{option.label}</button>
        ))}
      </div>
      {answered && (
        <>
          <p className="decemberStepFeedback" data-outcome={correct ? 'correct' : 'incorrect'}>
            {correct ? 'Right reading. ' : 'Reread the stem. '}It asks: {card.verifySteps.askedFor}
          </p>
          <button className="primaryAction" onClick={onDone} type="button">Next step</button>
        </>
      )}
    </div>
  )
}

function EntitiesStep({ entities, optionLabel, onDone }: { entities: string[]; optionLabel: string; onDone: () => void }) {
  const [tapped, setTapped] = useState<string[]>([])
  const required = Math.min(2, entities.length)
  return (
    <div className="decemberVerifyBody">
      <p className="decemberStepPrompt">Tap the entities that option {optionLabel} and the stem connect. Name them before judging.</p>
      <div className="decemberChips">
        {entities.map((entity) => (
          <button
            key={entity}
            type="button"
            aria-pressed={tapped.includes(entity)}
            onClick={() => setTapped((previous) => previous.includes(entity) ? previous.filter((item) => item !== entity) : [...previous, entity])}
          >
            {entity}
          </button>
        ))}
      </div>
      <button className="primaryAction" disabled={tapped.length < required} onClick={onDone} type="button">Next step</button>
    </div>
  )
}

function ExtractStep({ claims, optionLabel, onDone }: { claims: Claim[]; optionLabel: string; onDone: () => void }) {
  const [revealed, setRevealed] = useState(1)
  return (
    <div className="decemberVerifyBody">
      <p className="decemberStepPrompt">Option {optionLabel} is a chain of claims. Read one link at a time.</p>
      <ol className="decemberClaimChain">
        {claims.slice(0, revealed).map((claim) => (
          <li key={claim.id} data-truth="unknown">
            <span className="decemberClaimText">{claim.subject} <em>{claim.relation}</em> {claim.object}</span>
            <span className="decemberClaimKind">{RELATIONSHIP_METADATA[claim.kind].label}</span>
          </li>
        ))}
      </ol>
      {revealed < claims.length ? (
        <button className="secondaryAction" onClick={() => setRevealed(revealed + 1)} type="button">Show next link</button>
      ) : (
        <button className="primaryAction" onClick={onDone} type="button">Verify these links</button>
      )}
    </div>
  )
}

function VerifyClaimsStep({ claims, optionLabel, onVerifyClaim, onDone }: {
  claims: Claim[]
  optionLabel: string
  onVerifyClaim?: (claim: Claim, correct: boolean) => void
  onDone: () => void
}) {
  const [answers, setAnswers] = useState<Record<string, boolean>>({})
  const index = Object.keys(answers).length
  const current = claims[index]

  function judge(claim: Claim, judgedTrue: boolean) {
    const actuallyTrue = claim.truth !== 'false'
    setAnswers((previous) => ({ ...previous, [claim.id]: judgedTrue }))
    onVerifyClaim?.(claim, judgedTrue === actuallyTrue)
  }

  return (
    <div className="decemberVerifyBody">
      <p className="decemberStepPrompt">Judge each link of option {optionLabel} on its own. One false link sinks the option.</p>
      {claims.slice(0, index).map((claim) => {
        const correct = answers[claim.id] === (claim.truth !== 'false')
        return (
          <div className="decemberJudged" key={claim.id} data-outcome={correct ? 'correct' : 'incorrect'}>
            <ClaimChain claims={[claim]} />
            {claim.trap && <p><strong>{TRAP_LABELS[claim.trap]}</strong>{correct ? '. You caught it.' : '. This is the pattern to watch.'}</p>}
          </div>
        )
      })}
      {current ? (
        <div className="decemberJudgeCard">
          <p className="decemberGuiding">
            <strong>{RELATIONSHIP_METADATA[current.kind].label}</strong> · {RELATIONSHIP_METADATA[current.kind].guidingQuestion}
          </p>
          <p className="decemberClaimText">{current.subject} <em>{current.relation}</em> {current.object}</p>
          <div className="decemberSegmented" role="group" aria-label="Is this link true?">
            <button type="button" onClick={() => judge(current, true)}>True</button>
            <button type="button" onClick={() => judge(current, false)}>False</button>
          </div>
        </div>
      ) : (
        <button className="primaryAction" onClick={onDone} type="button">Select and justify</button>
      )}
    </div>
  )
}

function SelectAndJustifyStep({ card, question, onJustify }: {
  card: ReviewCard
  question: StudyQuestion
  onJustify?: (kind: JustificationKind) => void
}) {
  const [selected, setSelected] = useState<string[]>([])
  const [checked, setChecked] = useState(false)
  const isMulti = card.responseFormat === 'select_all' || card.acceptedChoiceSets.some((set) => set.length > 1)
  const grade = gradeSelection(card.responseFormat, card.acceptedChoiceSets, selected)
  return (
    <div className="decemberVerifyBody">
      <p className="decemberStepPrompt">Now choose the answer the verified relationships support.</p>
      <div className="decemberSegmented" role="group" aria-label="Answer">
        {question.choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            aria-pressed={selected.includes(choice.id)}
            disabled={checked}
            onClick={() => setSelected((previous) => isMulti
              ? (previous.includes(choice.id) ? previous.filter((id) => id !== choice.id) : [...previous, choice.id])
              : [choice.id])}
          >
            {choice.label}
          </button>
        ))}
      </div>
      {!checked ? (
        <button className="primaryAction" disabled={!selected.length} onClick={() => setChecked(true)} type="button">Check</button>
      ) : (
        <>
          <p className="decemberStepFeedback" data-outcome={grade.isCorrect ? 'correct' : 'incorrect'}>
            {grade.isCorrect ? 'Supported by the verified links.' : `The verified links support ${card.acceptedChoiceSets.map((set) => choiceLabels(question, set)).join(' or ')}.`}
          </p>
          <JustificationProbe seed={`${question.id}:verify`} probe={card.justification} onAnswer={onJustify} />
        </>
      )}
    </div>
  )
}
