import type { ReviewResponseFormat } from './content-schema'

export type GradeResult = {
  isCorrect: boolean
  matchedSet: string[] | null
  missingChoiceIds: string[]
  extraChoiceIds: string[]
  partialMatch: boolean
}

function normalizeChoiceIds(choiceIds: string[]): string[] {
  return [...new Set(choiceIds.map((id) => id.trim().toLowerCase()).filter(Boolean))].sort()
}

export function gradeSelection(
  format: ReviewResponseFormat,
  acceptedChoiceSets: string[][],
  selectedChoiceIds: string[],
): GradeResult {
  const normalizedSelected = normalizeChoiceIds(selectedChoiceIds)
  const normalizedSets = acceptedChoiceSets.map(normalizeChoiceIds).filter((set) => set.length > 0)

  if (!normalizedSets.length) {
    return {
      isCorrect: false,
      matchedSet: null,
      missingChoiceIds: [],
      extraChoiceIds: normalizedSelected,
      partialMatch: false,
    }
  }

  for (const accepted of normalizedSets) {
    if (
      accepted.length === normalizedSelected.length &&
      accepted.every((choiceId, index) => choiceId === normalizedSelected[index])
    ) {
      return {
        isCorrect: true,
        matchedSet: accepted,
        missingChoiceIds: [],
        extraChoiceIds: [],
        partialMatch: false,
      }
    }
  }

  // Pick the closest accepted set by symmetric difference to give clear missing/extra feedback
  let bestMissing: string[] = []
  let bestExtra: string[] = []
  let bestDistance = Number.POSITIVE_INFINITY
  let bestOverlap = 0

  for (const accepted of normalizedSets) {
    const acceptedSet = new Set(accepted)
    const selectedSet = new Set(normalizedSelected)
    const missing = accepted.filter((choiceId) => !selectedSet.has(choiceId))
    const extra = normalizedSelected.filter((choiceId) => !acceptedSet.has(choiceId))
    const distance = missing.length + extra.length
    const overlap = normalizedSelected.filter((choiceId) => acceptedSet.has(choiceId)).length
    if (distance < bestDistance) {
      bestDistance = distance
      bestMissing = missing
      bestExtra = extra
      bestOverlap = overlap
    }
  }

  return {
    isCorrect: false,
    matchedSet: null,
    missingChoiceIds: bestMissing,
    extraChoiceIds: bestExtra,
    partialMatch: format === 'select_all' && bestOverlap > 0,
  }
}
