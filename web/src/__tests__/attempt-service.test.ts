import { describe, expect, it } from 'vitest'

import { isCorrectChoiceSet } from '@/lib/study/postgres-actions'

describe('attempt service', () => {
  it('compares submitted choices as a set', () => {
    expect(isCorrectChoiceSet(['b', 'a'], ['a', 'b'])).toBe(true)
    expect(isCorrectChoiceSet(['a'], ['a', 'b'])).toBe(false)
    expect(isCorrectChoiceSet(['a', 'c'], ['a', 'b'])).toBe(false)
  })
})
