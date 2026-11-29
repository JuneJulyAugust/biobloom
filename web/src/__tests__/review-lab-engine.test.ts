import { describe, expect, it } from 'vitest'

import type { GuidedLab, LabStep } from '@/lib/review/content-schema'
import { advanceLabRun, createLabRun, evaluateLabStep } from '@/lib/review/lab-engine'

describe('Guided lab engine', () => {
  it('evaluates all nine interactive step kinds accurately', () => {
    const claimStep: LabStep = {
      id: 'claim', kind: 'claim_check', prompt: 'NK cells are lymphocytes.', relationship: 'classification',
      response: { expected: 'true' }, feedback: { correct: 'Yes.', incorrect: 'No.' },
      next: { correct: 'complete', incorrect: 'complete' }, maxRetries: 2,
    }
    expect(evaluateLabStep(claimStep, { value: 'true' }).outcome).toBe('correct')
    expect(evaluateLabStep(claimStep, { value: 'unsure' }).outcome).toBe('unsure')

    const clauseStep: LabStep = {
      id: 'clause', kind: 'clause_debug', prompt: 'Tap the false clause and pick the fix.', relationship: 'causal',
      response: {
        clauses: [
          { id: 'c1', text: 'Fluid with clotting elements enters tissue.' },
          { id: 'c2', text: 'It blocks immune cell entry.' },
        ],
        falseClauseId: 'c2',
        corrections: [
          { id: 'f1', text: 'Clotting runs in parallel without blocking recruitment.' },
          { id: 'f2', text: 'Clotting destroys all bacteria first.' },
        ],
        correctCorrectionId: 'f1',
      },
      feedback: { correct: 'Fixed.', incorrect: 'Check clause 2.' },
      next: { correct: 'complete', incorrect: 'complete' }, maxRetries: 2,
    }
    expect(evaluateLabStep(clauseStep, { falseClauseId: 'c2', correctionId: 'f1' }).outcome).toBe('correct')
    expect(evaluateLabStep(clauseStep, { falseClauseId: 'c1', correctionId: 'f1' }).outcome).toBe('incorrect')

    const classifyStep: LabStep = {
      id: 'cls', kind: 'classify', prompt: 'Assign immune branch.', relationship: 'classification',
      response: {
        bins: ['innate', 'adaptive'],
        items: [
          { id: 'b', label: 'B cell', expectedBin: 'adaptive' },
          { id: 'nk', label: 'NK cell', expectedBin: 'innate' },
        ],
      },
      feedback: { correct: 'Exact.', incorrect: 'NK cells are innate lymphocytes.' },
      next: { correct: 'complete', incorrect: 'complete' }, maxRetries: 2,
    }
    expect(evaluateLabStep(classifyStep, { assignments: { b: 'adaptive', nk: 'innate' } }).outcome).toBe('correct')
    expect(evaluateLabStep(classifyStep, { assignments: { b: 'adaptive', nk: 'adaptive' } }).outcome).toBe('incorrect')

    const routeStep: LabStep = {
      id: 'rt', kind: 'route', prompt: 'Order the route.', relationship: 'directional',
      response: { items: ['Tissue', 'Blood'], expectedOrder: ['Blood', 'Tissue'] },
      feedback: { correct: 'Right route.', incorrect: 'Start in blood.' },
      next: { correct: 'complete', incorrect: 'complete' }, maxRetries: 2,
    }
    expect(evaluateLabStep(routeStep, { order: ['Blood', 'Tissue'] }).outcome).toBe('correct')

    const chainStep: LabStep = {
      id: 'ch', kind: 'chain', prompt: 'Order electron flow.', relationship: 'mechanistic',
      response: { items: ['O2', 'Complex I', 'NADH'], expectedOrder: ['NADH', 'Complex I', 'O2'] },
      feedback: { correct: 'Right chain.', incorrect: 'Start at NADH.' },
      next: { correct: 'complete', incorrect: 'complete' }, maxRetries: 2,
    }
    expect(evaluateLabStep(chainStep, { order: ['NADH', 'Complex I', 'O2'] }).outcome).toBe('correct')

    const perturbStep: LabStep = {
      id: 'pt', kind: 'perturbation', prompt: 'Block photosystem II.', relationship: 'conditional',
      response: {
        variables: [
          { id: 'lumen', label: 'Thylakoid lumen pH', expected: 'up' },
          { id: 'stroma', label: 'Stroma pH', expected: 'down' },
        ],
      },
      feedback: { correct: 'Right direction.', incorrect: 'Proton pumping stops.' },
      next: { correct: 'complete', incorrect: 'complete' }, maxRetries: 2,
    }
    expect(evaluateLabStep(perturbStep, { predictions: { lumen: 'up', stroma: 'down' } }).outcome).toBe('correct')
    expect(evaluateLabStep(perturbStep, { predictions: { lumen: 'down', stroma: 'up' } }).outcome).toBe('incorrect')

    const hotspotStep: LabStep = {
      id: 'hs', kind: 'hotspot', prompt: 'Where do chaperones fold secretory proteins?', relationship: 'spatial',
      response: {
        options: [
          { id: 'rough-er', label: 'Rough ER lumen' },
          { id: 'golgi', label: 'Golgi apparatus' },
        ],
        correctRegionId: 'rough-er',
      },
      feedback: { correct: 'Rough ER.', incorrect: 'Golgi modifies and sorts.' },
      next: { correct: 'complete', incorrect: 'complete' }, maxRetries: 2,
    }
    expect(evaluateLabStep(hotspotStep, { regionId: 'rough-er' }).outcome).toBe('correct')

    const quantStep: LabStep = {
      id: 'qt', kind: 'quantitative', prompt: 'Given q^2 = 0.04, what is 2pq?', relationship: 'mechanistic',
      response: {
        choices: [
          { id: 'a', label: '0.32' },
          { id: 'b', label: '0.16' },
        ],
        correctChoiceId: 'a',
      },
      feedback: { correct: 'q=0.2, p=0.8, 2pq=0.32.', incorrect: 'Compute q first.' },
      next: { correct: 'complete', incorrect: 'complete' }, maxRetries: 2,
    }
    expect(evaluateLabStep(quantStep, { choiceId: 'a' }).outcome).toBe('correct')
  })

  it('branches to alternate probe on miss and completes cleanly with step history', () => {
    const lab: GuidedLab = {
      id: 'lab-demo',
      number: 1,
      version: 1,
      title: 'Demo lab',
      week: 1,
      conceptIds: ['ch43/innate'],
      linkedQuestionIds: ['2022-Q27'],
      targetTraps: ['reversed_direction'],
      estimatedMinutes: 10,
      entryStepId: 's1',
      steps: [
        {
          id: 's1', kind: 'claim_check', prompt: 'Claim 1', relationship: 'directional',
          response: { expected: 'false' },
          feedback: { correct: 'Good.', incorrect: 'Try alternate probe.' },
          next: { correct: 'complete', incorrect: 's1b' },
          maxRetries: 1,
        },
        {
          id: 's1b', kind: 'claim_check', prompt: 'Alternate probe', relationship: 'directional',
          response: { expected: 'true' },
          feedback: { correct: 'Recovered.', incorrect: 'Review diagram.' },
          next: { correct: 'complete', incorrect: 'complete' },
          maxRetries: 1,
        },
      ],
      heldOutTransferProbeIds: [],
      provenance: { generatedBy: 'test', reviewedBy: ['test'], reviewedAt: '2026-11-27' },
    }

    const start = createLabRun(lab)
    expect(start.currentStepId).toBe('s1')
    const afterMiss = advanceLabRun(lab, start, { value: 'true' })
    expect(afterMiss.lastOutcome).toBe('incorrect')
    expect(afterMiss.currentStepId).toBe('s1b')
    expect(afterMiss.completed).toBe(false)

    const afterRecovery = advanceLabRun(lab, afterMiss, { value: 'true' })
    expect(afterRecovery.completed).toBe(true)
    expect(afterRecovery.history).toHaveLength(2)
  })
})
