import { describe, expect, it } from 'vitest'

import { gradeSelection } from '@/lib/review/grading'

describe('gradeSelection', () => {
  it('grades single-answer questions accurately', () => {
    expect(gradeSelection('single', [['b']], ['b'])).toEqual({
      isCorrect: true,
      matchedSet: ['b'],
      missingChoiceIds: [],
      extraChoiceIds: [],
      partialMatch: false,
    })

    expect(gradeSelection('single', [['b']], ['e'])).toEqual({
      isCorrect: false,
      matchedSet: null,
      missingChoiceIds: ['b'],
      extraChoiceIds: ['e'],
      partialMatch: false,
    })
  })

  it('grades select-all questions and reports exact missing and extra statements', () => {
    const omission = gradeSelection('select_all', [['a', 'c', 'd']], ['a', 'c'])
    expect(omission.isCorrect).toBe(false)
    expect(omission.missingChoiceIds).toEqual(['d'])
    expect(omission.extraChoiceIds).toEqual([])
    expect(omission.partialMatch).toBe(true)

    const extra = gradeSelection('select_all', [['a', 'c', 'd']], ['a', 'c', 'd', 'e'])
    expect(extra.isCorrect).toBe(false)
    expect(extra.missingChoiceIds).toEqual([])
    expect(extra.extraChoiceIds).toEqual(['e'])
    expect(extra.partialMatch).toBe(true)

    const exact = gradeSelection('select_all', [['a', 'c', 'd']], ['d', 'a', 'c', 'a'])
    expect(exact.isCorrect).toBe(true)
    expect(exact.matchedSet).toEqual(['a', 'c', 'd'])
  })

  it('supports OR-accepted choice sets such as 2017-Q12 (C or E)', () => {
    expect(gradeSelection('combination', [['c'], ['e']], ['c']).isCorrect).toBe(true)
    expect(gradeSelection('combination', [['c'], ['e']], ['e']).isCorrect).toBe(true)
    const wrong = gradeSelection('combination', [['c'], ['e']], ['a'])
    expect(wrong.isCorrect).toBe(false)
    expect(wrong.extraChoiceIds).toEqual(['a'])
  })
})
