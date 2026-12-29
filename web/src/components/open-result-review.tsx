import { ArrowLeft, ArrowRight, Check, MessageCircleQuestion } from 'lucide-react'
import { useState, type ReactNode, type Ref } from 'react'

import { MockEvidence } from './mock-evidence'
import { MarkdownContent } from '@/components/markdown-content'
import { researchConnections } from '@/content/mocks/research-connections'
import { originalClues } from '@/content/mocks/original-clues'
import { retestResults } from '@/lib/study/december-retest'
import { disputedMockKeys } from '@/lib/study/answer-key'
import type { PlannedPaper } from '@/lib/study/mock-plan'
import { mockQuestionPoints, type MockAttempt, type MockQuestion, type mockResult } from '@/lib/study/open-mock'
import { MockLessonReview } from './original-mock-review'
import type { openReviewPlan } from '@/lib/study/open-review'
import './open-result-review.css'

type Plan = ReturnType<typeof openReviewPlan>
type Props = {
  paper: PlannedPaper
  attempt: MockAttempt
  plan: Plan
  current: Plan['entries'][number]
  heading: Ref<HTMLHeadingElement>
  navigate: (id: string) => void
  onRecord: (question: MockQuestion, choice: string | number) => void
  choices: ReactNode
  map: ReactNode
  answer: string
  keyLabel: string
  score: ReturnType<typeof mockResult>
  nextFlagged?: MockQuestion
  guide: ReactNode
}

function readingCue(instruction: string, question: MockQuestion) {
  switch (instruction) {
    case 'True / false': return 'Judge each statement separately'
    case 'True or false': return 'Decide whether the statement is true or false'
    case 'Contrast': return 'Check both groups · the claim must fit only the first'
    case 'Both extremes': return 'Find the greatest first, then the least'
    case 'TRUE': return question.format === 'single' ? 'Find what is TRUE' : 'Find all true statements'
    case 'Least': return 'Compare all choices · choose the least'
    case 'INCORRECTLY': return 'Find the mismatched pair'
    default: return `Find the exception · ${instruction}`
  }
}

export function OpenResultReview({ paper, attempt, plan, current, heading, navigate, onRecord, choices, map, answer, keyLabel, score, nextFlagged, guide }: Props) {
  const { question, missed, lesson, unflagged, instruction, seconds, reflection } = current
  const { id, number, printedNumber } = question
  const { pending, queue, forClass, session } = plan
  const selected = attempt.answers[id]
  const keyed = question.lesson?.reasons && question.choices.find(choice => question.correctChoiceIds.includes(choice.id))
  const pick = keyed && missed ? question.choices.findIndex(choice => selected?.includes(choice.id)) : -1
  const rejected = question.choices[pick]
  const exception = instruction === 'NOT' || instruction === 'EXCEPT' || instruction === 'FALSE' || instruction === 'INCORRECT'
  const firstMove = question.lesson?.reasons && question.lesson.foundation ? originalClues[id] : undefined
  const cue = lesson?.aim ?? firstMove ?? (question.lesson?.reasons ? question.lesson.bridge : question.lesson?.concept ?? question.hints[0]?.body)
  const connection = researchConnections[id]
  const points = mockQuestionPoints(question, selected)
  const maximum = question.points ?? 1
  const written = question.format === 'written'
  const keySource = question.retest?.year === '2025' && !question.retest.classItem ? 'BioBloom practice key'
    : question.retest?.year === '2024' ? 'Suggested answer' : paper.id === 'semi-2025' ? 'BioBloom suggestion' : paper.id === '2025' ? 'Class key'
    : paper.id === '2021' || paper.id === '2024' ? 'Suggested answer'
    : question.correctChoiceIds.length > 1 && question.format === 'single' ? 'Accepted answers' : 'Answer key'
  const breakdown = paper.id === 'dec-retest' ? retestResults(paper.questions, attempt) : []
  const repeats = breakdown.filter(entry => entry.group !== 'new')
  const [trail, setTrail] = useState<string[]>([])
  const index = paper.questions.indexOf(question)
  const original = !attempt.edition && paper.id !== '2019' ? paper.previousQuestions : undefined
  const unscored = (original ?? paper.questions).filter(item => item.unscored).length
  const newCount = plan.entries.filter(item => item.question.newForClass).length
  const newPending = pending.filter(item => item.question.newForClass).length
  const unmarked = queue.filter(item => item.unflagged)
  const exceptions = plan.exceptions.filter(item => item.missed)
  const remaining = Math.ceil(session.reduce((sum, entry) => sum + entry.seconds, 0) / 60)
  const areas = new Set(pending.flatMap(item => item.question.lesson ? [item.question.lesson.area] : []))
  const itinerary = pending.length ? pending : queue
  const next = itinerary[itinerary.indexOf(current) + 1] ?? itinerary.find(item => item !== current)
  const previous = trail.at(-1) ?? paper.questions[index - 1]?.id
  const disputed = paper.id !== '2023' && paper.id !== '2024' && disputedMockKeys.has(id)

  function revisit(group: Plan['entries']) {
    const item = group[group.indexOf(current) + 1] ?? group[0]!
    if (item === current) return
    setTrail([...trail, id])
    navigate(item.question.id)
  }

  function advance(choice?: 'ask' | 'got-it') {
    if (choice) onRecord(question, choice)
    if (next && (!choice || pending.length)) {
      setTrail([...trail, id])
      navigate(next.question.id)
    }
  }

  const explanation = (
    <>
      <div className="openAnswers">
        {!question.newForClass && !written && <span>{question.retest ? 'Source letter' : 'Your answer'} <strong>{answer}</strong></span>}
        {question.retest && selected && <span>Retest choice <strong>{selected.map(id => question.retest!.retestLabels[id]).join(', ')}</strong></span>}
        {question.unscored
          ? <span><span>{written ? paper.id === 'semi-2021' ? 'Published rubric summary' : 'BioBloom study guide · Unofficial' : 'No unambiguous choice'}</span> · Unscored</span>
          : <span><span>{keySource}</span> <strong>{keyLabel}</strong></span>}
        {question.lesson && points !== null && <span>{points} / {maximum} {maximum === 1 ? 'point' : 'points'}</span>}
      </div>
      {question.originalCredit !== undefined && <p className="openCaution">
        {question.originalCredit === null ? 'Your timed paper left this question unscored.' : question.originalCredit ? 'You earned credit on your timed paper.' : 'Your answer matches the class key. Your timed paper used a different key.'}
      </p>}
      {lesson ? <>
        <h4>Work from the evidence</h4>
        {lesson.foundation && <div className="openFoundation"><strong>Core concept</strong><p>{lesson.foundation}</p></div>}
        <ol>{lesson.steps.map(step => <li key={step}>{step}</li>)}</ol>
      </> : <>
        {question.lesson && <>
          <h4>Concept review · {question.lesson.area}</h4>
          {question.lesson.reasons ? <>
            <div className="openFoundation">
              <strong>Core concept</strong>
              {question.lesson.foundation && <p>{question.lesson.foundation}</p>}
              <p>{question.lesson.concept}</p>
            </div>
            {firstMove && <div><strong>Work from the evidence</strong><p>{question.lesson.bridge}</p></div>}
          </> : null}
        </>}
        <div className="openSolution">
          <strong>{question.unscored ? 'Compare your reasoning' : 'Worked solution'}</strong>
          {keyed && <p className="originalAnswer">
            <b>{exception ? 'Exception' : 'Answer'} {keyed.label}</b> {keyed.text}
          </p>}
          <MarkdownContent markdown={question.explanation} />
          {rejected && <div className="originalContrast">
            <b>You chose {rejected.label}</b> {rejected.text}
            <p>{question.lesson!.reasons![pick]}</p>
          </div>}
        </div>
      </>}
      {lesson && <>
        {(!missed || !selected || lesson.focus) && <div className="openTrap"><strong>Watch for this</strong><p>{lesson.trap}</p></div>}
        {lesson.caution && <p className="openCaution"><strong>Key check</strong> · {lesson.caution}</p>}
        <div className="openCheck">
          <strong>Try it mentally</strong>
          <p>{lesson.check}</p>
          <p>{lesson.answer}</p>
        </div>
      </>}
      {connection && <div className="openCheck">
        <strong>Apply it to research</strong>
        <p>{connection[1]}</p>
        <a href={connection[0].url} target="_blank" rel="noreferrer">{connection[0].label} ↗</a>
      </div>}
      {disputed && <p className="openCaution">Disputed answer. Your score uses the published key.</p>}
      {guide}
    </>
  )

  return (
    <div className="openReview">
      <header className="openSummary">
        <div>
          <h2>{paper.title} results</h2>
          <p><span>{attempt.submittedAt === undefined ? 'Time expired' : 'Submitted'}</span> · {score.fullyCorrect} fully correct · {score.unanswered} unanswered{unscored > 0 && ` · ${unscored} unscored`}{paper.sourceGap && ' · Partial paper'}</p>
        </div>
        <div className="mockScore">{original && <span>Original score </span>}<strong>{score.points}</strong><span> / {score.maximumPoints} points</span></div>
      </header>
      {breakdown.length > 0 && <section className="retestResults" aria-label="Retest comparison">
        <strong>Corrected {repeats.reduce((n, r) => n + r.correct, 0)} of {repeats.reduce((n, r) => n + r.total, 0)} previous misses</strong>
        <div>{breakdown.map(({ group, correct, total }) => <div key={group}>
          <span>{group === 'new' ? 'New · 2025 class' : group === '2024' ? '2024 · provisional' : group}</span>
          <b>{correct} / {total}</b>
          <progress value={correct} max={total} aria-label={group + ' correct'} />
        </div>)}</div>
        <p>Original scores are unchanged. Review uses source letters again so the explanations line up. Your answers follow the option text. Counts use each paper’s key, including disputed items such as 2019 Q21.</p>
      </section>}
      {original && <p className="openEdition">Class numbering · {newCount < plan.entries.length && 'Your choices follow the answer text. '}{newCount > 0 && '“New for class” means no equivalent answer was available. '}Your original score is unchanged.</p>}
      {paper.notice && <p className="openEdition">{paper.notice}</p>}
      <section className="openProgress" aria-label="30 minute review">
        <div>
          <strong role="status">{pending.length ? `30 min review · ${pending.length} left to review` : queue.length ? 'Review complete' : 'Full credit'}</strong>
          {newPending > 0 ? <span>{pending.length - newPending} answers to check · {newPending} new for class</span>
            : pending.length > 0 && <span>{pending.length > session.length && <>{session.length} this round · </>}About {remaining} min left at the suggested pace</span>}
          {queue.length > 0 && <progress value={queue.length - pending.length} max={queue.length} aria-label="Questions reviewed" />}
        </div>
        <p>
          {unmarked.length > 0 && <button type="button" className="prepTextButton"
            disabled={unmarked.length === 1 && unmarked[0] === current} onClick={() => revisit(unmarked)}>
            Unflagged misses · {unmarked.length}
          </button>}
          {exceptions.length > 0 && <button type="button" className="prepTextButton"
            disabled={exceptions.length === 1 && exceptions[0] === current} onClick={() => revisit(exceptions)}>
            Exception questions · {exceptions.length} of {plan.exceptions.length} missed
          </button>}
          <a href="#mock-question-map">All questions ↓</a>
        </p>
      </section>

      {forClass.length > 0 && <div className="openAsk">
        <strong>Ask in class</strong>
        {forClass.map(({ question: item }) => <button type="button" key={item.id} className="secondaryAction compact" onClick={() => navigate(item.id)}>
          Q{item.printedNumber ?? item.number}
        </button>)}
      </div>}

      <article className="openSheet">
        <header>
          <h3 ref={heading} tabIndex={-1}>Question {printedNumber ?? number}</h3>
          <span className="prepBadge" data-tone={question.unscored || question.newForClass || question.originalCredit !== undefined ? 'neutral' : missed ? 'amber' : 'green'}>
            {question.newForClass ? 'New for class' : question.unscored ? 'Unscored' : question.originalCredit !== undefined ? 'Different key' : unflagged ? 'Check answer · No flag' : missed ? 'Check this answer' : 'Matches key'}
          </span>
          {question.retest && <strong>{question.retest.year} Open · {question.retest.firstAnswer ? 'Original' : 'New for class'} Q{question.retest.number} · Source letters</strong>}
          {instruction && <strong className="openDirection">{readingCue(instruction, question)}</strong>}
          {seconds > 0 && <small>Target {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</small>}
        </header>
        <div className="openColumns">
          <div className="openStem prepQuestion">
            <MarkdownContent markdown={question.promptMarkdown} />
            {question.plot && <MockEvidence plot={question.plot} />}
            {cue && <div className="openCue"><strong>First move</strong><p>{cue}</p></div>}
            {choices}
          </div>

          <section className="openMethod" aria-label="Answer explanation">
            {explanation}
            {question.lesson && <MockLessonReview question={question} attempt={attempt} onRecord={choice => onRecord(question, choice)} />}
          </section>
        </div>
        <nav className="openActions" aria-label="Result question navigation">
          <button className="secondaryAction compact" type="button" disabled={!previous} onClick={() => {
            setTrail(trail.slice(0, -1))
            navigate(previous!)
          }}><ArrowLeft size={16} /> Previous</button>
          {next && <button className="prepTextButton" type="button" onClick={() => advance()}>{pending.length ? 'Next to review' : 'Revisit next'}</button>}
          <button className="secondaryAction" type="button" aria-pressed={reflection === 'ask'} onClick={() => advance('ask')}>
            <MessageCircleQuestion size={17} /> Ask in class
          </button>
          <button className="primaryAction" type="button" aria-pressed={reflection === 'got-it'} onClick={() => advance('got-it')}>
            <Check size={17} /> Got it {next && pending.length > 0 && <ArrowRight size={16} />}
          </button>
        </nav>
      </article>

      <aside className="openMap prepSurface" id="mock-question-map" tabIndex={-1} aria-label="Answer breakdown">
        <div className="openMapTitle">
          <h3>Question map</h3>
          <div className="mockLegend">
            <span><i data-state="correct" /> Matches key</span><span><i data-state="missed" /> Check answer</span>
            {newCount > 0 && <span><i data-state="new for class" /> New for class</span>}
            {paper.questions.some(q => q.originalCredit !== undefined) && <span><i data-state="different key" /> Different key</span>}
            {score.unanswered > 0 && <span><i /> Blank</span>}{paper.questions.some(q => q.unscored) && <span><i data-state="unscored" /> Unscored</span>}
            <span>Underline = reviewed</span>
          </div>
          {nextFlagged && <button type="button" className="prepTextButton" onClick={() => { setTrail([]); navigate(nextFlagged.id) }}>Next flagged</button>}
        </div>
        {areas.size > 1 && <div className="openAsk">
          <strong>Review by subject</strong>
          {[...areas].map(area => {
            const group = pending.filter(item => item.question.lesson?.area === area)
            return <button key={area} type="button" className="secondaryAction compact"
              onClick={() => revisit(group)}>
              {area} · {group.length}
            </button>
          })}
        </div>}
        {map}
        <small>Review marks leave your timed answers and score unchanged.</small>
        {original && <details className="openArchive">
          <summary>Original response record</summary>
          <p>These are the numbers and letters on your timed paper.</p>
          <ol>{original.map(item => <li key={item.id}>Q{item.number} <strong>{attempt.answers[item.id]?.map(value => value.toUpperCase()).join(', ') ?? '—'}</strong></li>)}</ol>
        </details>}
      </aside>
    </div>
  )
}
