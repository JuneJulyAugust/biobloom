export const RELATIONSHIP_KINDS = [
  'classification',
  'spatial',
  'directional',
  'temporal',
  'causal',
  'functional',
  'mechanistic',
  'conditional',
  'logical',
] as const

export type RelationshipKind = (typeof RELATIONSHIP_KINDS)[number]

export const RELATIONSHIP_METADATA: Record<
  RelationshipKind,
  { label: string; guidingQuestion: string }
> = {
  classification: {
    label: 'Classification',
    guidingQuestion: 'What category does this entity belong to?',
  },
  spatial: {
    label: 'Spatial',
    guidingQuestion: 'Where does this event occur?',
  },
  directional: {
    label: 'Directional',
    guidingQuestion: 'Where does it start, and where does it go?',
  },
  temporal: {
    label: 'Temporal',
    guidingQuestion: 'What happens first, and what happens next?',
  },
  causal: {
    label: 'Causal',
    guidingQuestion: 'Does A actually cause B?',
  },
  functional: {
    label: 'Functional',
    guidingQuestion: 'What is the direct function of this entity?',
  },
  mechanistic: {
    label: 'Mechanistic',
    guidingQuestion: 'What are the intermediate steps?',
  },
  conditional: {
    label: 'Conditional',
    guidingQuestion: 'Under what conditions is this statement true?',
  },
  logical: {
    label: 'Logical',
    guidingQuestion: 'Does my reasoning prove the entire statement?',
  },
}

export const TRAP_TAGS = [
  'partial_truth',
  'purpose_for_mechanism',
  'wrong_category',
  'wrong_attribution',
  'skipped_step',
  'reversed_direction',
  'sign_flip',
  'wrong_condition',
  'scope_overreach',
  'polarity_slip',
] as const

export type TrapTag = (typeof TRAP_TAGS)[number]

export const TRAP_LABELS: Record<TrapTag, string> = {
  partial_truth: 'Partial-truth acceptance',
  purpose_for_mechanism: 'Purpose for mechanism',
  wrong_category: 'Wrong category',
  wrong_attribution: 'Wrong functional attribution',
  skipped_step: 'Skipped mechanistic step',
  reversed_direction: 'Reversed direction or order',
  sign_flip: 'Feedback or sign flip',
  wrong_condition: 'Wrong condition',
  scope_overreach: 'Scope overreach',
  polarity_slip: 'Polarity slip',
}

export const TACTIC_LABELS: Record<string, string> = {
  'mark-polarity-first': 'Mark polarity first; judge truth, then match stem',
  'judge-each-statement': 'Judge every statement independently',
  'read-question-first': 'Read question sentence first, then extract constraints',
  'baseline-then-perturb': 'State baseline, apply change, trace one arrow at a time',
  'draw-before-calculating': 'Draw the cross, map, or track before calculating',
  'verify-every-clause': 'Check every clause before accepting an option',
}

export type DiagramTone =
  | 'blood'
  | 'lymph'
  | 'cell'
  | 'membrane'
  | 'energy'
  | 'hormone'
  | 'plant'
  | 'gene'
  | 'ecology'
  | 'neutral'
  | 'alert'
  | 'positive'

export type DiagramKind = 'flow' | 'compare' | 'hierarchy' | 'cycle' | 'compartment' | 'feedback'

export type DiagramRegion = {
  id: string
  label: string
  sublabel?: string
  tone: DiagramTone
  badge?: string
  group?: string
  items?: string[]
}

export type DiagramArrow = {
  id: string
  from: string
  to: string
  label: string
  style?: 'solid' | 'dashed' | 'inhibit' | 'broken'
  tone?: DiagramTone
  direction?: 'forward' | 'bidirectional'
}

export type DiagramAnnotation = {
  id: string
  regionId?: string
  text: string
  tone?: DiagramTone
}

export type DiagramSpec = {
  id: string
  kind: DiagramKind
  title: string
  caption: string
  altText: string
  regions: DiagramRegion[]
  arrows: DiagramArrow[]
  annotations?: DiagramAnnotation[]
}

export type Claim = {
  id: string
  subject: string
  relation: string
  object: string
  kind: RelationshipKind
  truth: 'true' | 'false' | 'true_with_condition'
  correction?: string
  condition?: string
  trap?: TrapTag
  source: string
}

export type OptionAnalysis = {
  choiceId: string
  claims: Claim[]
  decisiveClaimId: string
  statementTruth: boolean
  isKeyChoice: boolean
  trap?: TrapTag
  rowSummary: string
  diagramFocus?: string
}

export type JustificationKind = 'proves' | 'related_not_proving' | 'true_insufficient' | 'false'

export type JustificationChoice = {
  id: string
  text: string
  kind: JustificationKind
}

export type JustificationProbe = {
  prompt: string
  choices: JustificationChoice[]
}

export type ReviewResponseFormat = 'single' | 'select_all' | 'combination'

export type KeyAuditDisposition = 'verified' | 'flagged' | 'accepts_either' | 'intended_answer_with_caveat'

export type ReviewCard = {
  questionId: string
  chapterNumber: number
  version: number
  sourceQuestionHash: string
  status: 'draft' | 'verified' | 'flagged'
  responseFormat: ReviewResponseFormat
  acceptedChoiceSets: string[][]
  keyAudit?: {
    storedKey: string[]
    disposition: KeyAuditDisposition
    note: string
  }
  polarity: 'positive' | 'negative'
  tactics: string[]
  takeaway: string
  diagramSpecId: string
  verifySteps: {
    askedFor: string
    entities: string[]
  }
  options: OptionAnalysis[]
  justification: JustificationProbe
  transferProbeIds: string[]
  labIds: string[]
  passageGroupId?: string
  provenance: {
    generatedBy: string
    reviewedBy: string[]
    reviewedAt: string
  }
}

export type TransferProbeChoice = {
  id: string
  text: string
  correct: boolean
  trap?: TrapTag
  explanation: string
}

export type TransferProbe = {
  id: string
  conceptIds: string[]
  linkedLabId?: string
  linkedQuestionIds: string[]
  prompt: string
  relationship: RelationshipKind
  diagramSpecId?: string
  choices: TransferProbeChoice[]
  takeaway: string
}

export type LabStepKind =
  | 'claim_check'
  | 'clause_debug'
  | 'justification'
  | 'classify'
  | 'route'
  | 'chain'
  | 'perturbation'
  | 'hotspot'
  | 'quantitative'

export type LabStepDiagramState = {
  highlightRegions?: string[]
  hideLabels?: string[]
  dimRegions?: string[]
}

export type ClaimCheckResponseSpec = {
  expected: 'true' | 'false'
}

export type ClauseDebugResponseSpec = {
  clauses: { id: string; text: string }[]
  falseClauseId: string
  corrections: { id: string; text: string }[]
  correctCorrectionId: string
}

export type JustificationResponseSpec = {
  choices: JustificationChoice[]
  correctChoiceId: string
}

export type ClassifyResponseSpec = {
  bins: string[]
  items: { id: string; label: string; expectedBin: string }[]
}

export type OrderResponseSpec = {
  items: string[]
  expectedOrder: string[]
}

export type PerturbationResponseSpec = {
  variables: { id: string; label: string; expected: 'up' | 'down' | 'unchanged' }[]
}

export type HotspotResponseSpec = {
  options: { id: string; label: string }[]
  correctRegionId: string
}

export type QuantitativeResponseSpec = {
  choices: { id: string; label: string }[]
  correctChoiceId: string
}

type LabStepBase = {
  id: string
  prompt: string
  relationship: RelationshipKind
  teachNote?: string
  diagramSpecId?: string
  diagramState?: LabStepDiagramState
  feedback: {
    correct: string
    incorrect: string
    unsure?: string
  }
  next: {
    correct: string
    incorrect: string
    unsure?: string
  }
  maxRetries: number
}

export type LabStep =
  | (LabStepBase & { kind: 'claim_check'; response: ClaimCheckResponseSpec })
  | (LabStepBase & { kind: 'clause_debug'; response: ClauseDebugResponseSpec })
  | (LabStepBase & { kind: 'justification'; response: JustificationResponseSpec })
  | (LabStepBase & { kind: 'classify'; response: ClassifyResponseSpec })
  | (LabStepBase & { kind: 'route'; response: OrderResponseSpec })
  | (LabStepBase & { kind: 'chain'; response: OrderResponseSpec })
  | (LabStepBase & { kind: 'perturbation'; response: PerturbationResponseSpec })
  | (LabStepBase & { kind: 'hotspot'; response: HotspotResponseSpec })
  | (LabStepBase & { kind: 'quantitative'; response: QuantitativeResponseSpec })

export type GuidedLab = {
  id: string
  version: number
  title: string
  week: 1 | 2 | 3 | 4
  conceptIds: string[]
  linkedQuestionIds: string[]
  targetTraps: TrapTag[]
  estimatedMinutes: number
  entryStepId: string
  steps: LabStep[]
  heldOutTransferProbeIds: string[]
  provenance: {
    generatedBy: string
    reviewedBy: string[]
    reviewedAt: string
  }
}

export type ReviewCorpus = {
  cards: ReviewCard[]
  labs: GuidedLab[]
  diagrams: DiagramSpec[]
  transferProbes: TransferProbe[]
}

const RELATIONSHIP_SET = new Set<string>(RELATIONSHIP_KINDS)
const TRAP_SET = new Set<string>(TRAP_TAGS)
const REQUIRED_JUSTIFICATION_KINDS: JustificationKind[] = [
  'proves',
  'related_not_proving',
  'true_insufficient',
  'false',
]
const PERSONAL_NAME_PATTERN = /\bcindy\b/i

export function wordCount(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

function checkNoPersonalName(value: unknown, label: string, errors: string[]) {
  if (PERSONAL_NAME_PATTERN.test(JSON.stringify(value))) {
    errors.push(`${label}: generic content must not contain personal learner names`)
  }
}

export function validateDiagramSpec(diagram: DiagramSpec): string[] {
  const errors: string[] = []
  if (!diagram.id.trim()) errors.push('diagram: missing id')
  if (!diagram.title.trim()) errors.push(`${diagram.id}: missing title`)
  if (!diagram.caption.trim()) errors.push(`${diagram.id}: missing caption`)
  if (!diagram.altText.trim()) errors.push(`${diagram.id}: missing altText`)
  if (!diagram.regions.length) errors.push(`${diagram.id}: must include at least one region`)

  const regionIds = new Set<string>()
  for (const region of diagram.regions) {
    if (regionIds.has(region.id)) errors.push(`${diagram.id}: duplicate region id ${region.id}`)
    regionIds.add(region.id)
    if (!region.label.trim()) errors.push(`${diagram.id}: region ${region.id} missing label`)
  }
  for (const arrow of diagram.arrows) {
    if (!regionIds.has(arrow.from)) errors.push(`${diagram.id}: arrow ${arrow.id} references unknown from ${arrow.from}`)
    if (!regionIds.has(arrow.to)) errors.push(`${diagram.id}: arrow ${arrow.id} references unknown to ${arrow.to}`)
  }
  checkNoPersonalName(diagram, `diagram ${diagram.id}`, errors)
  return errors
}

export function validateReviewCard(card: ReviewCard): string[] {
  const errors: string[] = []
  const prefix = `card ${card.questionId}`

  if (!card.questionId.trim()) errors.push('card: missing questionId')
  if (!card.sourceQuestionHash.trim()) errors.push(`${prefix}: missing sourceQuestionHash`)
  if (!card.acceptedChoiceSets.length) errors.push(`${prefix}: acceptedChoiceSets must not be empty`)
  if (!card.diagramSpecId.trim()) errors.push(`${prefix}: missing diagramSpecId`)
  if (wordCount(card.takeaway) === 0 || wordCount(card.takeaway) > 22) {
    errors.push(`${prefix}: takeaway word count (${wordCount(card.takeaway)}) must be 1-22 words`)
  }
  if (!card.verifySteps.askedFor.trim()) errors.push(`${prefix}: verifySteps.askedFor required`)
  if (!card.verifySteps.entities.length) errors.push(`${prefix}: verifySteps.entities required`)
  if (!card.options.length) errors.push(`${prefix}: options must not be empty`)

  const keyUnion = new Set(card.acceptedChoiceSets.flat())
  const isFlagged = card.status === 'flagged' || card.keyAudit?.disposition === 'flagged'

  for (const option of card.options) {
    const optPrefix = `${prefix} option ${option.choiceId}`
    if (!option.claims.length || option.claims.length > 4) {
      errors.push(`${optPrefix}: must have 1-4 claims`)
    }
    if (wordCount(option.rowSummary) === 0 || wordCount(option.rowSummary) > 26) {
      errors.push(`${optPrefix}: rowSummary word count (${wordCount(option.rowSummary)}) must be 1-26 words`)
    }
    const claimIds = new Set<string>()
    let hasFalseClaim = false

    for (const claim of option.claims) {
      claimIds.add(claim.id)
      if (!claim.subject.trim() || !claim.relation.trim() || !claim.object.trim()) {
        errors.push(`${optPrefix} claim ${claim.id}: subject, relation, and object are required`)
      }
      if (!RELATIONSHIP_SET.has(claim.kind)) {
        errors.push(`${optPrefix} claim ${claim.id}: invalid relationship kind ${claim.kind}`)
      }
      if (!claim.source.trim()) {
        errors.push(`${optPrefix} claim ${claim.id}: source is required`)
      }
      if (claim.truth === 'false') {
        hasFalseClaim = true
        if (!claim.correction?.trim()) {
          errors.push(`${optPrefix} claim ${claim.id}: false claim requires correction`)
        }
        if (!claim.trap || !TRAP_SET.has(claim.trap)) {
          errors.push(`${optPrefix} claim ${claim.id}: false claim requires valid trap`)
        }
      }
      if (claim.truth === 'true_with_condition' && !claim.condition?.trim()) {
        errors.push(`${optPrefix} claim ${claim.id}: true_with_condition requires condition`)
      }
    }

    if (!claimIds.has(option.decisiveClaimId)) {
      errors.push(`${optPrefix}: decisiveClaimId ${option.decisiveClaimId} not found in claims`)
    }
    if (!isFlagged) {
      if (option.isKeyChoice !== keyUnion.has(option.choiceId)) {
        errors.push(`${optPrefix}: isKeyChoice must match acceptedChoiceSets`)
      }
      const expectedTruth = card.polarity === 'positive' ? option.isKeyChoice : !option.isKeyChoice
      if (option.statementTruth !== expectedTruth && card.keyAudit?.disposition !== 'intended_answer_with_caveat') {
        errors.push(`${optPrefix}: statementTruth (${option.statementTruth}) conflicts with polarity ${card.polarity} and isKeyChoice ${option.isKeyChoice}`)
      }
      if (!option.statementTruth && !hasFalseClaim) {
        errors.push(`${optPrefix}: eliminated/false statement must contain at least one false claim`)
      }
      if (!option.isKeyChoice && option.trap && !TRAP_SET.has(option.trap)) {
        errors.push(`${optPrefix}: invalid trap ${option.trap}`)
      }
    }
  }

  const justKinds = new Set(card.justification.choices.map((choice) => choice.kind))
  if (card.justification.choices.length !== 4 || !REQUIRED_JUSTIFICATION_KINDS.every((kind) => justKinds.has(kind))) {
    errors.push(`${prefix}: justification probe must contain all 4 kinds (proves, related_not_proving, true_insufficient, false)`)
  }

  checkNoPersonalName(card, prefix, errors)
  return errors
}

export function validateGuidedLab(lab: GuidedLab): string[] {
  const errors: string[] = []
  const prefix = `lab ${lab.id}`

  if (!lab.id.trim()) errors.push('lab: missing id')
  if (!lab.title.trim()) errors.push(`${prefix}: missing title`)
  if (!lab.steps.length) errors.push(`${prefix}: must have steps`)
  if (!lab.targetTraps.every((trap) => TRAP_SET.has(trap))) {
    errors.push(`${prefix}: invalid targetTraps`)
  }

  const stepsById = new Map(lab.steps.map((step) => [step.id, step]))
  if (!stepsById.has(lab.entryStepId)) {
    errors.push(`${prefix}: entryStepId ${lab.entryStepId} not found in steps`)
  }

  for (const step of lab.steps) {
    const stepPrefix = `${prefix} step ${step.id}`
    if (!RELATIONSHIP_SET.has(step.relationship)) {
      errors.push(`${stepPrefix}: invalid relationship ${step.relationship}`)
    }
    if (wordCount(step.prompt) === 0 || wordCount(step.prompt) > 28) {
      errors.push(`${stepPrefix}: prompt word count (${wordCount(step.prompt)}) must be 1-28 words`)
    }
    if (wordCount(step.feedback.correct) === 0 || wordCount(step.feedback.correct) > 28) {
      errors.push(`${stepPrefix}: correct feedback word count must be 1-28 words`)
    }
    if (wordCount(step.feedback.incorrect) === 0 || wordCount(step.feedback.incorrect) > 28) {
      errors.push(`${stepPrefix}: incorrect feedback word count must be 1-28 words`)
    }
    if (step.maxRetries < 1 || step.maxRetries > 3) {
      errors.push(`${stepPrefix}: maxRetries must be 1-3`)
    }
    for (const target of [step.next.correct, step.next.incorrect, step.next.unsure]) {
      if (target && target !== 'complete' && !stepsById.has(target)) {
        errors.push(`${stepPrefix}: next target ${target} does not exist`)
      }
    }
  }

  // Verify directed graph is acyclic and every reachable node can reach 'complete'
  const visitState = new Map<string, 'visiting' | 'visited'>()
  const canReachComplete = new Map<string, boolean>()

  function dfs(stepId: string): boolean {
    if (stepId === 'complete') return true
    if (visitState.get(stepId) === 'visiting') {
      errors.push(`${prefix}: cycle detected involving step ${stepId}`)
      return false
    }
    if (visitState.get(stepId) === 'visited') {
      return canReachComplete.get(stepId) ?? false
    }
    const step = stepsById.get(stepId)
    if (!step) return false
    visitState.set(stepId, 'visiting')
    const targets = [step.next.correct, step.next.incorrect, ...(step.next.unsure ? [step.next.unsure] : [])]
    let allReach = true
    for (const target of targets) {
      if (!dfs(target)) allReach = false
    }
    visitState.set(stepId, 'visited')
    canReachComplete.set(stepId, allReach)
    return allReach
  }

  if (stepsById.has(lab.entryStepId)) {
    if (!dfs(lab.entryStepId)) {
      errors.push(`${prefix}: not all paths from ${lab.entryStepId} reach complete without cycles`)
    }
  }

  checkNoPersonalName(lab, prefix, errors)
  return errors
}

export function validateTransferProbe(probe: TransferProbe): string[] {
  const errors: string[] = []
  const prefix = `transferProbe ${probe.id}`
  if (!probe.id.trim()) errors.push('transferProbe: missing id')
  if (!RELATIONSHIP_SET.has(probe.relationship)) errors.push(`${prefix}: invalid relationship`)
  if (probe.choices.length < 2) errors.push(`${prefix}: needs at least 2 choices`)
  if (probe.choices.filter((choice) => choice.correct).length !== 1) {
    errors.push(`${prefix}: must have exactly 1 correct choice`)
  }
  if (wordCount(probe.takeaway) === 0 || wordCount(probe.takeaway) > 26) {
    errors.push(`${prefix}: takeaway must be 1-26 words`)
  }
  checkNoPersonalName(probe, prefix, errors)
  return errors
}

export function validateReviewCorpus(corpus: ReviewCorpus): string[] {
  const errors: string[] = []
  const diagramIds = new Set<string>()
  const labIds = new Set<string>()
  const probeIds = new Set<string>()
  const cardIds = new Set<string>()

  for (const diagram of corpus.diagrams) {
    if (diagramIds.has(diagram.id)) errors.push(`duplicate diagram id ${diagram.id}`)
    diagramIds.add(diagram.id)
    errors.push(...validateDiagramSpec(diagram))
  }
  for (const probe of corpus.transferProbes) {
    if (probeIds.has(probe.id)) errors.push(`duplicate transferProbe id ${probe.id}`)
    probeIds.add(probe.id)
    errors.push(...validateTransferProbe(probe))
    if (probe.diagramSpecId && !diagramIds.has(probe.diagramSpecId)) {
      errors.push(`transferProbe ${probe.id}: unknown diagramSpecId ${probe.diagramSpecId}`)
    }
  }
  for (const lab of corpus.labs) {
    if (labIds.has(lab.id)) errors.push(`duplicate lab id ${lab.id}`)
    labIds.add(lab.id)
    errors.push(...validateGuidedLab(lab))
    for (const step of lab.steps) {
      if (step.diagramSpecId && !diagramIds.has(step.diagramSpecId)) {
        errors.push(`lab ${lab.id} step ${step.id}: unknown diagramSpecId ${step.diagramSpecId}`)
      }
    }
    for (const probeId of lab.heldOutTransferProbeIds) {
      if (!probeIds.has(probeId)) {
        errors.push(`lab ${lab.id}: unknown heldOutTransferProbeId ${probeId}`)
      }
    }
  }
  for (const card of corpus.cards) {
    if (cardIds.has(card.questionId)) errors.push(`duplicate card questionId ${card.questionId}`)
    cardIds.add(card.questionId)
    errors.push(...validateReviewCard(card))
    if (!diagramIds.has(card.diagramSpecId)) {
      errors.push(`card ${card.questionId}: unknown diagramSpecId ${card.diagramSpecId}`)
    }
    for (const labId of card.labIds) {
      if (!labIds.has(labId)) errors.push(`card ${card.questionId}: unknown labId ${labId}`)
    }
    for (const probeId of card.transferProbeIds) {
      if (!probeIds.has(probeId)) errors.push(`card ${card.questionId}: unknown transferProbeId ${probeId}`)
    }
  }
  return errors
}
