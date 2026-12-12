// Heuristic detection of answer-revealing content in analysis items.
//
// These functions inspect analysis text for patterns that would leak the
// correct answer during guided review. They use regex heuristics because
// the content import pipeline does not yet tag items with semantic metadata.
//
// When the import pipeline is updated to set a `revealsAnswer` flag per
// item, these heuristics can be replaced with a direct flag check.

/**
 * Detects lead-in instructions that introduce option-by-option analysis.
 * These should be shown even in guided mode because they frame the reasoning,
 * not the answer.
 *
 * Example: "Evaluate the options:"
 */
export function isEvaluateOptionsLeadIn(item: string): boolean {
  return /^evaluate the options:?$/i.test(item.trim())
}

/**
 * Detects items that reveal which choice is correct or name specific choices.
 * These must be filtered out during guided review (wrong answer, before the
 * correct answer is revealed).
 *
 * Patterns matched:
 * - Lines starting with a choice letter: "A. Affected males..."
 * - Lines starting with "Choice X": "Choice A is correct because..."
 * - Lines containing "correct answer"
 */
export function isAnswerRevealingItem(item: string): boolean {
  const normalized = item
    .trim()
    .replaceAll('**', '')
    .replace(/^[-*+]\s*/, '')
    .trim()

  return (
    /^[A-E][.)]\s+/i.test(normalized) ||
    /^Choice\s+[A-E]\b/i.test(normalized) ||
    /^(?:Worked solution\.|Official[- ]key caveat\b)/i.test(normalized) ||
    /\bcorrect answer\b/i.test(normalized)
  )
}

/**
 * Filters analysis items for guided review: removes answer-revealing items
 * and lead-in instructions, keeping only pedagogical content.
 */
export function filterGuidedAnalysisItems(
  items: string[],
  maxItems?: number,
): string[] {
  const filtered = items.filter(
    (item) => !isEvaluateOptionsLeadIn(item) && !isAnswerRevealingItem(item),
  )

  return maxItems !== undefined ? filtered.slice(0, maxItems) : filtered
}

/**
 * Converts an analysis item to markdown, bolding key terms and preserving
 * existing markdown formatting.
 */
export function analysisItemMarkdown(item: string): string {
  if (isEvaluateOptionsLeadIn(item)) return '**Evaluate the options:**'
  if (/^\s*[*_`#\[]/.test(item)) return item

  const match = item.match(
    /^([A-Z][A-Za-z0-9 /().-]{1,64}?)(\s+(?:-|–|—)\s+|:\s+)(.+)$/,
  )
  if (!match) return item

  const [, term, separator, rest] = match
  if (
    !term ||
    !separator ||
    !rest ||
    term.trim().split(/\s+/).length > 6
  ) {
    return item
  }

  return `**${term.trim()}**${separator}${rest}`
}
