import { describe, expect, it } from 'vitest'

import { loadStaticStudyAppData } from '@/lib/study/static-study-content'

describe('static study content loader', () => {
  it('loads generated study app data as fresh mutable copies', () => {
    const first = loadStaticStudyAppData()
    const second = loadStaticStudyAppData()
    const originalTitle = second.chapters[0].title

    first.chapters[0].title = 'Mutated in one caller'

    expect(first.chapters).toHaveLength(56)
    expect(first.chapters[0].authoredQuestions.length).toBeGreaterThan(0)
    expect(second.chapters[0].title).toBe(originalTitle)
  })
})
