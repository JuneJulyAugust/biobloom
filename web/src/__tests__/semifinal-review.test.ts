// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { semifinals } from '@/content/mocks/semifinals'
import { parseMockAttempts } from '@/lib/study/mock-attempt-storage'
import { isMockFinished, mockDeadline, mockResult, type MockAttempt } from '@/lib/study/open-mock'
import { needsReview, recordMockReview } from '@/lib/study/original-review'

// Independent transcription in paper order. The 2020 and 2024 keys use highlighted
// options. For true/false groups each letter denotes one statement marked true.
const published = {
  'semi-2020': 'b d d e a b e a bd bcd c c abcde bd ac c b ace abce c e d c a e b be c d ac bce bd bc ab ace e c e b c bd c abd c d bd b ad b c b ac c bde a bc d d d cde e e a d bc d ad bc ae b abc bcd d ab a e b a ace bd abcde a c b ac c d acd a b c de abe b b ad e b be bc',
  'semi-2021': 'd c e d a a b b b c e a d c c a a a c a a c e c e a c e a a c e a e d c c a d a c a b b b a a b b a a e a b b c c b d d d ad ace acd bc a c acd b d d abcd ac abe abcde a ace bcd a abcd be ace bce ace ade ac abc abd cd de abce b bd d bce a ab bcd bc e abcd bce c d acd ce d b be cde abcde bd abd be acde bcde ade abcd cd abde bd b bd ade',
  'semi-2022': 'b a b c e c a a d b b e e c e c d d e b e d e e b b a e e e e e d d d a b b b b c a c a e c b d d e a d c d c c e d b b ad bcd b c a b c ad ac ad b c abc bc e c abd d d ab ae cde b c a abc ade acd b d ab abce ae d acd ade c b acde d c acd ae d c abc d b b a b d ade c ce b bcd d c bd abcd cd a b acd ac ad ac bcd b acd abcd cd ad',
  'semi-2023': 'b a c b e c b e d c b b a d a e a e b b a e c e d a c b e d c e e a c c c a d c e c c c b d d a c a b e c d d b b c a e ad ac abde ab b d ac ab bcd bcd b ac acd abe ce d ade c ab ace ace a bc ac ad bd bce acd ace bcd abd a b ce ace c bd b ad bcd d d ace ce ab c ac b b bc b d bde ad cd abc abce bd c ad b ab ad abc abd',
  'semi-2024': 'c b a a e a a a b d b e a b c c b c e c a e b c d c e b a e b c d c c e a b e d e c c c c e c e b b e d a d d e d e c c abd a a bcd abde c d c e bcde ade cd abd d e c c abde ab abe d de c abe ac bd bd a a a cd ac bd c acd ab ad c b d ce abc cd d d bde b c d d d ad ab d d c d cd ad c abc abcd ab bcd d',
}

describe('published semifinal keys', () => {
  for (const id of Object.keys(published) as (keyof typeof published)[]) {
    it('matches every printed answer in ' + id, () => {
      const objective = semifinals[id].questions.filter(q => q.format !== 'written')
      expect(objective.map(q => q.correctChoiceIds.join(''))).toEqual(published[id].split(' '))
    })
  }
})

// Check shared data on every question, including when opened out of sequence.
// Separate rows also check data introduced partway through a question group.
const shared: [number, number, number, ...string[]][] = [
  [2020, 16, 17, 'cross-presentation', '20-14-1.webp'],
  [2020, 23, 25, 'histological', '20-19-1.webp'],
  [2020, 27, 28, 'photobleaching', '20-22-1.webp'],
  [2020, 31, 32, 'Atharvovirus', 'OAK5'],
  [2020, 39, 40, 'Hrd1', '20-30-1.webp'],
  [2020, 42, 43, 'tunicamycin', '20-32-1.webp'],
  [2020, 46, 47, 'pedigree', '20-35-1.webp'],
  [2020, 48, 51, 'leucine', 'sporulated'],
  [2020, 50, 51, '20-37-1.webp'],
  [2020, 63, 64, '1552', '3349'],
  [2020, 68, 70, 'ethylene', '20-52-1.webp'],
  [2020, 75, 78, 'abaxial', '20-57-1.webp'],
  [2020, 81, 82, 'life table', '20-60-1.webp'],
  [2021, 5, 8, 'Ames', 'Salmonella'],
  [2021, 47, 51, 'operon', '21-12-1.webp'],
  [2021, 103, 104, 'recombination', '21-34-1.webp'],
  [2021, 108, 109, 'sky bison', '0.20'],
  [2022, 38, 40, 'Gray catbirds', 'exterior cage'],
  [2022, 64, 67, 'Rock Valley', 'symptomatic'],
  [2022, 105, 107, 'pedigree', '22-39-2.webp'],
  [2023, 69, 70, 'Bog14', '23-23-1.webp'],
  [2024, 68, 69, 'hexane', 'chromatography'],
  [2024, 74, 76, 'angiosperm', 'family'],
  [2024, 82, 83, 'NSCLC', '24-41-1.webp'],
  [2024, 87, 88, 'oxyhemoglobin', '24-44-1.webp'],
  [2024, 110, 111, '1/4', 'heterozygous', '24-59-1.webp'],
  [2024, 114, 117, 'Ferret exploitation efficiency (EE) is 50%, AE is 80% and PE is 10%', '24-61-1.webp'],
  [2025, 5, 8, 'A + B', '25-02-1.webp'],
  [2025, 20, 21, 'soil air spaces', '25-07-1.webp'],
  [2025, 58, 59, 'phylogenetic tree', '25-22-1.webp'],
]

it.each(shared)('keeps the shared material in %i questions %i–%i', (year, first, last, ...evidence) => {
  const paper = semifinals[('semi-' + year) as keyof typeof semifinals]
  for (let number = first; number <= last; number++) {
    const item = paper.questions.find(q => q.printedNumber === String(number))!
    for (const text of evidence) expect(item.promptMarkdown, item.id).toContain(text)
  }
})

it('attaches the local figures and scenarios only to their own questions', () => {
  const paper = semifinals['semi-2024'].questions
  for (const [i, name] of ['24-34-1', '24-34-2', '24-35-1'].entries()) {
    expect(paper[73 + i]!.promptMarkdown).toContain(name + '.webp')
    expect(paper[73 + i]!.choices).toEqual(paper[73]!.choices)
  }
  expect(paper[114]!.choices.map(c => c.text).join(' ')).not.toMatch(/drug|squash/)
  expect(paper[115]!.promptMarkdown).toContain('drug')
  expect(paper[115]!.choices.map(c => c.text).join(' ')).not.toContain('squash')
  expect(paper[116]!.promptMarkdown).toContain('squash')
  const recent = semifinals['semi-2025'].questions
  expect(recent.find(q => q.printedNumber === '38')!.promptMarkdown).not.toContain('female cat')
  expect(recent.find(q => q.printedNumber === '60')!.promptMarkdown).not.toContain('25-22-1.webp')
})

it('preserves only duplicates that are present in the printed papers', () => {
  for (const paper of Object.values(semifinals)) {
    const seen = new Map<string, string>()
    for (const question of paper.questions) {
      const choices = question.choices.map(c => c.text)
      const item = [question.promptMarkdown, ...choices].join('\n').replace(/!\[.*?\]/g, '')
      // The 2025 paper repeats the giraffe question on pages 16 and 20.
      expect(seen.get(item), question.id).toBe(question.id === 'semi-2025-Q52' ? 'semi-2025-Q43' : undefined)
      seen.set(item, question.id)
      // C and E in the 2024 paper are identical. Neither is the keyed answer.
      expect(choices.length - new Set(choices).size, question.id).toBe(question.id === 'semi-2024-Q03' ? 1 : 0)
    }
  }
})

it('keeps all practice-only answers out of the provisional 2025 denominator', () => {
  const questions = semifinals['semi-2025'].questions
  expect(questions.filter(q => q.unscored && q.format !== 'written').map(q => q.printedNumber)).toEqual(
    '8 22 25 34 36 49 54 57 61 75 77 78 80 81 83 87 88 89 92 94'.split(' '),
  )
})

it('keeps a partial retry pending and rejects malformed selections', () => {
  const question = semifinals['semi-2020'].questions[8]!
  const initial: MockAttempt = { startedAt: 1, submittedAt: 2, currentQuestionId: question.id, answers: {}, flagged: [] }
  const attempt = recordMockReview(initial, question, question.lesson!.transfer[2], 3)
  for (const invalid of ['', 'db', 'bb', 'bf', 'reviewed']) {
    expect(recordMockReview(attempt, question, invalid, 4)).toBe(attempt)
  }
  const partial = recordMockReview(attempt, question, 'd', 4)
  expect(needsReview(question, partial)).toBe(true)
  expect(needsReview(question, recordMockReview(partial, question, 'bd', 5))).toBe(false)
})

describe('semifinal practice', () => {
  for (const [id, paper] of Object.entries(semifinals)) {
    it('reviews every question without changing the timed attempt in ' + id, () => {
      const initial: MockAttempt = { startedAt: 1, currentQuestionId: paper.questions[0]!.id, answers: {}, flagged: [] }
      const deadline = mockDeadline(initial, paper.minutes)
      let attempt = initial
      const prompts = new Set<string>()
      for (const question of paper.questions) {
        const { area, concept, transfer: [prompt, choices, correct, explanation] } = question.lesson!
        expect(area, question.id).toBeTruthy()
        expect(concept.trim().length, question.id).toBeGreaterThan(45)
        expect(question.explanation.trim().length, question.id).toBeGreaterThan(70)
        expect(prompt.trim(), question.id).not.toBe(question.promptMarkdown)
        expect(prompts.has(prompt), question.id).toBe(false)
        prompts.add(prompt)
        expect(choices[0].trim(), question.id).not.toBe(choices[1].trim())
        expect(choices[correct].trim(), question.id).toBeTruthy()
        expect(explanation.trim().length, question.id).toBeGreaterThan(30)
        expect(recordMockReview(attempt, question, correct, deadline - 1)).toBe(attempt)
        const retry = question.unscored ? 'reviewed' : question.format === 'single'
          ? question.correctChoiceIds[0]! : question.correctChoiceIds.join('')
        attempt = recordMockReview(attempt, question, 1 - correct, deadline)
        expect(recordMockReview(attempt, question, retry, deadline)).toBe(attempt)
        attempt = recordMockReview(attempt, question, correct, deadline)
        expect(needsReview(question, attempt)).toBe(true)
        attempt = recordMockReview(attempt, question, retry, deadline)
        expect(needsReview(question, attempt), question.id).toBe(false)
      }
      const restored = parseMockAttempts(JSON.stringify({ [id]: attempt }))[id]!
      expect(restored).toEqual(attempt)
      expect(isMockFinished(restored, deadline, paper.minutes)).toBe(true)
      expect(mockResult(paper, restored)).toEqual(mockResult(paper, initial))
      expect(restored.answers).toEqual({})
      expect(Object.keys(restored.review!)).toHaveLength(paper.questions.length)
    })
  }
})
