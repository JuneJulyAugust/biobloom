import { useState } from 'react'
import { ArrowLeft, Play } from 'lucide-react'
import { topics, type StudyTopic } from '@/content/mocks/open-study-topics'
import type { PlannedPaper } from '@/lib/study/mock-plan'
import { isMockFinished, mockResult, type MockAttempts } from '@/lib/study/open-mock'
import { openReviewPlan } from '@/lib/study/open-review'
import './open-study-guide.css'

function seconds(time: string) {
  return time.split(':').reduce((sum, part) => sum * 60 + Number(part), 0)
}

function Lesson({ topic }: { topic: StudyTopic }) {
  const [selected, setSelected] = useState<number>()
  const clip = selected === undefined ? undefined : topic.clips[selected]
  return <section className="mapLesson" aria-label={topic.title}>
    <h3>{topic.title}</h3>
    <p>{topic.rule}</p>
    <p>{topic.example}</p>
    <div className="mapRecall">
      <strong>Try without notes</strong>
      <p>{topic.test}</p>
      <details><summary>Check your reasoning</summary><p>{topic.answer}</p></details>
    </div>
    <h4>Webster · Watch a segment</h4>
    {topic.clips.map(([label, video, start, end], i) => <div className="mapClip" key={label}>
      <button type="button" aria-pressed={selected === i} onClick={() => setSelected(i === selected ? undefined : i)}>
        <Play size={15} aria-hidden="true" /><span>{label}</span><b>{start} – {end}</b>
      </button>
      <a href={'https://www.youtube.com/watch?v=' + video + '&t=' + seconds(start) + 's'} rel="noreferrer" target="_blank" aria-label={'Watch ' + label + ' on YouTube'}>YouTube ↗</a>
    </div>)}
    {clip && <>
      <iframe title={clip[0]} src={'https://www.youtube-nocookie.com/embed/' + clip[1] + '?start=' + seconds(clip[2]) + '&end=' + seconds(clip[3]) + '&autoplay=1'} allow="autoplay; encrypted-media" allowFullScreen />
      <small>Private video? Use the YouTube link with the student account. Stop at the listed end time.</small>
    </>}
    <h4>Read · Printed pages</h4>
    <p>{topic.reading}</p>
    <small>Vander’s Human Physiology, 15th ed. · Campbell Biology, 12th ed.</small>
  </section>
}

// The mixed 2026 paper follows the question classification in docs/audit/january-2027-original-mocks.md.
const sections = [
  { label: 'Cell biology', through: 10, mixed: [10, 12, 14, 17, 20, 24, 25, 29, 31, 32, 34, 36, 37, 41, 42] },
  { label: 'Plant biology', through: 18, mixed: [1, 21, 28, 30, 39, 46] },
  { label: 'Animal physiology', through: 30, mixed: [6, 8, 13, 16, 26, 40, 44, 47, 48] },
]

export function OpenStudyGuide({ papers, attempts, now, back }: {
  papers: PlannedPaper[]
  attempts: MockAttempts
  now: number
  back: () => void
}) {
  const [selectedTopic, setTopic] = useState<StudyTopic>()
  const rows = papers.flatMap(paper => {
    const attempt = attempts[paper.id]
    if (!/^\d{4}$/.test(paper.id) || !paper.playable || !attempt || !isMockFinished(attempt, now, paper.minutes)) return []
    return openReviewPlan(paper.id, paper.questions, attempt).entries.flatMap(({ question: q, instruction, missed }) => {
      const picked = attempt.answers[q.id]
      if (q.newForClass || q.unscored || q.originalCredit !== undefined || !picked?.length) return []
      const n = Number(q.printedNumber ?? q.number)
      const area = sections.find(s => paper.id === '2026' ? s.mixed.includes(n) : n <= s.through)?.label ?? 'Other topics'
      const labels = (ids: string[]) => q.choices.filter(c => ids.includes(c.id)).map(c => c.label).join('+')
      return [{
        year: Number(paper.id), n, area, missed, flag: attempt.flagged.includes(q.id),
        exception: instruction && ['FALSE', 'NOT', 'EXCEPT', 'INCORRECT', 'INCORRECTLY'].includes(instruction),
        picked: labels(picked), key: labels(q.correctChoiceIds),
      }]
    })
  })
  type Rows = typeof rows
  const misses = (set: Rows) => set.filter(row => row.missed).length
  const fraction = (set: Rows) => misses(set) + ' / ' + set.length
  const years = [...new Set(rows.map(row => row.year))]
  const priorities = topics.map(item => {
    const matches = rows.filter(row => item.questions[row.year]?.includes(row.n))
    const missedPapers = new Set(matches.filter(row => row.missed).map(row => row.year)).size
    return { item, matches, missedPapers }
  }).sort((a, b) => b.missedPapers - a.missedPapers)
  const { item: topic, matches: focus } = priorities.find(p => p.item === selectedTopic) ?? priorities[0]!
  const marked = rows.filter(row => row.flag)
  const exceptions = rows.filter(row => row.exception)
  const semi = papers.find(p => p.id === 'semi-2023')!
  const attempt = attempts[semi.id]
  const multi = semi.questions.filter(q => q.format === 'multiple')
  const single = semi.questions.filter(q => q.format === 'single')
  const near = attempt && multi.filter(q => {
    const selected = attempt.answers[q.id]
    return selected && q.choices.filter(c => selected.includes(c.id) !== q.correctChoiceIds.includes(c.id)).length === 1
  })
  return <div className="studyMap">
    <button className="prepBack" type="button" onClick={back}><ArrowLeft size={16} aria-hidden="true" /> All mock exams</button>
    <header>
      <span>Open exams · January practice</span>
      <h2>January study map</h2>
      <p>Choose a topic. Try the question before opening a clip. Two days later explain the same rule with a different example.</p>
    </header>
    {rows.length > 0 ? <section className="mapSnapshot" aria-label="Open results">
      <h3>{misses(rows)} misses in {rows.length} comparable answers</h3>
      <p>Opens included · {years.join(', ')}</p>
      <div className="mapStats">
        {[...sections.map(section => section.label), 'Other topics'].map(label => {
          const set = rows.filter(row => row.area === label)
          return <div key={label}><span>{label}</span><strong>{set.length ? fraction(set) + ' missed' : 'No answers yet'}</strong>
            {set.length > 0 && <progress max={set.length} value={misses(set)} aria-label={label + ' misses'} />}
          </div>
        })}
      </div>
      <p>Only completed Opens count. We skip blanks, unscored items, changed grades and unmatched class questions. The 2021 and 2024 keys are provisional. Subject estimates use question ranges through 2025 and individual topics for the mixed 2026 paper.</p>
      <div className="mapHabits">
        <div><h4>Use flags on the second pass</h4>
          <p>You missed {fraction(marked)} flagged and {fraction(rows.filter(row => !row.flag))} unflagged. For each flag, name the one fact that would change your choice before switching.</p></div>
        <div><h4>Read the last line first</h4>
          <p>You missed {fraction(exceptions)} negative instructions and {fraction(rows.filter(row => !row.exception))} other prompts. For EXCEPT, mark each statement true or false first. A miss alone cannot tell us whether you overlooked the word.</p></div>
      </div>
    </section> : <p className="prepNotice">Finish an Open to see your results alongside the topics.</p>}
    <section className="mapPlan">
      <h3>January recall plan</h3>
      <p>Allow 25 minutes on a study day. Spend five recalling, ten on the relevant part of a clip and ten working two examples. On mock days, save the recall check for after the paper.</p>
      <ol>
        <li><b>Jan 4–8</b> Work down the topic list, one per day. Compare two misses and name the clue that changes your answer. Save questions from the 2023 and 2021 Opens for class on Jan 9.</li>
        <li><b>Jan 11–17</b> Revisit the 2022 and 2020 Opens before class on Jan 16. For each flagged question, explain why the closest alternative fails.</li>
        <li><b>Jan 18–31</b> On non-mock days, alternate allele counts, kidney transport and a missed topic. Repeat after two and seven days. Retire a topic after two correct explanations without notes.</li>
      </ol>
    </section>
    <div className="mapColumns">
      <div className="mapTopics">
        <h3>Topics <small>Missed / answered</small></h3>
        <small>Topics missed on more Open papers come first. Each paper counts once per topic. The totals below count individual questions.</small>
        {priorities.map(({ item, matches: set }) => {
          return <button key={item.title} type="button" aria-pressed={topic === item}
            onClick={() => {
              setTopic(item)
              document.getElementById('topic-study')?.scrollIntoView?.({ block: 'start' })
            }}>
            <span>{item.title}</span><b>{set.length ? fraction(set) : '—'}</b>
          </button>
        })}
      </div>
      <div id="topic-study">
        <Lesson topic={topic} key={topic.title} />
        {focus.length > 0 && <section className="mapEvidence">
          <h4>Open questions · Your choice → key</h4>
          <div>{focus.map(row => <span key={row.year + '-' + row.n} data-missed={row.missed}>
            {row.year} Q{row.n} · {row.picked} → {row.key} {row.missed ? '×' : '✓'}
          </span>)}</div>
        </section>}
      </div>
    </div>
    {attempt && isMockFinished(attempt, now, semi.minutes) && <section className="mapPlan">
      <h3>2023 Semifinal · Separate the formats</h3>
      <p>You got {mockResult({ questions: single }, attempt).fullyCorrect} of {single.length} single-answer questions and {mockResult({ questions: multi }, attempt).fullyCorrect} of {multi.length} select-all questions fully correct. Of the select-all misses, {near?.length} were one option away. Each set requires an exact match. The five grouped true/false items use a separate partial-credit rule.</p>
      <p>For Q26, distinguish adrenal cortex from medulla. Then try 2025 Open Q20 with the same tissue map. The prompts ask opposite kinds of questions.</p>
    </section>}
    <section className="mapPlan">
      <h3>What carries over to the Open?</h3>
      {years.includes(2026) && <p>Compare 2026 Open Q3 with 2022 Semifinal Q103. Both use snapdragons. Identify which quantities each problem gives you. Under Hardy–Weinberg equilibrium, the frequency of a homozygote is the square of the allele frequency.</p>}
      {years.includes(2023) && <p>Compare 2023 Open Q48 with 2022 Semifinal Q54. Both use mark–recapture. Identify the sample, the marked group and the denominator each time.</p>}
      <p>Across 199 available Open questions from 2023–26 and earlier Semifinals from 2020 onward, we found no exact repeats of both the prompt and choices after normalizing punctuation and case. That comparison cannot rule out adaptations.</p>
    </section>
  </div>
}
