import { describe, expect, it } from 'vitest'

import {
  RELATIONSHIP_KINDS,
  TRAP_TAGS,
  validateDiagramSpec,
  validateGuidedLab,
  validateReviewCard,
  validateTransferProbe,
  type DiagramSpec,
  type GuidedLab,
  type ReviewCard,
  type TransferProbe,
} from '@/lib/review/content-schema'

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
})
