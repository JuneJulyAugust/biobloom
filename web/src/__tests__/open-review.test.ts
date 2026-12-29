// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

import { decemberRetest, retestResults, sourceOrder } from '@/lib/study/december-retest'
import { originalClues } from '@/content/mocks/original-clues'
import { classOrder2025 } from '@/content/mocks/open-class-order-2025'
import { inClassOrder2025 } from '@/lib/study/class-order'
import { isMockAttempt } from '@/lib/study/mock-attempt-storage'
import { buildMockPlan, paperForAttempt, timedResult, type PlannedPaper } from '@/lib/study/mock-plan'
import { buildOpenMockPapers, mockResult, openMockYears, type MockAttempt, type MockQuestion } from '@/lib/study/open-mock'
import { loadStaticStudyAppData } from '@/lib/study/static-study-content'
import { choiceFeedback, choiceReason, openReviewPlan } from '@/lib/study/open-review'
import { needsReview, recordMockReview } from '@/lib/study/original-review'

const blank: MockAttempt = { startedAt: 1, submittedAt: 2, currentQuestionId: '2025-Q01', answers: {}, flagged: [] }

// Check the permutation against the original worded options, independently of the display code.
function readSingleChoiceBank(year: number) {
  const source = readFileSync(`../raw/usabo-open-exam/markdown/${year}/${year}_OpenExam.md`, 'utf8')
  return source.split(/^## Question \d+$/m).slice(1).map((section, index): MockQuestion => {
    const key = section.split('### Answer')[1]!.trim().split('\n')[0]!
    const unscored = key === 'Unscored'
    const id = `${year}-Q${String(index + 1).padStart(2, '0')}`
    const choices = [...section.matchAll(/^- \[ \] \*\*([A-E])\.\*\* (.+)$/gm)].map(([, label, text]) =>
      ({ id: label!.toLowerCase(), label: label!, text: text!, markdown: text! }))
    return { number: index + 1, id, choices, format: 'single', promptMarkdown: section.split('- [ ]')[0]!,
      correctChoiceIds: unscored ? [] : key.toLowerCase().split(', '), hints: [], explanation: '', unscored: unscored || undefined }
  })
}

const bank = readSingleChoiceBank(2025)
const paper: PlannedPaper = {
  id: '2025', date: '2026-12-26', title: '2025 Open', minutes: 50, playable: true,
  questions: inClassOrder2025(bank), previousQuestions: bank,
}

it('aligns each 2025 class number and answer with the printed key, retaining equivalent choice IDs', () => {
  const shown = paper.questions
  expect(shown.map(item => item.number)).toEqual(bank.map(item => item.number))
  expect(new Set(shown.map(item => item.id))).toHaveLength(50)
  const displayedKey = shown.map(q => q.choices.find(c => q.correctChoiceIds.includes(c.id))!.label).join('')
  expect(displayedKey).toBe('EBCBDEDCDBCCDBBCECDDAAEADBBCBBDACBAACECBBABACBBBAE')
  for (const item of shown) {
    expect(item.choices.map(c => c.label).join(''), item.id).toBe('ABCDE')
    const pair = classOrder2025[item.number]
    if (!pair) continue
    const original = bank[pair[0] - 1]!
    expect(item.id).toBe(original.id)
    for (const [i, choice] of item.choices.entries()) {
      const source = original.choices.find(c => c.label === pair[1][i])
      if (source) expect(choice.id).toBe(source.id)
      else expect(original.choices.some(c => c.id === choice.id)).toBe(false)
    }
  }
  expect(shown[2]!.choices[0]).toMatchObject({ id: 'd', text: 'Serine.' })
  expect(shown[29]!.choices[1]).toMatchObject({ id: 'd', text: '3:2.' })
  expect(() => inClassOrder2025([])).toThrow('Missing 2025 class question 2')
  expect(() => inClassOrder2025([{ ...bank[2]!, choices: [] }])).toThrow('Missing 2025 class question 2 option A')
})

it('locks running and completed attempts to their original grade and never projects an incompatible response', () => {
  const active = { ...blank, answers: { '2025-Q01': ['c'], '2025-Q10': ['e'] }, submittedAt: undefined }
  expect(paperForAttempt(paper, active, 30).questions).toBe(bank)
  const submitted = { ...active, submittedAt: 100 }
  const review = paperForAttempt(paper, submitted, 200)
  expect(timedResult(review, submitted)).toEqual(mockResult({ questions: bank }, submitted))
  expect(timedResult(review, submitted).maximumPoints).toBe(47)
  expect(review.questions.filter(q => q.newForClass).map(q => q.number)).toEqual([1, 7, 10, 14, 31, 33, 40, 44])
  expect(review.questions[2]!.originalCredit).toBe(1)
  const fresh: MockAttempt = { ...blank, edition: 'class' }
  expect(isMockAttempt(fresh)).toBe(true)
  expect(paperForAttempt(paper, fresh, 200)).toBe(paper)
  expect(timedResult(paper, fresh).maximumPoints).toBe(50)
})

it('gives each Open a 30-minute plan and a specific method, trap and oral check on every question', () => {
  for (const year of openMockYears) {
    const size = year === 2026 ? 49 : 50
    const plan = openReviewPlan(String(year), bank.slice(0, size), blank)
    expect(plan.entries).toHaveLength(size)
    expect(plan.queue.reduce((n, item) => n + item.seconds, 0)).toBe(1800)
    for (const { lesson, question } of plan.entries) {
      if (!lesson) throw new Error(year + ' Q' + question.number)
      expect(lesson.steps.length).toBeGreaterThanOrEqual(2)
      for (const text of [lesson.aim, ...lesson.steps, lesson.trap, lesson.check, lesson.answer]) expect(text.trim()).toBeTruthy()
    }
    expect(new Set(plan.entries.map(item => item.lesson!.aim)).size).toBe(size)
  }
})

it('prioritizes unflagged misses and reversed prompts and keeps the timing fixed on resume', () => {
  const attempt = { ...blank, answers: { '2025-Q07': ['c'], '2025-Q21': ['d'], '2025-Q02': ['d'] }, flagged: ['2025-Q21'] }
  const plan = openReviewPlan('2025', paper.questions, attempt)
  expect(plan.queue).toHaveLength(50)
  expect(plan.pending[0]).toMatchObject({ unflagged: true, question: { number: 6 } })
  expect(plan.pending[1]).toMatchObject({ instruction: 'NOT', question: { number: 21 } })
  const first = plan.pending[0]!.question
  const ask = recordMockReview(attempt, first, 'ask', 10)
  expect(isMockAttempt(ask)).toBe(true)
  expect(ask.answers).toBe(attempt.answers)
  expect(ask.flagged).toBe(attempt.flagged)
  expect(timedResult(paper, ask)).toEqual(mockResult({ questions: bank }, attempt))
  expect(needsReview(first, ask)).toBe(false)
  const resumed = openReviewPlan('2025', paper.questions, ask)
  expect(resumed.forClass[0]!.question).toBe(first)
  expect(resumed.pending[0]!.seconds).toEqual(plan.pending[1]!.seconds)
  const understood = recordMockReview(ask, first, 'got-it', 11)
  expect(openReviewPlan('2025', paper.questions, understood).forClass).toEqual([])
  expect(recordMockReview(understood, first, 'got-it', 12)).toBe(understood)
  expect(recordMockReview(attempt, first, 'a', 12)).toBe(attempt)
  const active = { ...attempt, submittedAt: undefined }
  expect(recordMockReview(active, first, 'ask', 12)).toBe(active)
  expect(isMockAttempt({ ...ask, review: { [first.id]: { transfer: [], retries: [], reflection: 'bad' } } })).toBe(false)
})

it('retests timed misses with stable shuffled options and scores new class questions separately', () => {
  const papers = buildMockPlan(buildOpenMockPapers(loadStaticStudyAppData().chapters, [{ year: 2025, questions: bank }]))
  const attempts: Record<string, MockAttempt> = {}
  expect(decemberRetest(papers, attempts, 3)).toEqual([])
  for (const id of ['2018', '2019', '2024', '2025']) {
    const plan = papers.find(p => p.id === id)!
    const questions = id === '2024' ? plan.questions : plan.previousQuestions ?? plan.questions
    attempts[id] = { ...blank, edition: id === '2024' ? 'class' : undefined, answers: Object.fromEntries(questions.map(q =>
      [q.id, [q.choices.find(c => !q.correctChoiceIds.includes(c.id))!.id]])) }
  }
  // Seven entirely new items plus five answers with no equivalent class option.
  Object.assign(attempts['2025']!.answers, {
    '2025-Q01': ['b'], '2025-Q05': ['e'], '2025-Q10': ['c'], '2025-Q18': ['a'], '2025-Q19': ['e'], '2025-Q50': ['b'],
  })
  const original = JSON.stringify(attempts)
  const items = decemberRetest(papers, attempts, 3)
  expect(new Set(items.map(q => q.id)).size).toBe(50 + 50 + 45 + 47 + 12)
  expect(decemberRetest(papers, attempts, 4)).toEqual(items)
  expect(sourceOrder(bank[0]!)).toBe(bank[0])
  for (const [i, q] of items.entries()) {
    expect(q.number).toBe(i + 1)
    expect(q.promptMarkdown).not.toContain('Use “A” for True')
    const source = sourceOrder(q)
    const { lesson } = openReviewPlan('dec-retest', [source], blank).entries[0]!
    for (const [j, choice] of q.choices.entries()) {
      const index = source.choices.findIndex(c => c.id === choice.id)
      if (!source.correctChoiceIds.includes(choice.id)) {
        const feedback = choiceFeedback(source, [choice.id], lesson)
        const context = source.id + ' ' + choice.label
        expect(feedback[0]?.label, context).toBe(source.choices[index]!.label)
        expect(feedback[0]?.reason, context).toBeTruthy()
        expect(feedback[0]?.reason, context).toBe(choiceReason(source, index, lesson))
      }
      expect(choice.id).not.toBe(source.choices[j]!.id)
      expect(choice.label).toBe(source.choices[j]!.label)
      expect(q.retest!.retestLabels[choice.id]).toBe(choice.label)
      expect(mockResult({ questions: [q] }, { ...blank, answers: { [q.id]: [choice.id] } }).points)
        .toBe(Number(source.correctChoiceIds.includes(choice.id)))
    }
  }
  const answers = Object.fromEntries(items.filter(q => q.retest!.firstAnswer).map(q => [q.id, [q.correctChoiceIds[0]!]]))
  expect(retestResults(items, { ...blank, answers })).toEqual([
    { group: '2018', total: 50, correct: 50 }, { group: '2019', total: 50, correct: 50 },
    { group: '2024', total: 45, correct: 45 }, { group: '2025', total: 47, correct: 47 },
    { group: 'new', total: 12, correct: 0 },
  ])
  expect(JSON.stringify(attempts)).toBe(original)
  attempts['2025'] = { ...blank, edition: 'class', answers: {} }
  expect(decemberRetest(papers, attempts, 3).some(q => q.retest?.year === '2025')).toBe(false)
})

it('explains every scored choice that could lose credit in classroom order', () => {
  const papers = buildMockPlan(buildOpenMockPapers(loadStaticStudyAppData().chapters, [
    { year: 2025, questions: bank }, { year: 2026, questions: readSingleChoiceBank(2026) },
  ]))
  expect(papers.flatMap(paper => paper.questions)).toHaveLength(1923)
  for (const { id, questions } of papers) {
    const { entries } = openReviewPlan(id, questions, blank)
    for (const { question, lesson } of entries) {
      if (['2020', '2021', '2022', '2023', '2026'].includes(id)) expect(lesson?.foundation, question.id).toBeTruthy()
      if (/^original-[abc]-/.test(question.id)) expect(originalClues[question.id], question.id).toBeTruthy()
      if (!question.lesson) expect(lesson, question.id).toBeDefined()
      expect(choiceFeedback(question, undefined, lesson)).toEqual([])
      if (question.unscored) {
        expect(choiceFeedback(question, ['a'], lesson)).toEqual([])
        continue
      }
      const key = question.correctChoiceIds
      for (const choice of question.choices) {
        const single = question.format === 'single'
        const selected = single ? [choice.id] : key.includes(choice.id)
          ? key.filter(id => id !== choice.id) : [...key, choice.id]
        const feedback = choiceFeedback(question, selected, lesson)
        const context = question.id + ' ' + choice.label
        if (single && key.includes(choice.id)) expect(feedback, context).toEqual([])
        else {
          expect(feedback.map(item => item.label), context).toEqual([choice.label])
          expect(feedback[0]!.reason.trim().length, context).toBeGreaterThan(0)
        }
      }
    }
  }
})

it('distinguishes a wrong recognition mechanism from the wrong MHC class in 2019 Q24', () => {
  const paper = buildMockPlan(buildOpenMockPapers(loadStaticStudyAppData().chapters)).find(p => p.id === '2019')!
  const { question, lesson } = openReviewPlan(paper.id, paper.questions, blank).entries[23]!
  const why = (index: number) => choiceFeedback(question, [question.choices[index]!.id], lesson)
  expect(why(1)[0]?.reason).toMatch(/antibody.*peptide–MHC/i)
  expect(why(3)[0]?.reason).toMatch(/class II/)
  expect(why(4)).toEqual([])
  expect(lesson?.check).toContain('replace the peptide')
})

it('keeps semifinal rounds within 30 minutes and saves reflections after time expires', () => {
  const paper = buildMockPlan(buildOpenMockPapers([])).find(p => p.id === 'semi-2023')!
  const attempt = { ...blank, submittedAt: undefined }
  const plan = openReviewPlan(paper.id, paper.questions, attempt)
  expect(plan.session).toHaveLength(30)
  expect(plan.session.reduce((sum, item) => sum + item.seconds, 0)).toBe(1800)
  const deadline = attempt.startedAt + paper.minutes * 60_000
  expect(recordMockReview(attempt, plan.session[0]!.question, 'ask', deadline - 1)).toBe(attempt)
  const reviewed = plan.session.reduce<MockAttempt>((current, { question }) =>
    recordMockReview(current, question, 'ask', deadline), attempt)
  expect(isMockAttempt(reviewed)).toBe(true)
  expect(timedResult(paper, reviewed)).toEqual(timedResult(paper, attempt))
  expect(reviewed.answers).toBe(attempt.answers)
  const next = openReviewPlan(paper.id, paper.questions, reviewed)
  expect(next.forClass).toHaveLength(30)
  expect(next.session[0]).toEqual(plan.queue[30])
})

it('separates exceptions from true/false instructions and negatives in the background', () => {
  const tasks = [
    'Which of these statements is TRUE regarding the effect of NOT eating?',
    'A parent does not show the trait. What is the chance of transmission?',
    'Which option is incorrectly paired?',
    'Which is not a feature of the group?',
    'Which statement is FALSE?',
    'Choose all of the following except:',
    'Which group will have the greatest volume and which the least?',
    'Indicate if the statement is TRUE or FALSE.',
    'Which is present in plants but NOT in animals?',
  ]
  const questions = tasks.map((promptMarkdown, i) => ({ ...bank[i]!, promptMarkdown }))
  questions[7]!.choices = questions[7]!.choices.slice(0, 2).map((c, i) => ({ ...c, text: i ? 'False' : 'True' }))
  questions[3]!.originalCredit = 1
  questions[4]!.newForClass = true
  const answers = Object.fromEntries(questions.slice(0, 5).map(q => [q.id, ['a']]))
  const plan = openReviewPlan('2025', questions, { ...blank, answers })
  expect(plan.entries.map(item => item.instruction)).toEqual([
    'TRUE', undefined, 'INCORRECTLY', 'NOT', 'FALSE', 'EXCEPT', 'Both extremes', 'True or false', 'Contrast',
  ])
  expect(plan.exceptions.map(item => item.question.number)).toEqual([3])
})
