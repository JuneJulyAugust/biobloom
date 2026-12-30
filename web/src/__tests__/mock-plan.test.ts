// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { investigations } from '@/content/mocks/practice-profiles'
import { researchConnections } from '@/content/mocks/research-connections'
import { choiceFeedback, openReviewPlan } from '@/lib/study/open-review'
import { buildMockPlan, paperForAttempt, timedResult } from '@/lib/study/mock-plan'
import { needsReview, recordMockReview } from '@/lib/study/original-review'
import { isOriginal, mockHref, mockSchedule } from '@/lib/study/mock-schedule'
import { buildOpenMockPapers, mockQuestionPoints, mockResult, type MockAttempt } from '@/lib/study/open-mock'

const plan = buildMockPlan(buildOpenMockPapers([]))
const empty: MockAttempt = { startedAt: 0, answers: {}, flagged: [], currentQuestionId: '' }

describe('SpringLight preparation for the 2027 Open', () => {
  it('covers each class at least one day early, with exactly one of each 2018–2026 Open', () => {
    const classes: Record<string, string[]> = {}
    for (const { date, id, classDate } of mockSchedule) {
      expect(new Date(date).toISOString().slice(0, 10)).toBe(date)
      expect(date > '2026-12-25').toBe(true)
      if (classDate) {
        expect(Date.parse(classDate) - Date.parse(date)).toBeGreaterThanOrEqual(86_400_000)
        classes[classDate] = [...(classes[classDate] ?? []), id]
      }
    }
    expect(classes).toEqual({
      '2026-12-27': ['2025', '2019'],
      '2026-12-28': ['2024', '2018'],
      '2026-12-29': ['semi-2023'],
      '2027-01-09': ['2023', '2021'],
      '2027-01-16': ['2022', '2020'],
    })
    const scheduled = plan.filter(p => p.date)
    expect(scheduled.map(p => p.date)).toEqual(scheduled.map(p => p.date).sort())
    expect(new Set(scheduled.map(p => mockHref(p.id))).size).toBe(26)
    expect(plan.filter(p => /^\d{4}$/.test(p.id)).map(p => p.id).sort())
      .toEqual(['2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026'])
  })

  it('keeps the December retest and assigns one remaining Open a day before school', () => {
    expect(mockSchedule.filter(p => p.date >= '2026-12-29' && p.date < '2027-01-04').map(p => [p.date, p.id])).toEqual([
      ['2026-12-29', 'dec-retest'], ['2026-12-30', '2026'], ['2026-12-31', '2023'],
      ['2027-01-01', '2021'], ['2027-01-02', '2022'], ['2027-01-03', '2020'],
    ])
    const january = mockSchedule.filter(p => p.date >= '2027-01-04')
    expect(january.map(p => p.id)).toEqual([...'abcdefghijklmno'].map(letter => 'original-' + letter))
    expect(january.map(p => p.date)).toEqual(
      ['06', '08', '10', '11', '13', '15', '17', '19', '21', '23', '24', '26', '28', '30', '31'].map(day => '2027-01-' + day),
    )
  })

  it('only allows a partial Open for the known 2026 scan gap', () => {
    const opens = buildOpenMockPapers([])
    for (const paper of opens) paper.missingQuestionNumbers = [50]
    const partial = buildMockPlan(opens)
    expect(partial.filter(p => p.sourceGap && p.playable).map(p => p.id)).toEqual(['2026'])
    expect(partial.find(p => p.id === '2025')?.playable).toBe(false)
  })

  it.each([
    [2020, 100, 0, 150], [2021, 124, 4, 200], [2022, 134, 4, 194],
    [2023, 125, 4, 185], [2024, 125, 6, 185], [2025, 95, 4, 98],
  ])('checks every %i semifinal prompt, option, image and scoring rule', (year, count, written, total) => {
    const paper = plan.find(p => p.id === 'semi-' + year)!
    expect(paper.playable).toBe(true)
    expect(paper.minutes).toBe(year === 2020 ? 90 : 120)
    expect(new Set(paper.questions.map(q => q.id)).size).toBe(count + written)
    expect(paper.questions.filter(q => q.format === 'written')).toHaveLength(written)
    const answers: MockAttempt['answers'] = {}
    for (const [index, q] of paper.questions.entries()) {
      expect(q.number).toBe(index + 1)
      expect(q.promptMarkdown.trim(), q.id).not.toBe('')
      const content = [q.promptMarkdown, ...q.choices.map(c => c.markdown)].join('\n')
      expect(content, q.id).not.toMatch(/�|@\d\d-\d\d-|PDF page|\.pdf#page|Open question paper/)
      for (const [, src] of content.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
        expect(src).toMatch(/^\/mocks\/semifinals\/[\d-]+\.webp$/)
        expect(readFileSync('public' + src).toString('ascii', 8, 12)).toBe('WEBP')
      }
      expect(mockQuestionPoints(q, undefined)).toBe(q.unscored ? null : 0)
      if (q.format === 'written') {
        expect(q.unscored).toBe(true)
        expect(q.explanation.length).toBeGreaterThan(60)
        expect(q.choices).toEqual([])
        continue
      }
      expect(q.choices.length, q.id).toBeGreaterThanOrEqual(2)
      expect(q.choices.every(c => c.markdown.trim() && c.text.trim()), q.id).toBe(true)
      expect(q.correctChoiceIds.every(id => q.choices.some(c => c.id === id)), q.id).toBe(true)
      if (q.id !== 'semi-2025-Q57') expect(q.correctChoiceIds.length, q.id).toBeGreaterThan(0)
      if (year === 2025) {
        expect(q.format).toBe(q.printedNumber === '21b' ? 'multiple' : q.number <= 60 ? 'single' : 'true-false')
        expect(q.explanation.length).toBeGreaterThan(20)
      }
      answers[q.id] = q.format === 'single' ? q.correctChoiceIds.slice(0, 1) : q.correctChoiceIds
    }
    expect(mockResult(paper, { ...empty, answers })).toEqual({
      points: total, maximumPoints: total, fullyCorrect: year === 2025 ? count - 20 : count, unanswered: 0,
    })
  })

  it('keeps shared exhibits with the questions that need them and preserves printed IDs', () => {
    const byId = new Map(plan.flatMap(paper => paper.questions.map(q => [q.id, q] as const)))
    for (const [id, asset] of Object.entries({
      'semi-2020-Q24': '20-19-1', 'semi-2022-Q107': '22-39-2', 'semi-2023-Q70': '23-23-1',
      'semi-2024-Q83': '24-41-1', 'semi-2025-Q21b': '25-08-1', 'semi-2025-Q22': '25-09-1',
    })) expect(byId.get(id)?.promptMarkdown, id).toContain(asset + '.webp')
    expect(byId.get('semi-2025-Q57')?.unscored).toBe(true)
    expect(byId.get('semi-2025-Q80')?.unscored).toBe(true)
    expect(byId.get('semi-2025-Q62')?.pointsByCorrectCount).toEqual([0, 0, 0.4, 1.2, 2])
  })

  it('scores grouped statements by each key’s rubric, including all-false attempts', () => {
    const grouped = plan.find(p => p.id === 'semi-2021')!.questions.slice(120, 124)
    expect(grouped.map(q => q.printedNumber)).toEqual(['C1', 'C2', 'C3', 'C4'])
    expect(mockQuestionPoints(grouped[0]!, ['b'])).toBe(3)
    expect(mockQuestionPoints(grouped[3]!, ['a', 'd'])).toBe(4)
    const first = plan.find(p => p.id === 'semi-2022')!.questions[120]!
    expect(first.correctChoiceIds).toEqual(['a', 'b', 'c', 'd'])
    expect(mockQuestionPoints(first, ['a', 'b', 'c'])).toBe(0.6)
    expect(mockQuestionPoints(first, ['a', 'c'])).toBe(0.2)
    const next = plan.find(p => p.id === 'semi-2023')!.questions[120]!
    expect(mockQuestionPoints(next, [])).toBe(0.6)
    expect(mockQuestionPoints(next, undefined)).toBe(0)
    const short = plan.find(p => p.id === 'semi-2024')!.questions[115]!
    expect(short.choices).toHaveLength(3)
    expect(short.format).toBe('multiple')
    expect(mockQuestionPoints(short, ['c'])).toBe(2)
    expect(mockQuestionPoints(short, ['b', 'c'])).toBe(0)
  })

  it('matches the two Open subject profiles and uses a shared scale for every new graph', () => {
    const forms = plan.filter(p => isOriginal(p.id))
    expect(forms.filter(p => p.profile === '2025')).toHaveLength(7)
    expect(forms.filter(p => p.profile === '2026')).toHaveLength(8)
    const areas = ['Cell biology', 'Plant physiology', 'Animal physiology', 'Behavior', 'Genetics & evolution', 'Ecology', 'Systematics']
    const plots = new Set<string>()
    for (const { id, profile, questions } of forms) {
      const subjects = questions.map(q => q.lesson!.area)
      const counts = areas.map(area => subjects.filter(s => s === area).length)
      if (profile === '2025') {
        expect(counts, id).toEqual([10, 8, 12, 3, 10, 5, 2])
        expect(subjects.filter((s, i) => s !== subjects[i - 1]), id).toHaveLength(7)
      } else {
        expect(counts, id).toEqual([15, 6, 10, 2, 11, 3, 3])
        expect(new Set(subjects.slice(0, 10)).size, id).toBeGreaterThanOrEqual(3)
        expect(questions.filter(q => q.plot || q.promptMarkdown.includes('![')), id).toHaveLength(16)
      }
      for (const { plot } of questions) {
        if (!plot) continue
        plots.add(JSON.stringify(plot))
        expect(new Set(plot.categories).size).toBe(plot.categories.length)
        expect(plot.series.length).toBeLessThanOrEqual(2)
        expect(Math.max(...plot.series.flatMap(([, values]) => values))).toBeGreaterThan(0)
        for (const [, values] of plot.series) {
          expect(values.length).toBe(plot.categories.length)
          expect(values.every(v => Number.isFinite(v) && v >= 0)).toBe(true)
        }
      }
    }
    expect(plots.size).toBe(64)
  })

  it('includes ten new investigations per paper with intact tables, keys and feedback', () => {
    const forms = plan.filter(p => isOriginal(p.id))
    const previous = new Set(forms.flatMap(p => p.previousQuestions!.map(q => q.promptMarkdown)))
    expect(Object.keys(investigations)).toHaveLength(150)
    for (const { id, questions } of forms) {
      const items = questions.filter(q => investigations[q.id])
      expect(items, id).toHaveLength(10)
      expect(items.filter(q => q.promptMarkdown.includes('|---')), id).toHaveLength(5)
      for (const q of items) {
        const [area, [prompt, answer, b, c, d, e, solution], check, [concept, bridge], reasons] = investigations[q.id]!
        expect(previous.has(prompt), q.id).toBe(false)
        expect(q.promptMarkdown).toBe(prompt)
        expect(q.explanation).toBe(solution)
        expect(q.lesson).toMatchObject({ area, concept, bridge })
        const [question, choices, side, rationale] = q.lesson!.transfer
        expect([question, choices[side], choices[1 - side], rationale]).toEqual(check)
        const key = q.choices.findIndex(choice => choice.id === q.correctChoiceIds[0])
        expect(q.choices[key]!.text).toBe(answer)
        expect(choiceFeedback(q, q.correctChoiceIds), q.id).toEqual([])
        const distractors = q.choices.filter((_, i) => i !== key)
        expect(distractors.map(choice => choice.text)).toEqual([b, c, d, e])
        for (const [index, choice] of distractors.entries()) {
          expect(choiceFeedback(q, [choice.id]), q.id).toEqual([
            { label: choice.label, action: 'You chose', reason: reasons[index] },
          ])
        }
        const rows = prompt.split('\n').filter(line => line.startsWith('|'))
        if (rows.length === 0) continue
        expect(rows.length, q.id).toBeGreaterThanOrEqual(4)
        expect(new Set(rows.map(row => row.split('|').length)).size, q.id).toBe(1)
        expect(rows[1], q.id).toMatch(/^(\|---)+\|$/)
      }
    }
  })

  it('keeps historical wording with an earlier choice and explains the correction', () => {
    const paper = plan.find(p => p.id === 'original-o')!
    const active = paperForAttempt(paper, empty, 2).questions[11]!
    expect(active.choices[1]!.text).toBe('Only the ligand-evoked response drops')
    expect(active.explanation).toContain('Both values fall')
    expect(active.plot).toBeUndefined()
    const revised = paper.questions[11]!
    expect(revised.choices[1]!.text).toBe('Only the ligand-evoked response drops sharply')
    expect(revised.plot).toBeDefined()
  })

  it('keeps old original prompts, choices, checks and grades together through submission', () => {
    for (const paper of plan.filter(p => isOriginal(p.id))) {
      const earlier = paper.previousQuestions!
      const answers = Object.fromEntries(earlier.map(q => [q.id, q.correctChoiceIds]))
      for (const attempt of [{ ...empty, answers }, { ...empty, answers, submittedAt: 1 }]) {
        const prior = paperForAttempt(paper, attempt, 2)
        expect(prior.questions).toBe(earlier)
        expect(prior.profile).toBeUndefined()
        expect(prior.previousQuestions).toBeUndefined()
        expect(timedResult(paper, attempt).points).toBe(50)
        expect(timedResult(prior, attempt).points).toBe(50)
        const current = { ...attempt, edition: 'original-2027' as const }
        expect(paperForAttempt(paper, current, 2)).toBe(paper)
        expect(timedResult(paper, current)).toEqual(mockResult(paper, current))
      }
    }
  })

  it('pairs every original with a distinct concept, transfer and explanations for all choices', () => {
    const prompts = new Set<string>()
    const concepts = new Set<string>()
    const transfers = new Set<string>()
    const figures = new Set<string>()
    const ids = new Set<string>()
    for (const paper of plan.filter(p => isOriginal(p.id))) {
      expect(paper).toMatchObject({ minutes: 50, playable: true })
      expect(paper.questions).toHaveLength(50)
      if (paper.id.slice(-1) >= 'd') {
        for (const label of 'abcde') expect(paper.questions.filter(q => q.correctChoiceIds[0] === label)).toHaveLength(10)
      }
      expect(new Set(paper.questions.map(q => q.lesson!.area)).size).toBe(7)
      const examples = paper.questions.filter(q => researchConnections[q.id])
      expect(examples).toHaveLength(1)
      expect(researchConnections[examples[0]!.id]![0].url).toMatch(/^https:\/\//)
      const { exceptions } = openReviewPlan(paper.id, paper.questions, {
        ...empty, answers: Object.fromEntries(paper.questions.map(q => [q.id, ['a']])),
      })
      const reversed = paper.questions.filter(q => /\b(EXCEPT|FALSE|INCORRECT|NOT)\b/.test(q.promptMarkdown))
      expect(reversed, paper.id).toHaveLength(paper.profile === '2025' ? 6 : 5)
      expect(exceptions.map(item => item.question.id)).toEqual(expect.arrayContaining(reversed.map(q => q.id)))
      expect(paper.questions.filter(q => q.promptMarkdown.includes('![')).length).toBeGreaterThanOrEqual(paper.id.slice(-1) >= 'd' ? 6 : 4)
      expect(paper.questions.filter(q => q.promptMarkdown.includes('|---')).length).toBeGreaterThanOrEqual(2)
      for (const [index, question] of paper.questions.entries()) {
        ids.add(question.id)
        prompts.add(question.promptMarkdown)
        expect(question.promptMarkdown).not.toMatch(/@[GT]\[/)
        const { concept, transfer, reasons } = question.lesson!
        concepts.add(concept)
        transfers.add(transfer[0])
        expect(concept.trim().length).toBeGreaterThan(60)
        expect(transfer[0]).not.toBe(question.promptMarkdown)
        expect(new Set(transfer[1].map(choice => choice.trim())).size).toBe(2)
        expect(transfer[1][transfer[2]]).toBeTruthy()
        expect(transfer[3].trim().length).toBeGreaterThan(30)
        if (!reasons) throw new Error(question.id)
        expect(reasons).toHaveLength(5)
        expect(new Set(reasons).size, question.id).toBe(5)
        expect(question.lesson!.bridge?.trim(), question.id).toBeTruthy()
        expect(concept).not.toEqual(question.explanation)
        for (const [i, choice] of question.choices.entries()) {
          if (question.correctChoiceIds.includes(choice.id)) expect(reasons[i]).toBeNull()
          else expect(reasons[i]?.trim()).toBeTruthy()
        }
        expect(question.number).toBe(index + 1)
        expect(new Set(question.choices.map(c => c.markdown.trim())).size).toBe(5)
        expect(question.explanation.length).toBeGreaterThan(80)
        expect(question.choices.filter(c => mockQuestionPoints(question, [c.id]) === 1)).toHaveLength(1)
        for (const [, src] of question.promptMarkdown.matchAll(/!\[[^\]]+\]\((\/mocks\/[^)]+)\)/g)) {
          expect(readFileSync('public' + src, 'utf8')).toContain('<title>')
          figures.add(src!)
        }
      }
      const answers = Object.fromEntries(paper.questions.map(q => [q.id, q.correctChoiceIds]))
      expect(mockResult(paper, { ...empty, answers })).toEqual({ points: 50, maximumPoints: 50, fullyCorrect: 50, unanswered: 0 })
    }
    for (const values of [ids, prompts, concepts, transfers]) expect(values.size).toBe(750)
    expect(figures.size).toBe(104)
  })

  it('allows one optional check and reflection but never another exam answer', () => {
    for (const paper of plan.filter(p => isOriginal(p.id))) {
      let attempt: MockAttempt = { ...empty, submittedAt: 1 }
      for (const question of paper.questions) {
        const key = question.lesson!.transfer[2]
        attempt = recordMockReview(attempt, question, 1 - key, 2)
        expect(needsReview(question, attempt)).toBe(true)
        expect(recordMockReview(attempt, question, key, 3)).toBe(attempt)
        expect(recordMockReview(attempt, question, question.correctChoiceIds[0]!, 4)).toBe(attempt)
        attempt = recordMockReview(attempt, question, 'got-it', 5)
        expect(needsReview(question, attempt)).toBe(false)
      }
      expect(Object.keys(attempt.review!)).toHaveLength(50)
      expect(mockResult(paper, attempt)).toMatchObject({ points: 0, unanswered: 50 })
    }
  })

  it('keeps flagged answers in review, respects legacy progress and guards the timer boundary', () => {
    const item = plan.find(p => p.id === 'original-c')!.questions[0]!
    const answer = item.correctChoiceIds[0]!
    const transfer = item.lesson!.transfer[2]
    const timed = { ...empty, answers: { [item.id]: [answer] }, flagged: [item.id] }
    const end = 50 * 60_000
    expect(needsReview(item, timed)).toBe(true)
    expect(recordMockReview(timed, item, transfer, end - 1)).toBe(timed)
    expect(recordMockReview(timed, item, answer, end)).toBe(timed)
    expect(recordMockReview(timed, item, 2, end)).toBe(timed)
    const passed = recordMockReview(timed, item, transfer, end)
    expect(recordMockReview(passed, item, transfer, end)).toBe(passed)
    expect(recordMockReview(passed, item, 'z', end)).toBe(passed)
    expect(needsReview(item, passed)).toBe(true)
    expect(recordMockReview(passed, item, answer, end)).toBe(passed)
    const legacy = { ...passed, review: { [item.id]: { transfer: [1 - transfer, transfer], retries: [answer] } } }
    expect(needsReview(item, legacy)).toBe(false)
    expect(recordMockReview(legacy, item, answer, end)).toBe(legacy)
    const unflagged = { ...timed, flagged: [] }
    expect(needsReview(item, unflagged)).toBe(false)
    expect(needsReview(item, recordMockReview(unflagged, item, 1 - transfer, end))).toBe(true)
  })

  it('scores the 2020 sheet using the response mode, weight and mismatch count of each item', () => {
    const paper = plan.find(p => p.id === 'semi-2020')!
    expect(paper.minutes).toBe(90)
    expect(paper.questions).toHaveLength(100)
    expect(paper.questions.filter(q => q.format === 'partial-multiple')).toHaveLength(45)
    expect(mockResult(paper, empty)).toEqual({ points: 0, maximumPoints: 150, fullyCorrect: 0, unanswered: 100 })
    const ninth = paper.questions[8]!
    expect(mockQuestionPoints(ninth, ['d', 'b'])).toBe(1.5)
    expect(mockQuestionPoints(ninth, ['d'])).toBe(1.05)
    expect(mockQuestionPoints(ninth, ['b', 'a', 'd'])).toBe(1.05)
    expect(mockQuestionPoints(ninth, ['d', 'a'])).toBe(0.3)
    expect(mockQuestionPoints(ninth, ['a'])).toBe(0)
    expect(mockQuestionPoints(ninth, [])).toBe(0)
    expect(mockQuestionPoints(ninth, ['z'])).toBe(0)
    expect(mockQuestionPoints(paper.questions[6]!, ['d', 'e'])).toBe(1.05)
    const disputed = paper.questions[91]!
    expect(mockQuestionPoints(disputed, ['d'])).toBe(1.5)
    expect(mockQuestionPoints(disputed, ['e'])).toBe(1.5)
    expect(mockQuestionPoints(disputed, ['d', 'e'])).toBe(0)
    const answers = Object.fromEntries(paper.questions.map(q => [q.id, q.format === 'single' ? q.correctChoiceIds.slice(0, 1) : q.correctChoiceIds]))
    expect(mockResult(paper, { ...empty, answers })).toEqual({ points: 150, maximumPoints: 150, fullyCorrect: 100, unanswered: 0 })
  })
})
