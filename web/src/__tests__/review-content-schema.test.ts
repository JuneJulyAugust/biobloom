import { describe, expect, it } from 'vitest'
import path from 'node:path'

import {
  RELATIONSHIP_KINDS,
  TRAP_TAGS,
  validateDiagramSpec,
  validateGuidedLab,
  validateReviewCard,
  validateReviewCorpus,
  validateTransferProbe,
  type DiagramSpec,
  type GuidedLab,
  type ReviewCard,
  type TransferProbe,
} from '@/lib/review/content-schema'
import { loadReviewCorpus } from '@/lib/review/load-review-corpus'

function validDiagram(): DiagramSpec {
  return {
    id: 'immune-inflammation-route',
    kind: 'flow',
    title: 'Acute inflammation trafficking vs lymphatic drainage',
    caption: 'Circulating leukocytes leave blood into tissue; lymph drains fluid and antigen to nodes.',
    altText: 'Diagram showing neutrophils exiting blood vessels into infected tissue while lymphatics drain fluid to a lymph node.',
    regions: [
      { id: 'blood', label: 'Blood vessel', sublabel: 'Post-capillary venule', tone: 'blood' },
      { id: 'tissue', label: 'Infected tissue', sublabel: 'Complement + neutrophils', tone: 'alert' },
      { id: 'lymph', label: 'Lymphatic vessel', sublabel: 'Drains fluid + dendritic cells', tone: 'lymph' },
      { id: 'node', label: 'Lymph node', sublabel: 'Adaptive priming', tone: 'cell' },
    ],
    arrows: [
      { id: 'a1', from: 'blood', to: 'tissue', label: 'Neutrophils enter', style: 'solid', tone: 'blood' },
      { id: 'a2', from: 'tissue', to: 'lymph', label: 'Fluid + antigen leave', style: 'solid', tone: 'lymph' },
      { id: 'a3', from: 'lymph', to: 'node', label: 'Drain to node', style: 'solid', tone: 'lymph' },
    ],
  }
}

function validCard(): ReviewCard {
  return {
    questionId: '2022-Q27',
    chapterNumber: 43,
    version: 1,
    sourceQuestionHash: 'abc12345',
    status: 'verified',
    responseFormat: 'single',
    acceptedChoiceSets: [['b']],
    polarity: 'positive',
    tactics: ['verify-every-clause'],
    takeaway: 'Bacteria in tissue activate complement; C3b opsonizes microbes and the membrane attack complex lyses susceptible bacteria.',
    diagramSpecId: 'immune-inflammation-route',
    verifySteps: {
      askedFor: 'Which molecular event is most likely to occur early in a bacterial puncture wound?',
      entities: ['bacterial pathogens', 'complement proteins', 'neutrophils', 'lymphatic vessels', 'clotting factors'],
    },
    options: [
      {
        choiceId: 'a',
        claims: [
          {
            id: 'a1',
            subject: 'Puncture wound with bacteria',
            relation: 'triggers local',
            object: 'tissue inflammation',
            kind: 'causal',
            truth: 'true',
            source: 'ch43/innate-immunity',
          },
          {
            id: 'a2',
            subject: 'Circulating immune cells',
            relation: 'reach inflamed tissue through',
            object: 'lymphatic vessels',
            kind: 'directional',
            truth: 'false',
            correction: 'Circulating leukocytes leave blood vessels to enter tissue; lymphatics drain away to lymph nodes.',
            trap: 'reversed_direction',
            source: 'ch43/innate-immunity',
          },
        ],
        decisiveClaimId: 'a2',
        statementTruth: false,
        isKeyChoice: false,
        trap: 'reversed_direction',
        rowSummary: 'Directional error: circulating leukocytes enter tissue from blood vessels, not lymphatic vessels.',
        diagramFocus: 'blood',
      },
      {
        choiceId: 'b',
        claims: [
          {
            id: 'b1',
            subject: 'Bacterial surfaces',
            relation: 'activate',
            object: 'the complement system',
            kind: 'causal',
            truth: 'true',
            source: 'ch43/innate-immunity',
          },
          {
            id: 'b2',
            subject: 'Complement fragment C3b and membrane attack complex',
            relation: 'mediate',
            object: 'opsonization and bacterial lysis',
            kind: 'functional',
            truth: 'true_with_condition',
            condition: 'Membrane attack complex lysis mainly targets Gram-negative bacteria.',
            source: 'ch43/innate-immunity',
          },
        ],
        decisiveClaimId: 'b2',
        statementTruth: true,
        isKeyChoice: true,
        rowSummary: 'Complement activates on microbial surfaces, causing C3b opsonization and membrane attack complex lysis.',
        diagramFocus: 'tissue',
      },
    ],
    justification: {
      prompt: 'Which reasoning proves option B?',
      choices: [
        {
          id: 'j1',
          text: 'Bacterial surfaces activate complement; C3b coats microbes for phagocytosis and the membrane attack complex can lyse susceptible bacteria.',
          kind: 'proves',
        },
        {
          id: 'j2',
          text: 'Inflammation traps the bacteria in one spot so the infection does not spread.',
          kind: 'related_not_proving',
        },
        {
          id: 'j3',
          text: 'Complement is part of the innate immune system.',
          kind: 'true_insufficient',
        },
        {
          id: 'j4',
          text: 'Complement proteins speed up new leukocyte production in the bone marrow.',
          kind: 'false',
        },
      ],
    },
    transferProbeIds: ['tp-lymph-lipids'],
    labIds: ['lab-acute-inflammation'],
    provenance: {
      generatedBy: 'biobloom-author',
      reviewedBy: ['science-check'],
      reviewedAt: '2026-11-27',
    },
  }
}

function validLab(): GuidedLab {
  return {
    id: 'lab-acute-inflammation',
    number: 1,
    version: 1,
    title: 'Acute inflammation and immune trafficking',
    week: 1,
    conceptIds: ['ch43/innate-immunity'],
    linkedQuestionIds: ['2022-Q27'],
    targetTraps: ['partial_truth', 'purpose_for_mechanism', 'reversed_direction'],
    estimatedMinutes: 15,
    entryStepId: 's1',
    steps: [
      {
        id: 's1',
        kind: 'claim_check',
        prompt: 'Circulating neutrophils reach an inflamed wound through lymphatic vessels.',
        relationship: 'directional',
        diagramSpecId: 'immune-inflammation-route',
        diagramState: { hideLabels: ['a1'] },
        response: { expected: 'false' },
        feedback: {
          correct: 'Directional: neutrophils leave blood across post-capillary venules into tissue.',
          incorrect: 'Directional: lymphatics drain fluid away; blood vessels deliver circulating leukocytes.',
          unsure: 'Follow the vessel flow: arteries feed capillaries and venules at the wound.',
        },
        next: { correct: 's2', incorrect: 's1b', unsure: 's1b' },
        maxRetries: 2,
      },
      {
        id: 's1b',
        kind: 'route',
        prompt: 'Order the route a neutrophil takes from circulation to a skin wound.',
        relationship: 'directional',
        diagramSpecId: 'immune-inflammation-route',
        response: {
          items: ['Post-capillary venule', 'Infected tissue', 'Bloodstream'],
          expectedOrder: ['Bloodstream', 'Post-capillary venule', 'Infected tissue'],
        },
        feedback: {
          correct: 'Directional: circulating neutrophils cross venule walls directly into tissue.',
          incorrect: 'Start in circulating blood, cross the venule wall, then enter tissue.',
        },
        next: { correct: 's2', incorrect: 's2' },
        maxRetries: 2,
      },
      {
        id: 's2',
        kind: 'justification',
        prompt: 'Which reasoning proves complement helps clear bacteria in the wound?',
        relationship: 'logical',
        response: {
          choices: [
            { id: 'c1', text: 'C3b coats bacteria for phagocytes and the membrane attack complex lyses susceptible cells.', kind: 'proves' },
            { id: 'c2', text: 'Inflammation walls off the wound so bacteria stay local.', kind: 'related_not_proving' },
            { id: 'c3', text: 'Complement is an innate defense.', kind: 'true_insufficient' },
            { id: 'c4', text: 'Complement speeds bone-marrow cell division.', kind: 'false' },
          ],
          correctChoiceId: 'c1',
        },
        feedback: {
          correct: 'Logical: this directly proves opsonization and lysis.',
          incorrect: 'Check whether the sentence proves the claimed mechanism rather than a general purpose.',
        },
        next: { correct: 'complete', incorrect: 'complete' },
        maxRetries: 2,
      },
    ],
    heldOutTransferProbeIds: ['tp-lymph-lipids'],
    provenance: {
      generatedBy: 'biobloom-author',
      reviewedBy: ['science-check'],
      reviewedAt: '2026-11-27',
    },
  }
}

function validTransferProbe(): TransferProbe {
  return {
    id: 'tp-lymph-lipids',
    conceptIds: ['ch41/digestion', 'ch42/circulation'],
    linkedLabId: 'lab-acute-inflammation',
    linkedQuestionIds: ['2007-Q26', '2022-Q27'],
    prompt: 'How do absorbed long-chain dietary lipids enter systemic venous blood?',
    relationship: 'directional',
    diagramSpecId: 'immune-inflammation-route',
    choices: [
      { id: 'a', text: 'Intestinal capillaries to hepatic portal vein directly', correct: false, trap: 'reversed_direction', explanation: 'Water-soluble nutrients use the hepatic portal vein, not chylomicrons.' },
      { id: 'b', text: 'Lacteals to lymphatic vessels to thoracic duct to left subclavian vein', correct: true, explanation: 'Directional: chylomicrons travel via lymph into systemic venous blood.' },
      { id: 'c', text: 'Lymph nodes to arterial capillaries in the gut wall', correct: false, trap: 'reversed_direction', explanation: 'Lymph flows toward central veins, never back into arteries.' },
    ],
    takeaway: 'Lymphatic vessels drain chylomicrons from intestinal lacteals into the thoracic duct and subclavian vein.',
  }
}

describe('Review content schema validation', () => {
  it('defines all nine relationship kinds and ten trap tags', () => {
    expect(RELATIONSHIP_KINDS).toHaveLength(9)
    expect(TRAP_TAGS).toHaveLength(10)
  })

  it('accepts valid diagram, review card, guided lab, and transfer probe', () => {
    expect(validateDiagramSpec(validDiagram())).toEqual([])
    expect(validateReviewCard(validCard())).toEqual([])
    expect(validateGuidedLab(validLab())).toEqual([])
    expect(validateTransferProbe(validTransferProbe())).toEqual([])
  })

  it('rejects false claims missing correction or trap, and conditional claims missing condition', () => {
    const card = validCard()
    delete card.options[0]!.claims[1]!.correction
    delete card.options[0]!.claims[1]!.trap
    delete card.options[1]!.claims[1]!.condition

    const errors = validateReviewCard(card)
    expect(errors.some((error) => error.includes('correction'))).toBe(true)
    expect(errors.some((error) => error.includes('trap'))).toBe(true)
    expect(errors.some((error) => error.includes('condition'))).toBe(true)
  })

  it('rejects missing justification kinds and word-budget violations', () => {
    const card = validCard()
    card.takeaway = 'one '.repeat(25).trim()
    card.justification.choices = card.justification.choices.slice(0, 3)

    const errors = validateReviewCard(card)
    expect(errors.some((error) => error.includes('takeaway'))).toBe(true)
    expect(errors.some((error) => error.includes('justification'))).toBe(true)
  })

  it('rejects eliminated option on positive stem with no false claim', () => {
    const card = validCard()
    card.options[0]!.claims = [card.options[0]!.claims[0]!]
    card.options[0]!.decisiveClaimId = 'a1'

    const errors = validateReviewCard(card)
    expect(errors.some((error) => error.includes('eliminated'))).toBe(true)
  })

  it('rejects lab graphs with dangling steps or infinite cycles', () => {
    const lab = validLab()
    lab.steps[1]!.next = { correct: 's1', incorrect: 's1' }
    lab.steps[0]!.next = { correct: 's1b', incorrect: 's1b' }

    const errors = validateGuidedLab(lab)
    expect(errors.some((error) => error.toLowerCase().includes('cycle') || error.toLowerCase().includes('complete'))).toBe(true)

    const dangling = validLab()
    dangling.steps[0]!.next.correct = 'missing-step'
    expect(validateGuidedLab(dangling).some((error) => error.includes('missing-step'))).toBe(true)
  })

  it('rejects personalized student names inside generic content', () => {
    const card = validCard()
    card.takeaway = 'Cindy should remember complement activates on bacteria.'
    expect(validateReviewCard(card).some((error) => error.toLowerCase().includes('personal'))).toBe(true)
  })

  it('accepts the shipped curriculum and checks its cross-references', async () => {
    const corpus = await loadReviewCorpus(path.join(process.cwd(), 'src/content/review'))
    expect(validateReviewCorpus(corpus)).toEqual([])
    const diagram = corpus.diagrams[0]!
    const card = corpus.cards[0]!
    const lab = corpus.labs[0]!
    const probe = corpus.transferProbes[0]!
    corpus.diagrams.push(diagram)
    corpus.cards.push(card)
    corpus.labs.push(lab)
    corpus.transferProbes.push(probe)
    card.diagramSpecId = 'missing-diagram'
    card.labIds = ['missing-lab']
    card.transferProbeIds = ['missing-probe']
    lab.steps[0]!.diagramSpecId = 'missing-diagram'
    lab.heldOutTransferProbeIds = ['missing-probe']
    probe.diagramSpecId = 'missing-diagram'
    corpus.concepts.assignments['missing-card'] = 'missing-lesson'
    const lesson = Object.values(corpus.concepts.lessons)[0]!
    lesson.workedCase = { labId: 'missing-lab', scenarioId: 'missing-scenario' }
    expect(validateReviewCorpus(corpus)).toEqual(expect.arrayContaining([
      'concept assignment missing-card: unknown card',
      'concept assignment missing-card: unknown lesson missing-lesson',
      'duplicate diagram id ' + diagram.id,
      'duplicate card questionId ' + card.questionId,
      'duplicate lab id ' + lab.id,
      'duplicate lab number ' + lab.number,
      'duplicate transferProbe id ' + probe.id,
      'transferProbe ' + probe.id + ': unknown diagramSpecId missing-diagram',
      'lab ' + lab.id + ': unknown heldOutTransferProbeId missing-probe',
      'card ' + card.questionId + ': unknown diagramSpecId missing-diagram',
      'card ' + card.questionId + ': unknown labId missing-lab',
      'card ' + card.questionId + ': unknown transferProbeId missing-probe',
    ]))
    expect(validateReviewCorpus(corpus)).toContainEqual(expect.stringContaining('unknown worked lab case'))
    expect(validateReviewCorpus(corpus)).toContainEqual(expect.stringContaining('unknown diagramSpecId missing-diagram'))
  })

  it('identifies invalid diagrams and transfer questions before publication', () => {
    expect(validateDiagramSpec({
      ...validDiagram(), id: '', title: '', caption: '', altText: '', regions: [],
    })).toEqual(expect.arrayContaining([
      'diagram: missing id', ': missing title', ': missing caption', ': missing altText',
      ': must include at least one region',
    ]))
    const diagram = validDiagram()
    diagram.regions.push({ ...diagram.regions[0]!, label: '' })
    diagram.arrows[0]!.from = 'unknown-start'
    diagram.arrows[0]!.to = 'unknown-end'
    expect(validateDiagramSpec(diagram)).toEqual(expect.arrayContaining([
      diagram.id + ': duplicate region id blood',
      diagram.id + ': region blood missing label',
      diagram.id + ': arrow a1 references unknown from unknown-start',
      diagram.id + ': arrow a1 references unknown to unknown-end',
    ]))
    const probe: TransferProbe = {
      ...validTransferProbe(), id: '', relationship: '' as TransferProbe['relationship'],
      choices: [validTransferProbe().choices[0]!], takeaway: '',
    }
    expect(validateTransferProbe(probe)).toEqual([
      'transferProbe: missing id',
      'transferProbe : invalid relationship',
      'transferProbe : needs at least 2 choices',
      'transferProbe : must have exactly 1 correct choice',
      'transferProbe : takeaway must be 1-26 words',
    ])
  })

  it('rejects conflicting keys, missing source claims, and empty question cards', () => {
    const card = validCard()
    const option = card.options[0]!
    option.isKeyChoice = true
    option.decisiveClaimId = 'undefined'
    option.rowSummary = ''
    const claim = option.claims[0]!
    claim.kind = '' as typeof claim.kind
    claim.subject = ''
    claim.source = ''
    card.options[1]!.isKeyChoice = false
    card.options[1]!.trap = '' as never
    expect(validateReviewCard(card)).toEqual(expect.arrayContaining([
      expect.stringContaining('invalid relationship kind'),
      expect.stringContaining('subject, relation, and object are required'),
      expect.stringContaining('source is required'),
      expect.stringContaining('decisiveClaimId undefined'),
      expect.stringContaining('statementTruth'),
      expect.stringContaining('isKeyChoice must match'),
      expect.stringContaining('rowSummary word count'),
    ]))
    expect(validateReviewCard({
      ...card, questionId: '', sourceQuestionHash: '', acceptedChoiceSets: [], diagramSpecId: '',
      takeaway: '', verifySteps: { askedFor: '', entities: [] }, options: [],
    })).toEqual(expect.arrayContaining([
      'card: missing questionId',
      expect.stringContaining('missing sourceQuestionHash'),
      expect.stringContaining('acceptedChoiceSets must not be empty'),
      expect.stringContaining('missing diagramSpecId'),
      expect.stringContaining('takeaway word count'),
      expect.stringContaining('verifySteps.askedFor required'),
      expect.stringContaining('verifySteps.entities required'),
      expect.stringContaining('options must not be empty'),
    ]))
  })

  it('rejects incomplete walkthroughs, answer leaks, and missing misconception branches', async () => {
    const corpus = await loadReviewCorpus(path.join(process.cwd(), 'src/content/review'))
    const [lessonId, lesson] = Object.entries(corpus.concepts.lessons)[0]!
    lesson.title = ''
    lesson.foundations = ''
    lesson.figure.src = 'https://example.invalid/external.png'
    lesson.practice = lesson.practice.slice(0, 2)
    const [first, second] = lesson.practice
    first.hint = ''
    first.relationship = undefined
    first.mapId = 'other-map'
    const correct = first.choices[first.answerIndex]!
    correct.followUp = {
      prompt: first.prompt, choices: [{ text: 'First', feedback: 'Reason' }, { text: 'Second', feedback: 'Reason' }],
      answerIndex: 0,
    }
    const distractor = first.choices.find((_, index) => index !== first.answerIndex)!
    distractor.followUp = {
      ...correct.followUp, choices: [{ ...correct.followUp.choices[0]!, followUp: correct.followUp }, correct.followUp.choices[1]!],
    } as typeof distractor.followUp
    second.prompt = first.prompt
    for (const choice of second.choices) delete choice.followUp
    lesson.figureCheck = undefined as never
    expect(validateReviewCorpus(corpus)).toEqual(expect.arrayContaining([
      'concept ' + lessonId + ': missing title or concepts',
      'concept ' + lessonId + ': missing figure check',
      'concept ' + lessonId + ': unknown practice map other-map',
      expect.stringContaining('illustration needs a local asset'),
      expect.stringContaining('guided practice needs 5–10 questions'),
      expect.stringContaining('missing hint'),
      expect.stringContaining('needs a valid relationship kind'),
      expect.stringContaining('duplicate prompt'),
      expect.stringContaining('the correct choice cannot start a follow-up'),
      expect.stringContaining('follow-up must ask a different question'),
      expect.stringContaining('follow-up choices must end the branch'),
      expect.stringContaining('missing a misconception follow-up'),
    ]))
  })

  it('rejects inconsistent lab scenarios, invalid citations, and missing reference cells', async () => {
    const corpus = await loadReviewCorpus(path.join(process.cwd(), 'src/content/review'))
    const lab = corpus.labs.find(lab => lab.experiment && lab.figures?.length)!
    const experiment = lab.experiment!
    experiment.goal = ''
    experiment.concepts[0]!.explanation = ''
    const first = experiment.scenarios[0]!
    const second = experiment.scenarios[1]!
    second.id = first.id
    first.prediction = undefined as never
    first.frames = first.frames.slice(0, 2)
    first.revisitSteps = ['missing-stage']
    lab.practice![0].reviewsSteps = ['missing-practice-step']
    lab.number = 0
    lab.title = ''
    lab.entryStepId = 'missing-step'
    lab.figures![0]!.scenarioId = 'missing-scenario'
    lab.referenceTables = [{ title: 'Transport', headers: ['From', 'To'], rows: [['One cell']] }]
    lab.sources = [{ label: 'Book', url: 'http://example.invalid' }]
    lab.targetTraps = ['invalid' as never]
    const step = lab.steps[0]!
    step.relationship = '' as never
    step.prompt = ''
    step.feedback.correct = ''
    step.feedback.incorrect = ''
    step.maxRetries = 4
    expect(validateGuidedLab(lab)).toEqual(expect.arrayContaining([
      expect.stringContaining('positive lab number'),
      expect.stringContaining('missing title'),
      expect.stringContaining('unknown figure scenario'),
      expect.stringContaining('complete rows'),
      expect.stringContaining('invalid source citation'),
      expect.stringContaining('invalid targetTraps'),
      expect.stringContaining('entryStepId missing-step'),
      expect.stringContaining('an experiment needs a goal'),
      expect.stringContaining('missing explained concepts'),
      expect.stringContaining('unique id'),
      expect.stringContaining('missing prediction'),
      expect.stringContaining('needs at least three explained model frames'),
      expect.stringContaining('unknown challenge missing-stage'),
      expect.stringContaining('practice question 1: unknown challenge missing-practice-step'),
      expect.stringContaining('invalid relationship'),
      expect.stringContaining('prompt word count'),
      expect.stringContaining('correct feedback word count'),
      expect.stringContaining('incorrect feedback word count'),
      expect.stringContaining('maxRetries must be 1-3'),
    ]))
  })
})
