import { describe, expect, it } from 'vitest'

import {
  estimateJsonBytes,
  formatBytes,
  summarizeDatabaseUsage,
} from '../../scripts/lib/database-egress-measure.mjs'

describe('database egress measurement helpers', () => {
  it('reports the static-content database read reduction', () => {
    const summary = summarizeDatabaseUsage({
      legacyQueryCount: 7,
      legacyRows: {
        chapters: [{ id: 'ch05', title: 'Large Molecules' }],
        questions: [{ id: 'ch05-AQ001', prompt_markdown: 'A'.repeat(1000) }],
      },
      optimizedQueryCount: 3,
      optimizedRows: {
        chapters: [{ id: 'ch05' }],
        questions: [{ id: 'ch05-AQ001' }],
        attempts: [{ id: 1, question_id: 'ch05-AQ001', selected_choice_ids: ['a'] }],
      },
    })

    expect(summary.legacyQueryCount).toBe(7)
    expect(summary.optimizedQueryCount).toBe(3)
    expect(summary.savedBytes).toBeGreaterThan(0)
    expect(summary.reductionPercent).toBeGreaterThan(50)
  })

  it('uses stable JSON byte and display formatting', () => {
    expect(estimateJsonBytes({ value: 'abc' })).toBe(Buffer.byteLength('{"value":"abc"}'))
    expect(formatBytes(999)).toBe('999 B')
    expect(formatBytes(1536)).toBe('1.50 KB')
    expect(formatBytes(2 * 1024 * 1024)).toBe('2.00 MB')
  })
})
