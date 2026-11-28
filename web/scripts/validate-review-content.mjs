import fs from 'node:fs'
import path from 'node:path'

import { labCoverSource, validateConceptCatalog, validateGuidedLab, validateReviewCard } from '../src/lib/review/content-schema.ts'

const RELATIONSHIP_KINDS = new Set([
  'classification',
  'spatial',
  'directional',
  'temporal',
  'causal',
  'functional',
  'mechanistic',
  'conditional',
  'logical',
])

const TRAP_TAGS = new Set([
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
])

const REQUIRED_JUSTIFICATION_KINDS = [
  'proves',
  'related_not_proving',
  'true_insufficient',
  'false',
]

const PERSONAL_NAME = /\bcindy\b/i

function wordCount(text) {
  if (typeof text !== 'string') return 0
  const trimmed = text.trim()
  return trimmed ? trimmed.split(/\s+/).length : 0
}

function validateCard(card, diagramIds, labIds) {
  const errors = []
  const prefix = `card ${card.questionId ?? '?'}`
  if (!card.questionId) errors.push(`${prefix}: missing questionId`)
  if (!card.sourceQuestionHash) errors.push(`${prefix}: missing sourceQuestionHash`)
  if (!Array.isArray(card.acceptedChoiceSets) || !card.acceptedChoiceSets.length) {
    errors.push(`${prefix}: acceptedChoiceSets must be non-empty array`)
  }
  if (!diagramIds.has(card.diagramSpecId)) {
    errors.push(`${prefix}: unknown diagramSpecId ${card.diagramSpecId}`)
  }
  if (labIds && Array.isArray(card.labIds)) {
    for (const labId of card.labIds) {
      if (!labIds.has(labId)) errors.push(`${prefix}: unknown labId ${labId}`)
    }
  }
  const tw = wordCount(card.takeaway)
  if (tw === 0 || tw > 22) errors.push(`${prefix}: takeaway word count (${tw}) must be 1-22`)
  if (!card.verifySteps?.askedFor?.trim()) errors.push(`${prefix}: missing verifySteps.askedFor`)
  if (!Array.isArray(card.verifySteps?.entities) || !card.verifySteps.entities.length) {
    errors.push(`${prefix}: missing verifySteps.entities`)
  }
  if (!Array.isArray(card.options) || !card.options.length) {
    errors.push(`${prefix}: options must be non-empty`)
    return errors
  }

  const keyUnion = new Set((card.acceptedChoiceSets ?? []).flat())
  const isFlagged = card.status === 'flagged' || card.keyAudit?.disposition === 'flagged'

  for (const option of card.options) {
    const optPrefix = `${prefix} opt ${option.choiceId}`
    if (!Array.isArray(option.claims) || option.claims.length < 1 || option.claims.length > 4) {
      errors.push(`${optPrefix}: must have 1-4 claims`)
      continue
    }
    const rw = wordCount(option.rowSummary)
    if (rw === 0 || rw > 26) errors.push(`${optPrefix}: rowSummary word count (${rw}) must be 1-26`)
    const claimIds = new Set()
    let hasFalse = false
    for (const claim of option.claims) {
      claimIds.add(claim.id)
      if (!claim.subject?.trim() || !claim.relation?.trim() || !claim.object?.trim()) {
        errors.push(`${optPrefix} claim ${claim.id}: subject, relation, object required`)
      }
      if (!RELATIONSHIP_KINDS.has(claim.kind)) {
        errors.push(`${optPrefix} claim ${claim.id}: invalid relationship kind ${claim.kind}`)
      }
      if (!claim.source?.trim()) {
        errors.push(`${optPrefix} claim ${claim.id}: source required`)
      }
      if (claim.truth === 'false') {
        hasFalse = true
        if (!claim.correction?.trim()) errors.push(`${optPrefix} claim ${claim.id}: false claim needs correction`)
        if (!TRAP_TAGS.has(claim.trap)) errors.push(`${optPrefix} claim ${claim.id}: false claim needs valid trap`)
      } else if (claim.truth === 'true_with_condition') {
        if (!claim.condition?.trim()) errors.push(`${optPrefix} claim ${claim.id}: true_with_condition needs condition`)
      } else if (claim.truth !== 'true') {
        errors.push(`${optPrefix} claim ${claim.id}: invalid truth ${claim.truth}`)
      }
    }
    if (!claimIds.has(option.decisiveClaimId)) {
      errors.push(`${optPrefix}: decisiveClaimId ${option.decisiveClaimId} not in claims`)
    }
    if (!isFlagged) {
      if (Boolean(option.isKeyChoice) !== keyUnion.has(option.choiceId)) {
        errors.push(`${optPrefix}: isKeyChoice (${option.isKeyChoice}) mismatch with acceptedChoiceSets`)
      }
      const expectedTruth = card.polarity === 'positive' ? option.isKeyChoice : !option.isKeyChoice
      if (option.statementTruth !== expectedTruth && card.keyAudit?.disposition !== 'intended_answer_with_caveat') {
        errors.push(`${optPrefix}: statementTruth (${option.statementTruth}) conflicts with polarity ${card.polarity} and isKeyChoice ${option.isKeyChoice}`)
      }
      if (!option.statementTruth && !hasFalse) {
        errors.push(`${optPrefix}: false statement must have at least one false claim`)
      }
      if (!option.isKeyChoice && option.trap && !TRAP_TAGS.has(option.trap)) {
        errors.push(`${optPrefix}: invalid trap ${option.trap}`)
      }
    }
  }

  const jChoices = card.justification?.choices ?? []
  const jKinds = new Set(jChoices.map((c) => c.kind))
  if (jChoices.length !== 4 || !REQUIRED_JUSTIFICATION_KINDS.every((k) => jKinds.has(k))) {
    errors.push(`${prefix}: justification must have exactly 4 choices covering all 4 kinds`)
  }
  if (PERSONAL_NAME.test(JSON.stringify(card))) {
    errors.push(`${prefix}: personal learner name found in generic content`)
  }
  return errors
}

function validateLab(lab, diagramIds) {
  const errors = []
  const prefix = `lab ${lab.id ?? '?'}`
  if (!lab.id || !lab.title) errors.push(`${prefix}: id and title required`)
  if (!Array.isArray(lab.steps) || lab.steps.length < 8) {
    errors.push(`${prefix}: must have at least 8 steps (has ${lab.steps?.length ?? 0})`)
  }
  const stepsById = new Map((lab.steps ?? []).map((s) => [s.id, s]))
  if (!stepsById.has(lab.entryStepId)) errors.push(`${prefix}: entryStepId ${lab.entryStepId} missing`)

  for (const step of lab.steps ?? []) {
    const sp = `${prefix} step ${step.id}`
    if (!RELATIONSHIP_KINDS.has(step.relationship)) errors.push(`${sp}: invalid relationship ${step.relationship}`)
    if (step.diagramSpecId && !diagramIds.has(step.diagramSpecId)) {
      errors.push(`${sp}: unknown diagramSpecId ${step.diagramSpecId}`)
    }
    const pw = wordCount(step.prompt)
    if (pw === 0 || pw > 28) errors.push(`${sp}: prompt word count (${pw}) must be 1-28`)
    const fcw = wordCount(step.feedback?.correct)
    const fiw = wordCount(step.feedback?.incorrect)
    if (fcw === 0 || fcw > 28) errors.push(`${sp}: feedback.correct word count (${fcw}) must be 1-28`)
    if (fiw === 0 || fiw > 28) errors.push(`${sp}: feedback.incorrect word count (${fiw}) must be 1-28`)
    if (step.maxRetries < 1 || step.maxRetries > 3) errors.push(`${sp}: maxRetries must be 1-3`)
    for (const target of [step.next?.correct, step.next?.incorrect, step.next?.unsure]) {
      if (target && target !== 'complete' && !stepsById.has(target)) {
        errors.push(`${sp}: unknown next target ${target}`)
      }
    }
  }

  const visit = new Map()
  const ok = new Map()
  function dfs(id) {
    if (id === 'complete') return true
    if (visit.get(id) === 'visiting') {
      errors.push(`${prefix}: cycle at step ${id}`)
      return false
    }
    if (visit.get(id) === 'visited') return ok.get(id)
    const step = stepsById.get(id)
    if (!step) return false
    visit.set(id, 'visiting')
    const targets = [step.next.correct, step.next.incorrect, ...(step.next.unsure ? [step.next.unsure] : [])]
    let allReach = true
    for (const t of targets) {
      if (!dfs(t)) allReach = false
    }
    visit.set(id, 'visited')
    ok.set(id, allReach)
    return allReach
  }
  if (stepsById.has(lab.entryStepId)) {
    if (!dfs(lab.entryStepId)) errors.push(`${prefix}: not all paths reach complete`)
  }
  if (PERSONAL_NAME.test(JSON.stringify(lab))) {
    errors.push(`${prefix}: personal learner name found`)
  }
  return errors
}

function validateTransferProbe(probe, diagramIds) {
  const errors = []
  const prefix = `probe ${probe.id ?? '?'}`
  if (!probe.id) errors.push(`${prefix}: missing id`)
  if (!RELATIONSHIP_KINDS.has(probe.relationship)) errors.push(`${prefix}: invalid relationship`)
  if (probe.diagramSpecId && !diagramIds.has(probe.diagramSpecId)) {
    errors.push(`${prefix}: unknown diagramSpecId ${probe.diagramSpecId}`)
  }
  if (!Array.isArray(probe.choices) || probe.choices.filter((c) => c.correct).length !== 1) {
    errors.push(`${prefix}: must have exactly 1 correct choice`)
  }
  const tw = wordCount(probe.takeaway)
  if (tw === 0 || tw > 26) errors.push(`${prefix}: takeaway word count (${tw}) must be 1-26`)
  if (PERSONAL_NAME.test(JSON.stringify(probe))) {
    errors.push(`${prefix}: personal learner name found`)
  }
  return errors
}

const args = process.argv.slice(2)
const webRoot = path.resolve(import.meta.dirname, '..')
const diagramsPath = path.join(webRoot, 'src/content/review/diagrams.json')
const diagrams = JSON.parse(fs.readFileSync(diagramsPath, 'utf8'))
const diagramIds = new Set(diagrams.map((d) => d.id))

const labsDir = path.join(webRoot, 'src/content/review/labs')
const knownLabIds = fs.existsSync(labsDir)
  ? new Set(
      fs
        .readdirSync(labsDir)
        .filter((f) => f.endsWith('.json'))
        .map((f) => {
          const parsed = JSON.parse(fs.readFileSync(path.join(labsDir, f), 'utf8'))
          return parsed.lab?.id ?? parsed.id
        })
        .filter(Boolean),
    )
  : null

const errors = []
const targets = args.length ? args : [path.join(webRoot, 'src/content/review')]
const catalog = JSON.parse(fs.readFileSync(path.join(webRoot, 'src/content/review/concept-lessons.json'), 'utf8'))
const cards = []

function validateFigureAsset(src, label) {
  const file = /^\/review\/[\w/-]+\.(png|svg|webp)$/.test(src) && path.join(webRoot, 'public', src.slice(1))
  if (!file || !fs.existsSync(file)) {
    errors.push(`${label}: missing or unregistered illustration ${src}`)
    return
  }

  const bytes = fs.readFileSync(file)
  const valid = src.endsWith('.webp')
    ? bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP'
    : src.endsWith('.png')
      ? bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
      : /<svg(?:\s|>)/.test(bytes.toString('utf8'))
  if (!valid) errors.push(`${label}: invalid deployed image bytes for ${src}`)
}

function collectJson(targetPath) {
  if (fs.statSync(targetPath).isDirectory()) {
    return fs.readdirSync(targetPath).flatMap((entry) => collectJson(path.join(targetPath, entry)))
  }
  return targetPath.endsWith('.json') ? [targetPath] : []
}

for (const target of targets) {
  for (const file of collectJson(path.resolve(target))) {
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'))
    const base = path.basename(file)
    if (base === 'diagrams.json') continue
    if (file.includes(`${path.sep}cards${path.sep}`)) {
      const list = Array.isArray(raw) ? raw : [raw]
      for (const card of list) {
        cards.push(card)
        errors.push(...validateCard(card, diagramIds, knownLabIds?.size ? knownLabIds : null))
        if (card.lesson) {
          errors.push(...validateReviewCard(card))
          if (card.lesson.figure) validateFigureAsset(card.lesson.figure.src, `card ${card.questionId}`)
        }
        for (const option of card.options) {
          if (option.illustration) validateFigureAsset(option.illustration.src, `card ${card.questionId} option ${option.choiceId}`)
        }
      }
    } else if (file.includes(`${path.sep}labs${path.sep}`)) {
      if (raw.lab && Array.isArray(raw.transferProbes)) {
        errors.push(...validateLab(raw.lab, diagramIds))
        if (raw.lab.practice) errors.push(...validateGuidedLab(raw.lab))
        if (args.length === 0 && !raw.lab.experiment) errors.push(`lab ${raw.lab.id}: missing an interactive experiment`)
        if (args.length === 0) {
          validateFigureAsset(labCoverSource(raw.lab.id), `lab ${raw.lab.id}`)
          for (const figure of raw.lab.figures ?? []) validateFigureAsset(figure.src, `lab ${raw.lab.id}`)
        }
        for (const p of raw.transferProbes) errors.push(...validateTransferProbe(p, diagramIds))
      } else {
        errors.push(...validateLab(raw, diagramIds))
      }
    } else if (file.includes(`${path.sep}transfer-probes`)) {
      const list = Array.isArray(raw) ? raw : [raw]
      for (const p of list) errors.push(...validateTransferProbe(p, diagramIds))
    }
  }
}

errors.push(...validateConceptCatalog(catalog, args.length === 0 ? cards : undefined))
for (const [id, lesson] of Object.entries(catalog.lessons)) validateFigureAsset(lesson.figure.src, `concept ${id}`)

if (errors.length) {
  console.error(`Validation FAILED (${errors.length} errors):`)
  for (const e of errors.slice(0, 60)) console.error(' -', e)
  if (errors.length > 60) console.error(` ... and ${errors.length - 60} more`)
  process.exit(1)
}
console.log(`Validation PASSED for ${targets.join(', ')} (${diagramIds.size} diagrams loaded)`)
