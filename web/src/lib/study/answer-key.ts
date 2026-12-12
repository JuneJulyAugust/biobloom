// The audited key for 2017-Q12 accepts either of two mutually exclusive combinations.
export function acceptsEitherChoice(questionId: string, key: string[]) {
  return questionId === '2017-Q12' && key.length === 2 && key.includes('c') && key.includes('e')
}

export function isCorrectChoiceSet(selected: string[], key: string[], questionId = '') {
  if (acceptsEitherChoice(questionId, key)) return selected.length === 1 && key.includes(selected[0]!)
  return selected.length > 0 && selected.length === key.length && new Set(selected).size === selected.length &&
    key.every(id => selected.includes(id))
}

// The mock player loads independently of the guided lessons. The corpus audit checks this small index.
export const disputedMockKeys = new Set([
  '2014-Q22', '2015-Q02', '2016-Q09', '2018-Q29', '2020-Q30', '2023-Q23', '2023-Q25',
  '2023-Q27', '2023-Q31', '2023-Q35', '2023-Q41', '2024-Q26', '2024-Q27', '2024-Q34',
])
