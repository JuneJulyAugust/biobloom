import type { GuidedLab, LabStep } from './content-schema'

export type LabStepUserResponse =
  | { value: 'true' | 'false' | 'unsure' }
  | { falseClauseId: string; correctionId: string }
  | { choiceId: string }
  | { assignments: Record<string, string> }
  | { order: string[] }
  | { predictions: Record<string, 'up' | 'down' | 'unchanged'> }
  | { regionId: string }

export type LabStepEvaluation = {
  outcome: 'correct' | 'incorrect' | 'unsure'
  feedback: string
}

export type LabStepRecord = {
  stepId: string
  relationship: LabStep['relationship']
  outcome: 'correct' | 'incorrect' | 'unsure'
  attemptsOnStep: number
  response?: LabStepUserResponse
}

export type LabRunState = {
  restart?: number
  labId: string
  currentStepId: string | 'complete'
  attemptsOnCurrentStep: number
  lastOutcome: 'correct' | 'incorrect' | 'unsure' | null
  lastFeedback: string | null
  completed: boolean
  history: LabStepRecord[]
}

export function evaluateLabStep(step: LabStep, response: LabStepUserResponse): LabStepEvaluation {
  switch (step.kind) {
    case 'claim_check': {
      const value = 'value' in response ? response.value : 'unsure'
      if (value === 'unsure') {
        return { outcome: 'unsure', feedback: step.feedback.unsure ?? step.feedback.incorrect }
      }
      const correct = value === step.response.expected
      return {
        outcome: correct ? 'correct' : 'incorrect',
        feedback: correct ? step.feedback.correct : step.feedback.incorrect,
      }
    }
    case 'clause_debug': {
      const correct =
        'falseClauseId' in response &&
        response.falseClauseId === step.response.falseClauseId &&
        response.correctionId === step.response.correctCorrectionId
      return {
        outcome: correct ? 'correct' : 'incorrect',
        feedback: correct ? step.feedback.correct : step.feedback.incorrect,
      }
    }
    case 'justification':
    case 'quantitative': {
      const correct = 'choiceId' in response && response.choiceId === step.response.correctChoiceId
      return {
        outcome: correct ? 'correct' : 'incorrect',
        feedback: correct ? step.feedback.correct : step.feedback.incorrect,
      }
    }
    case 'classify': {
      const assignments = 'assignments' in response ? response.assignments : {}
      const correct = step.response.items.every(
        (item) => assignments[item.id] === item.expectedBin,
      )
      return {
        outcome: correct ? 'correct' : 'incorrect',
        feedback: correct ? step.feedback.correct : step.feedback.incorrect,
      }
    }
    case 'route':
    case 'chain': {
      const order = 'order' in response ? response.order : []
      const correct =
        order.length === step.response.expectedOrder.length &&
        step.response.expectedOrder.every((item, index) => order[index] === item)
      return {
        outcome: correct ? 'correct' : 'incorrect',
        feedback: correct ? step.feedback.correct : step.feedback.incorrect,
      }
    }
    case 'perturbation': {
      const predictions = 'predictions' in response ? response.predictions : {}
      const correct = step.response.variables.every(
        (variable) => predictions[variable.id] === variable.expected,
      )
      return {
        outcome: correct ? 'correct' : 'incorrect',
        feedback: correct ? step.feedback.correct : step.feedback.incorrect,
      }
    }
    case 'hotspot': {
      const correct = 'regionId' in response && response.regionId === step.response.correctRegionId
      return {
        outcome: correct ? 'correct' : 'incorrect',
        feedback: correct ? step.feedback.correct : step.feedback.incorrect,
      }
    }
  }
}

export function createLabRun(lab: GuidedLab): LabRunState {
  return {
    labId: lab.id,
    currentStepId: lab.entryStepId,
    attemptsOnCurrentStep: 0,
    lastOutcome: null,
    lastFeedback: null,
    completed: false,
    history: [],
  }
}

export function advanceLabRun(
  lab: GuidedLab,
  run: LabRunState,
  response: LabStepUserResponse,
): LabRunState {
  if (run.completed || run.currentStepId === 'complete') {
    return run
  }

  const step = lab.steps.find((candidate) => candidate.id === run.currentStepId)
  if (!step) {
    return { ...run, currentStepId: 'complete', completed: true }
  }

  const evaluation = evaluateLabStep(step, response)
  const attemptsOnStep = run.attemptsOnCurrentStep + 1
  const record: LabStepRecord = {
    stepId: step.id,
    relationship: step.relationship,
    outcome: evaluation.outcome,
    attemptsOnStep,
    response,
  }

  // Allow retry on the same step if incorrect and retries remain, otherwise branch
  if (evaluation.outcome === 'incorrect' && attemptsOnStep < step.maxRetries) {
    return {
      ...run,
      attemptsOnCurrentStep: attemptsOnStep,
      lastOutcome: evaluation.outcome,
      lastFeedback: evaluation.feedback,
      history: [...run.history, record],
    }
  }

  const nextStepId =
    evaluation.outcome === 'correct'
      ? step.next.correct
      : evaluation.outcome === 'unsure'
        ? (step.next.unsure ?? step.next.incorrect)
        : step.next.incorrect

  return {
    ...run,
    currentStepId: nextStepId,
    attemptsOnCurrentStep: 0,
    lastOutcome: evaluation.outcome,
    lastFeedback: evaluation.feedback,
    completed: nextStepId === 'complete',
    history: [...run.history, record],
  }
}
