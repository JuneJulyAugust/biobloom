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
  illustration?: ReviewIllustration
}

export type ReviewIllustration = {
  src: string
  alt: string
  caption: string
  source: { label: string; url?: string; provided?: true }
}

export type ChoiceQuestion = {
  prompt: string
  hint?: string
  mapId?: string
  choices: { text: string; feedback?: string }[]
  answerIndex: number
}

export type GuidedQuestion = Omit<ChoiceQuestion, 'choices' | 'hint'> & {
  hint: string
  relationship?: RelationshipKind
  reviewsChoices?: string[]
  reviewsQuestionId?: string
  choices: (ChoiceQuestion['choices'][number] & { followUp?: ChoiceQuestion })[]
}

type ConceptNode = {
  label: string
  detail: string
  association?: 'Innate' | 'Adaptive'
}

export type ConceptMap = { id: string; title: string; takeaway: string } & (
  | { layout: 'sequence' | 'comparison' | 'signal'; nodes: ConceptNode[] }
  | { layout: 'hierarchy'; root: ConceptNode; nodes: (ConceptNode & { members?: ConceptNode[] })[] }
)

export type ConceptLesson = {
  title: string
  foundations: string
  figure: ReviewIllustration
  figureCheck: ChoiceQuestion
  workedCase?: { labId: string; scenarioId: string }
  map: ConceptMap
  practice: GuidedQuestion[]
}

export type ConceptCatalog = {
  lessons: Record<string, ConceptLesson>
  assignments: Record<string, string>
}

export function conceptLessonFor(card: Pick<ReviewCard, 'questionId' | 'diagramSpecId'>, catalog: ConceptCatalog): ConceptLesson | undefined {
  return catalog.lessons[catalog.assignments[card.questionId] ?? card.diagramSpecId]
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
  lesson?: {
    foundations: string
    conclusion: string
    examTrap: string
    textbook: string
    figure?: ReviewIllustration
    additionalMaps?: ConceptMap[]
    practice: GuidedQuestion[]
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

const LAB_MODEL_EFFECTS = ['observe', 'move', 'signal', 'bind', 'split', 'rise', 'fall', 'block', 'pore'] as const

export type LabModelEffect = (typeof LAB_MODEL_EFFECTS)[number]

export type LabScenario = {
  id: string
  label: string
  setup: string
  prediction: ChoiceQuestion
  frames: { title: string; explanation: string; effect: LabModelEffect; labels: [string, string, string] }[]
  takeaway: string
  visual?: string
  revisitSteps?: string[]
}

export type LabExperiment = {
  goal: string
  concepts: { title: string; explanation: string }[]
  scenarios: LabScenario[]
}

export type GuidedLab = {
  id: string
  number: number
  version: number
  title: string
  week: 1 | 2 | 3 | 4
  conceptIds: string[]
  linkedQuestionIds: string[]
  targetTraps: TrapTag[]
  estimatedMinutes: number
  entryStepId: string
  steps: LabStep[]
  introduction?: string
  supplemental?: boolean
  figures?: (ReviewIllustration & { scenarioId?: string })[]
  referenceTables?: { title: string; headers: string[]; rows: string[][]; workedExample?: boolean }[]
  sources?: { label: string; url?: string }[]
  experiment?: LabExperiment
  model?: ConceptMap
  practice?: (GuidedQuestion & { reviewsSteps?: string[] })[]
  heldOutTransferProbeIds: string[]
  provenance: {
    generatedBy: string
    reviewedBy: string[]
    reviewedAt: string
  }
}

export function labTitleWithNumber(lab: Pick<GuidedLab, 'number' | 'title'>): string {
  return lab.number ? `Lab ${String(lab.number).padStart(2, '0')} · ${lab.title}` : lab.title
}

export function labCoverSource(labId: string): string {
  return `/review/labs/${labId}.webp`
}

export type ReviewCorpus = {
  cards: ReviewCard[]
  labs: GuidedLab[]
  diagrams: DiagramSpec[]
  transferProbes: TransferProbe[]
  concepts: ConceptCatalog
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

function validateChoiceQuestion(question: ChoiceQuestion, prefix: string, errors: string[]) {
  const choices = question.choices
  if (!question.prompt?.trim() || !Array.isArray(choices) || choices.length < 2 || choices.length > 3 ||
    !Number.isInteger(question.answerIndex) || !choices[question.answerIndex]?.feedback?.trim() ||
    choices.some((choice) => !choice.text?.trim()) ||
    new Set(choices.map((choice) => choice.text?.trim().replace(/\s+/g, ' '))).size !== choices.length) {
    errors.push(`${prefix}: needs a prompt, 2–3 distinct choices, and an explanation for the correct choice`)
  }
}

function validateGuidedPractice(questions: GuidedQuestion[], prefix: string, errors: string[], forReview = false) {
  if (forReview ? questions.length < 5 || questions.length > 10 : questions.length < 3) {
    errors.push(`${prefix}: guided practice needs ${forReview ? '5–10' : 'at least three'} questions`)
  }
  const prompts = new Set<string>()
  for (const [index, question] of questions.entries()) {
    const questionPrefix = `${prefix}, practice question ${index + 1}`
    const prompt = question.prompt?.trim()
    validateChoiceQuestion(question, questionPrefix, errors)
    if (!question.hint?.trim()) errors.push(`${questionPrefix}: missing hint`)
    if ((forReview || question.relationship) && !RELATIONSHIP_SET.has(question.relationship ?? '')) {
      errors.push(`${questionPrefix}: needs a valid relationship kind`)
    }
    if (prompt && prompts.has(prompt)) errors.push(`${questionPrefix}: duplicate prompt`)
    if (prompt) prompts.add(prompt)
    for (const [choiceIndex, choice] of (Array.isArray(question.choices) ? question.choices : []).entries()) {
      const choicePrefix = `${questionPrefix}, choice ${choiceIndex + 1}`
      if (choiceIndex === question.answerIndex) {
        if (choice.followUp) errors.push(`${choicePrefix}: the correct choice cannot start a follow-up`)
      } else if (choice.followUp) {
        validateChoiceQuestion(choice.followUp, `${choicePrefix} follow-up`, errors)
        if (choice.followUp.prompt?.trim() === prompt) errors.push(`${choicePrefix}: follow-up must ask a different question`)
        if (choice.followUp.choices?.some((option) => 'followUp' in option)) errors.push(`${choicePrefix}: follow-up choices must end the branch`)
      } else {
        errors.push(`${choicePrefix}: missing a misconception follow-up`)
      }
    }
  }
}

function validateConceptMap(map: ConceptMap | undefined, prefix: string, errors: string[]) {
  if (!map?.id.trim() || !map.title.trim() || !map.takeaway.trim() || map.nodes.length < 2) {
    errors.push(`${prefix}: needs a concept diagram with at least two labeled nodes`)
    return
  }
  const nodes = map.layout === 'hierarchy'
    ? [map.root, ...map.nodes.flatMap((node) => [node, ...node.members ?? []])]
    : map.nodes
  if (nodes.some((node) => !node?.label.trim() || !node.detail.trim()) ||
    new Set(map.nodes.map((node) => node.label)).size !== map.nodes.length ||
    ((map.layout === 'hierarchy' || map.layout === 'signal') && map.nodes.length !== 3)) {
    errors.push(`${prefix}: invalid concept diagram nodes`)
  }
}

function validatePracticeMapReferences(questions: GuidedQuestion[], mapIds: Set<string>, prefix: string, errors: string[]) {
  for (const question of questions) {
    for (const entry of [question, ...(question.choices ?? []).flatMap((choice) => choice.followUp ?? [])]) {
      if (entry.mapId && !mapIds.has(entry.mapId)) errors.push(`${prefix}: unknown practice map ${entry.mapId}`)
    }
  }
}

export function isCampbellTextbookFigure(src: string) {
  return /^\/review\/textbooks\/campbell\/page_\d{4}_fig_\d+\.webp$/.test(src)
}

function validateIllustration(figure: ReviewIllustration, prefix: string, errors: string[]) {
  const isTextbookFigure = isCampbellTextbookFigure(figure.src)
  const isLocalFigure = /^\/review\/[\w/-]+\.(png|svg|webp)$/.test(figure.src)
  if (!isLocalFigure || !figure.alt.trim() || !figure.caption.trim() ||
    !figure.source.label.trim() || (((!isTextbookFigure && !figure.source.provided) || figure.source.url) && !figure.source.url?.startsWith('https://'))) {
    errors.push(`${prefix}: illustration needs a local asset, accessible description, caption, and source`)
  }
}

export function validateConceptCatalog(catalog: ConceptCatalog, cards?: ReviewCard[]): string[] {
  const errors: string[] = []
  const cardIds = cards && new Set(cards.map((card) => card.questionId))
  for (const [id, lesson] of Object.entries(catalog.lessons)) {
    const prefix = `concept ${id}`
    if (!lesson.title.trim() || !lesson.foundations.trim()) errors.push(`${prefix}: missing title or concepts`)
    validateConceptMap(lesson.map, prefix, errors)
    validateIllustration(lesson.figure, prefix, errors)
    if (lesson.figureCheck) {
      validateChoiceQuestion(lesson.figureCheck, prefix + ' figure check', errors)
      if (lesson.figureCheck.choices.some((choice) => !choice.feedback?.trim())) errors.push(prefix + ': missing figure choice feedback')
    } else errors.push(prefix + ': missing figure check')
    validateGuidedPractice(lesson.practice, prefix, errors, true)
    if (cards) {
      for (const question of lesson.practice) {
        if (!question.reviewsQuestionId) continue
        const target = cards.find(card => card.questionId === question.reviewsQuestionId)
        if (!target || target.lesson?.practice || conceptLessonFor(target, catalog) !== lesson) {
          errors.push(`${prefix}: transfer question cannot reach ${question.reviewsQuestionId}`)
        }
      }
    }
    if (lesson.map) validatePracticeMapReferences(lesson.practice, new Set([lesson.map.id]), prefix, errors)
    checkNoPersonalName(lesson, prefix, errors)
  }
  for (const [cardId, lessonId] of Object.entries(catalog.assignments)) {
    if (cardIds && !cardIds.has(cardId)) errors.push(`concept assignment ${cardId}: unknown card`)
    if (!Object.hasOwn(catalog.lessons, lessonId)) errors.push(`concept assignment ${cardId}: unknown lesson ${lessonId}`)
  }
  for (const card of cards ?? []) {
    const concept = conceptLessonFor(card, catalog)
    if (!concept) errors.push(`card ${card.questionId}: missing concept lesson`)
    if (card.lesson) {
      const maps = [concept?.map, ...card.lesson.additionalMaps ?? []].flatMap((map) => map ? [map.id] : [])
      const mapIds = new Set(maps)
      if (mapIds.size !== maps.length) errors.push(`card ${card.questionId}: duplicate concept maps`)
      validatePracticeMapReferences(card.lesson.practice, mapIds, `card ${card.questionId}`, errors)
    }
  }
  return errors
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
  if (card.lesson) {
    validateGuidedPractice(card.lesson.practice, prefix, errors, true)
    if (card.lesson.figure) validateIllustration(card.lesson.figure, prefix, errors)
    for (const map of card.lesson.additionalMaps ?? []) validateConceptMap(map, prefix, errors)
    for (const question of card.lesson.practice) {
      for (const choiceId of question.reviewsChoices ?? []) {
        if (!card.options.some((option) => option.choiceId === choiceId && !option.isKeyChoice)) {
          errors.push(`${prefix}: practice priority must refer to a distractor, got ${choiceId}`)
        }
      }
    }
  }

  const keyUnion = new Set(card.acceptedChoiceSets.flat())
  const isFlagged = card.status === 'flagged' || card.keyAudit?.disposition === 'flagged'

  for (const option of card.options) {
    const optPrefix = `${prefix} option ${option.choiceId}`
    if (card.lesson && !option.illustration) errors.push(`${optPrefix}: illustrated lesson requires a figure`)
    if (option.illustration) validateIllustration(option.illustration, optPrefix, errors)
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
  if (!Number.isSafeInteger(lab.number) || lab.number < 1) errors.push(`${prefix}: needs a positive lab number`)
  if (!lab.title.trim()) errors.push(`${prefix}: missing title`)
  if (!lab.steps.length) errors.push(`${prefix}: must have steps`)
  if (lab.model) validateConceptMap(lab.model, prefix, errors)
  for (const figure of lab.figures ?? []) {
    validateIllustration(figure, prefix, errors)
    if (figure.scenarioId && !lab.experiment?.scenarios.some((scenario) => scenario.id === figure.scenarioId)) {
      errors.push(`${prefix}: unknown figure scenario ${figure.scenarioId}`)
    }
  }
  for (const table of lab.referenceTables ?? []) {
    if (!table.title.trim() || table.headers.length < 2 || table.headers.some(header => !header.trim()) ||
      !table.rows.length || table.rows.some(row => row.length !== table.headers.length || row.some(cell => !cell.trim()))) {
      errors.push(`${prefix}: each reference table needs a title, column headings and complete rows`)
    }
  }
  for (const source of lab.sources ?? []) {
    if (!source.label.trim() || (source.url !== undefined && !source.url.startsWith('https://'))) errors.push(`${prefix}: invalid source citation`)
  }
  if (lab.practice) {
    validateGuidedPractice(lab.practice, prefix, errors)
    validatePracticeMapReferences(lab.practice, new Set(lab.model ? [lab.model.id] : []), prefix, errors)
  }
  if (!lab.targetTraps.every((trap) => TRAP_SET.has(trap))) {
    errors.push(`${prefix}: invalid targetTraps`)
  }

  const stepsById = new Map(lab.steps.map((step) => [step.id, step]))
  for (const [index, question] of (lab.practice ?? []).entries()) {
    for (const id of question.reviewsSteps ?? []) {
      if (!stepsById.has(id)) errors.push(`${prefix}, practice question ${index + 1}: unknown challenge ${id}`)
    }
  }
  if (!stepsById.has(lab.entryStepId)) {
    errors.push(`${prefix}: entryStepId ${lab.entryStepId} not found in steps`)
  }

  if (lab.experiment) {
    const { goal, concepts, scenarios } = lab.experiment
    if (!goal?.trim() || !Array.isArray(scenarios) || scenarios.length < 2) {
      errors.push(`${prefix}: an experiment needs a goal and at least two scenarios to compare`)
    }
    if (!Array.isArray(concepts) || !concepts.length || concepts.some((concept) => !concept.title?.trim() || !concept.explanation?.trim())) {
      errors.push(`${prefix}: missing explained concepts`)
    }
    const scenarioIds = new Set<string>()
    for (const scenario of Array.isArray(scenarios) ? scenarios : []) {
      const scenarioPrefix = `${prefix} scenario ${scenario.id}`
      if (!scenario.id?.trim() || scenarioIds.has(scenario.id) || !scenario.label?.trim() || !scenario.setup?.trim() || !scenario.takeaway?.trim()) {
        errors.push(`${scenarioPrefix}: needs a unique id, label, setup, and takeaway`)
      }
      scenarioIds.add(scenario.id)
      if (!scenario.prediction) errors.push(`${scenarioPrefix}: missing prediction`)
      else validateChoiceQuestion(scenario.prediction, scenarioPrefix, errors)
      if (!Array.isArray(scenario.frames) || scenario.frames.length < 3 || scenario.frames.some((frame) =>
        !frame.title?.trim() || !frame.explanation?.trim() || !LAB_MODEL_EFFECTS.includes(frame.effect) ||
        !Array.isArray(frame.labels) || frame.labels.length !== 3 || frame.labels.some((label) => typeof label !== 'string' || !label.trim()))) {
        errors.push(`${scenarioPrefix}: needs at least three explained model frames with named parts and valid effects`)
      }
      for (const stepId of scenario.revisitSteps ?? []) {
        if (!stepsById.has(stepId)) errors.push(`${scenarioPrefix}: unknown challenge ${stepId}`)
      }
    }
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
  const errors = validateConceptCatalog(corpus.concepts, corpus.cards)
  const diagramIds = new Set<string>()
  const labIds = new Set<string>()
  const labNumbers = new Set<number>()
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
    if (labNumbers.has(lab.number)) errors.push(`duplicate lab number ${lab.number}`)
    labNumbers.add(lab.number)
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
  for (const [id, { workedCase }] of Object.entries(corpus.concepts.lessons)) {
    if (workedCase && !corpus.labs.find((lab) => lab.id === workedCase.labId)?.experiment?.scenarios.some((s) => s.id === workedCase.scenarioId)) {
      errors.push('concept ' + id + ': unknown worked lab case')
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
