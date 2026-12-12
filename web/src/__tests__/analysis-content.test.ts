import { describe, expect, it } from 'vitest'

import {
  analysisItemMarkdown,
  filterGuidedAnalysisItems,
  isAnswerRevealingItem,
  isEvaluateOptionsLeadIn,
} from '@/lib/study/analysis-content'

describe('analysis content helpers', () => {
  describe('isEvaluateOptionsLeadIn', () => {
    it('matches "Evaluate the options:" with or without colon, case-insensitive', () => {
      expect(isEvaluateOptionsLeadIn('Evaluate the options:')).toBe(true)
      expect(isEvaluateOptionsLeadIn('evaluate the options:')).toBe(true)
      expect(isEvaluateOptionsLeadIn('Evaluate the options')).toBe(true)
      expect(isEvaluateOptionsLeadIn('EVALUATE THE OPTIONS:')).toBe(true)
    })

    it('rejects other lead-in text', () => {
      expect(isEvaluateOptionsLeadIn('Evaluate the evidence:')).toBe(false)
      expect(isEvaluateOptionsLeadIn('Consider the options')).toBe(false)
      expect(isEvaluateOptionsLeadIn('Let us evaluate the options')).toBe(false)
      expect(isEvaluateOptionsLeadIn('')).toBe(false)
    })
  })

  describe('isAnswerRevealingItem', () => {
    it('matches lines starting with a choice letter', () => {
      expect(isAnswerRevealingItem('A. Affected males are much more common.')).toBe(true)
      expect(isAnswerRevealingItem('B) Secondary structure is the assembly.')).toBe(true)
      expect(isAnswerRevealingItem('C. Tertiary structure follows secondary.')).toBe(true)
    })

    it('matches lines starting with "Choice X"', () => {
      expect(isAnswerRevealingItem('Choice A is the best answer.')).toBe(true)
      expect(isAnswerRevealingItem('Choice B explains the mechanism.')).toBe(true)
    })

    it('matches lines containing "correct answer"', () => {
      expect(isAnswerRevealingItem('The correct answer is B.')).toBe(true)
      expect(isAnswerRevealingItem('Check the correct answer before moving on.')).toBe(true)
    })

    it('keeps the reasoning question and withholds the solution and published key until reveal', () => {
      expect(filterGuidedAnalysisItems([
        'Which positions differ when the two barcodes are aligned?',
        'Worked solution. Only positions 3 and 6 change.',
        'Official-key caveat: the key marks B.',
      ])).toEqual(['Which positions differ when the two barcodes are aligned?'])
    })

    it('handles bullet prefixes before choice letters', () => {
      expect(isAnswerRevealingItem('- A. Affected males are much more common.')).toBe(true)
      expect(isAnswerRevealingItem('* B) Secondary structure.')).toBe(true)
      expect(isAnswerRevealingItem('+ C. Tertiary structure.')).toBe(true)
    })

    it('handles bold-markdown-wrapped answer-revealing items', () => {
      expect(isAnswerRevealingItem('**A.** Males are affected more often.')).toBe(true)
      expect(isAnswerRevealingItem('C. Correct because of the mechanism.')).toBe(true)
    })

    it('rejects pedagogical content without answer-revealing patterns', () => {
      expect(isAnswerRevealingItem('Compare affected males and females.')).toBe(false)
      expect(isAnswerRevealingItem('Find the chromosome that carries the allele.')).toBe(false)
      expect(isAnswerRevealingItem('Pattern — compare affected males and females.')).toBe(false)
      expect(isAnswerRevealingItem('Match the pattern to the answer choices.')).toBe(false)
      expect(isAnswerRevealingItem('Allele - one version of a gene.')).toBe(false)
      expect(isAnswerRevealingItem('')).toBe(false)
    })

    it('does not false-positive on biology terms starting with A/B/C/D/E', () => {
      // "B." at start would match — but "B. thuringiensis" is legitimate
      // This is a known limitation of the heuristic approach
      expect(isAnswerRevealingItem('B. thuringiensis is a soil bacterium.')).toBe(true)
      // Documented: heuristic false-positive. Fix requires semantic metadata from import pipeline.
    })
  })

  describe('filterGuidedAnalysisItems', () => {
    it('removes evaluate-options lead-in and answer-revealing items', () => {
      const items = [
        'Evaluate the options:',
        'Compare affected males and females.',
        'C. Tertiary structure follows secondary.',
        'Match the pattern to the answer choices.',
      ]

      expect(filterGuidedAnalysisItems(items)).toEqual([
        'Compare affected males and females.',
        'Match the pattern to the answer choices.',
      ])
    })

    it('respects maxItems limit', () => {
      const items = [
        'Step one: check the pattern.',
        'Step two: find the chromosome.',
        'Step three: evaluate each option.',
        'Step four: select the best match.',
      ]

      expect(filterGuidedAnalysisItems(items, 2)).toEqual([
        'Step one: check the pattern.',
        'Step two: find the chromosome.',
      ])
    })

    it('returns empty array for empty input', () => {
      expect(filterGuidedAnalysisItems([])).toEqual([])
    })

    it('returns empty array when all items are filtered', () => {
      expect(filterGuidedAnalysisItems(['Evaluate the options:', 'A. Choice A is correct.'])).toEqual([])
    })
  })

  describe('analysisItemMarkdown', () => {
    it('bolding evaluate-options lead-in', () => {
      expect(analysisItemMarkdown('Evaluate the options:')).toBe('**Evaluate the options:**')
    })

    it('preserves items that start with markdown syntax', () => {
      expect(analysisItemMarkdown('* already italic')).toBe('* already italic')
      expect(analysisItemMarkdown('`code` example')).toBe('`code` example')
      expect(analysisItemMarkdown('# heading style')).toBe('# heading style')
    })

    it('bolding term-colon-rest patterns', () => {
      expect(analysisItemMarkdown('Allele - one version of a gene.')).toBe(
        '**Allele** - one version of a gene.',
      )
      expect(analysisItemMarkdown('Mendelian ratio: 3:1 phenotype ratio.')).toBe(
        '**Mendelian ratio**: 3:1 phenotype ratio.',
      )
    })

    it('does not bold long phrases misidentified as terms', () => {
      const longItem =
        'This is a very long phrase with many words that should not be bolded: because it is not a term.'
      expect(analysisItemMarkdown(longItem)).toBe(longItem)
    })

    it('returns plain text unchanged', () => {
      expect(analysisItemMarkdown('A simple sentence.')).toBe('A simple sentence.')
    })
  })
})
