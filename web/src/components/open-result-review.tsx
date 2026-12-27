import { ArrowLeft, ArrowRight, Check, MessageCircleQuestion } from 'lucide-react'
import { useState, type ReactNode, type Ref } from 'react'

import { MarkdownContent } from '@/components/markdown-content'
import { disputedMockKeys } from '@/lib/study/answer-key'
import type { PlannedPaper } from '@/lib/study/mock-plan'
import type { MockAttempt, MockQuestion, mockResult } from '@/lib/study/open-mock'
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
  onRecord: (question: MockQuestion, choice: string) => void
  choices: ReactNode
  map: ReactNode
  answer: string
  keyLabel: string
  score: ReturnType<typeof mockResult>
  nextFlagged?: MockQuestion
  guide: ReactNode
}

export function OpenResultReview({ paper, attempt, plan, current, heading, navigate, onRecord, choices, map, answer, keyLabel, score, nextFlagged, guide }: Props) {
  const { question, missed, lesson, unflagged, instruction, seconds, reflection } = current
  const { id, number, printedNumber } = question
  const { pending, queue, forClass } = plan
  const [trail, setTrail] = useState<string[]>([])
  const index = paper.questions.indexOf(question)
  const original = !attempt.edition && paper.id !== '2019' ? paper.previousQuestions : undefined
  const unscored = (original ?? paper.questions).filter(item => item.unscored).length
  const newCount = plan.entries.filter(item => item.question.newForClass).length
  const newPending = pending.filter(item => item.question.newForClass).length
  const unmarked = queue.filter(item => item.unflagged).length
  const reversed = queue.filter(item => item.instruction).length
  const remaining = Math.ceil(pending.reduce((sum, entry) => sum + entry.seconds, 0) / 60)
  const next = pending[pending.indexOf(current) + 1] ?? pending.find(item => item !== current)
  const previous = trail.at(-1) ?? paper.questions[index - 1]?.id
  const disputed = paper.id !== '2023' && disputedMockKeys.has(id)

  function advance(choice?: 'ask' | 'got-it') {
    if (choice) onRecord(question, choice)
    if (next) {
      setTrail([...trail, id])
      navigate(next.question.id)
    }
  }

  return (
    <div className="openReview">
      <header className="openSummary">
        <div>
          <h2>{paper.title} results</h2>
          <p><span>{attempt.submittedAt === undefined ? 'Time expired' : 'Submitted'}</span> · {score.fullyCorrect} fully correct · {score.unanswered} unanswered{unscored > 0 && ` · ${unscored} unscored`}{paper.sourceGap && ' · Partial paper'}</p>
        </div>
        <div className="mockScore">{original && <span>Original score </span>}<strong>{score.points}</strong><span> / {score.maximumPoints} points</span></div>
      </header>
      {original && <p className="openEdition">Class numbering · {newCount < plan.entries.length && 'Your choices follow the answer text. '}{newCount > 0 && '“New for class” means no equivalent answer was available. '}Your original score is unchanged.</p>}
      {paper.notice && <p className="openEdition">{paper.notice}</p>}
      <section className="openProgress" aria-label="30 minute review">
        <div>
          <strong role="status">{pending.length ? `30 min review · ${pending.length} left` : queue.length ? 'Review complete' : 'Full credit'}</strong>
          {newPending > 0 ? <span>{pending.length - newPending} answers to check · {newPending} new for class</span>
            : pending.length > 0 && <span>About {remaining} min left at the suggested pace</span>}
          {queue.length > 0 && <progress value={queue.length - pending.length} max={queue.length} aria-label="Questions reviewed" />}
        </div>
        <p>{unmarked > 0 && <span>{unmarked} unflagged misses</span>}{reversed > 0 && <span>{reversed} wording checks</span>}<a href="#mock-question-map">All questions ↓</a></p>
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
            {question.newForClass ? 'New for class' : question.unscored ? 'Unscored' : question.originalCredit !== undefined ? 'Different key' : unflagged ? 'Missed · No flag' : missed ? 'Check this answer' : 'Matches key'}
          </span>
          {instruction && <strong className="openDirection">{instruction === 'True / false' ? 'Check each statement' : instruction === 'TRUE' ? 'Find what is TRUE' : instruction === 'Least' ? 'Look for the minimum' : `Find the exception · ${instruction}`}</strong>}
          {seconds > 0 && <small>Target {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</small>}
        </header>
        <div className="openColumns">
          <div className="openStem prepQuestion">
            <MarkdownContent markdown={question.promptMarkdown} />
            {choices}
          </div>

          <section className="openMethod" aria-label="Answer explanation">
            <div className="openAnswers">
              {!question.newForClass && <span>Your answer <strong>{answer}</strong></span>}
              {question.unscored ? <span>For discussion · No score</span> : <span>{paper.id === '2025' ? 'Class key' : paper.id === '2021' || paper.id === '2024' ? 'Suggested answer' : 'Answer key'} <strong>{keyLabel}</strong></span>}
            </div>
            {question.originalCredit !== undefined && <p className="openCaution">
              {question.originalCredit === null ? 'Your timed paper left this question unscored.' : question.originalCredit ? 'You earned credit on your timed paper.' : 'Your answer matches the class key. Your timed paper used a different key.'}
            </p>}
            {lesson ? <>
              <h4>{lesson.aim}</h4>
              <ol>{lesson.steps.map(step => <li key={step}>{step}</li>)}</ol>
              <div className="openTrap"><strong>Watch for this</strong><p>{lesson.trap}</p></div>
              {lesson.caution && <p className="openCaution"><strong>Key check</strong> · {lesson.caution}</p>}
              <div className="openCheck">
                <strong>Try it mentally</strong>
                <p>{lesson.check}</p>
                <p>{lesson.answer}</p>
              </div>
            </> : <MarkdownContent markdown={question.explanation} />}
            {disputed && <p className="openCaution">Disputed answer. Your score uses the published key.</p>}
            {guide}
          </section>
        </div>
        <nav className="openActions" aria-label="Result question navigation">
          <button className="secondaryAction compact" type="button" disabled={!previous} onClick={() => {
            setTrail(trail.slice(0, -1))
            navigate(previous!)
          }}><ArrowLeft size={16} /> Previous</button>
          {next && <button className="prepTextButton" type="button" onClick={() => advance()}>Next to review</button>}
          <button className="secondaryAction" type="button" aria-pressed={reflection === 'ask'} onClick={() => advance('ask')}>
            <MessageCircleQuestion size={17} /> Ask in class
          </button>
          <button className="primaryAction" type="button" aria-pressed={reflection === 'got-it'} onClick={() => advance('got-it')}>
            <Check size={17} /> Got it {next && <ArrowRight size={16} />}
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
