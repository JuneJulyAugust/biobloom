import {
  ArrowLeft, ArrowRight, Check, ClipboardList, Clock3, Flag, LockKeyhole, Play,
} from 'lucide-react'
import { memo, useEffect, useMemo, useRef, useState } from 'react'

import { MarkdownContent } from '@/components/markdown-content'
import { useStudyShortcuts } from '@/components/use-study-shortcuts'
import { MockLessonReview } from './original-mock-review'
import { OpenResultReview } from './open-result-review'
import { openReviewPlan } from '@/lib/study/open-review'
import { useMockAttempts } from './use-mock-attempts'
import { needsReview, recordMockReview } from '@/lib/study/original-review'
import { reviewDateInEasternTime, reviewDateLabel } from '@/lib/review/december-inputs'
import { buildMockPlan, paperForAttempt, timedResult, type PlannedPaper } from '@/lib/study/mock-plan'
import { springLightClassTime, springLightScheduleUrl } from '@/lib/study/mock-schedule'
import { acceptsEitherChoice, disputedMockKeys } from '@/lib/study/answer-key'
import { canUndoMockStart, updateMockAttempt } from '@/lib/study/mock-attempt-storage'
import {
  buildOpenMockPapers,
  isMockFinished,
  mockQuestionPoints,
  mockRemainingSeconds,
  openMockQuestionCount,
  type MockAttempt,
  type MockAttempts,
  type MockOnlyPaper,
  type MockQuestion,
} from '@/lib/study/open-mock'
import type { ChapterDetail } from '@/lib/study/types'

// Keep figures mounted while the timer ticks and the student marks answers.
const ExamMarkdown = memo(MarkdownContent)

type MockWorkspaceProps = {
  chapters: ChapterDetail[]
  mockOnlyPapers?: MockOnlyPaper[]
  studentId: string
  paperId: string | null
  onSelectPaper: (id: string | null) => void
  guideHref: (chapterId: string, documentId: string) => string
}

function formatTimer(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

function answeredCount(paper: PlannedPaper, attempt: MockAttempt) {
  return paper.questions.filter((question) => attempt.answers[question.id] !== undefined).length
}

export function OpenMockWorkspace({ chapters, mockOnlyPapers, studentId, paperId, onSelectPaper, guideHref }: MockWorkspaceProps) {
  const catalog = useMemo(() => buildMockPlan(buildOpenMockPapers(chapters, mockOnlyPapers)), [chapters, mockOnlyPapers])
  const { attempts, enabled, notice, loading, offline, save } = useMockAttempts(studentId)
  const [now, setNow] = useState(() => Date.now())
  const papers = catalog.map(paper => paperForAttempt(paper, attempts[paper.id], now))
  const [storageError, setStorageError] = useState(false)
  const hasRunningAttempt = papers.some(({ id, minutes, playable }) => {
    const saved = attempts[id]
    return playable && saved && !isMockFinished(saved, now, minutes)
  })

  useEffect(() => {
    if (!hasRunningAttempt) return
    const tick = () => setNow(Date.now())
    const handle = window.setInterval(tick, 1_000)
    window.addEventListener('focus', tick)
    return () => {
      window.clearInterval(handle)
      window.removeEventListener('focus', tick)
    }
  }, [hasRunningAttempt])

  const paper = papers.find((candidate) => candidate.id === paperId && candidate.playable)
  const attempt = paper ? attempts[paper.id] : undefined
  const workspace = useRef<HTMLElement>(null)
  const started = !!attempt
  const finished = paper && attempt ? isMockFinished(attempt, now, paper.minutes) : false
  useEffect(() => {
    if (paperId) workspace.current?.scrollIntoView?.({ block: 'start' })
    else document.documentElement.scrollTo?.(0, 0)
  }, [paperId, started, finished])
  const unscoredCount = paper?.questions.filter((question) => question.unscored).length ?? 0
  const writtenCount = paper?.questions.filter(question => question.format === 'written').length ?? 0

  function write(update: (current: MockAttempt | undefined, changedAt: number) => MockAttempt | undefined | null, id = paper?.id) {
    if (!id) return
    try {
      setNow(updateMockAttempt(studentId, id, update, enabled))
      save()
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }

  function start() {
    if (!paper) return
    write((current, changedAt) => current ?? {
      ...(paper.previousQuestions && { edition: 'class' as const }),
      startedAt: changedAt,
      answers: {},
      flagged: [],
      currentQuestionId: paper.questions[0]!.id,
    })
  }

  function edit(update: (current: MockAttempt, changedAt: number) => MockAttempt) {
    write((current, changedAt) => {
      if (!paper || !current || isMockFinished(current, changedAt, paper.minutes)) return current
      return update(current, changedAt)
    })
  }

  function selectPaper(id: string | null) {
    setNow(Date.now())
    setStorageError(false)
    onSelectPaper(id)
  }

  if (loading || (offline && !attempt && (paper || !Object.keys(attempts).length))) {
    return <section className="prepWorkspace" aria-label="Mock exams">{notice}</section>
  }

  return (
    <section ref={workspace} className="prepWorkspace" aria-label="Mock exams">
      {notice}
      {storageError && <p className="prepNotice" role="alert">The browser could not save this change. Check that local storage is available and try again.</p>}
      {!paper ? (
        <MockLibrary papers={papers} attempts={attempts} now={now} onOpen={selectPaper} sync={enabled} offline={offline}
          onUndo={(id, startedAt) => write(current => current?.startedAt === startedAt ? null : current, id)} />
      ) : (
        <>
          <button className="prepBack" type="button" onClick={() => selectPaper(null)}>
            <ArrowLeft aria-hidden="true" size={16} /> All mock exams
          </button>
          {!attempt ? (
            <section className="prepSurface mockIntro" aria-labelledby="mock-year-title">
              <div className="mockIntroMain">
                <span className="prepIcon"><ClipboardList aria-hidden="true" size={26} /></span>
                <h2 id="mock-year-title">{paper.title}</h2>
                <div className="prepFacts">
                  <span><Clock3 aria-hidden="true" size={17} /> {paper.minutes} minutes</span>
                  <span><ClipboardList aria-hidden="true" size={17} /> {paper.questions.length} questions</span>
                </div>
                <p className="prepMuted">Practice on {reviewDateLabel(paper.date)}{paper.classDate ? ` · Class on ${reviewDateLabel(paper.classDate)} · ${springLightClassTime(paper.classDate)}` : ' · Sunday mock'}</p>
                {paper.notice && <p className="prepNotice">{paper.notice}</p>}
                {paper.questions[0]?.lesson && <p>After the exam, review the concept and try a new example. Retry missed, blank or flagged questions before seeing the worked solution. Your timed score stays the same.</p>}
                {paper.sourceGap && <p className="prepNotice">{paper.sourceGap} missing from the source paper. The score uses the {paper.questions.length} available questions.</p>}
                {unscoredCount > 0 && <p className="prepNotice">The score uses {paper.questions.length - unscoredCount} questions. The {unscoredCount} unscored questions are included in the exam and answer review.</p>}
                <button type="button" className="primaryAction" onClick={start}><Play aria-hidden="true" size={16} /> Start {paper.minutes}-minute mock</button>
              </div>
              <div className="mockIntroGuide">
                <h3>How it works</h3>
                <ul className="mockRules">
                  {writtenCount > 0 && <li>Reserve time for {writtenCount} written questions. Type your answers and check them after submission. They are self-graded.</li>}
                  <li>Jump between questions and flag any you want to revisit.</li>
                  <li>{enabled ? 'Wait for “Synced to account” before switching devices.' : 'Your answers save in this browser.'} The timer keeps running if you leave or reload.</li>
                  <li>Submit when ready. When time runs out, your saved answers become final.</li>
                </ul>
                <div className="mockKeyboardHelp">
                  <h3>Keyboard</h3>
                  <dl className="mockKeys">
                    <div><dt><kbd>A</kbd>–<kbd>E</kbd></dt><dd>Choose an answer</dd></div>
                    <div><dt><kbd>←</kbd> <kbd>→</kbd></dt><dd>Previous or next question</dd></div>
                    <div><dt><kbd>Enter</kbd></dt><dd>Next question</dd></div>
                  </dl>
                </div>
              </div>
            </section>
          ) : finished ? (
            <MockScorecard paper={paper} attempt={attempt} guideHref={guideHref} chapters={chapters}
              key={paper.id} onRecord={(question, choice) => write((current, changedAt) =>
                current && recordMockReview(current, question, choice, changedAt))} />
          ) : (
            <MockExam
              paper={paper}
              attempt={attempt}
              remainingSeconds={mockRemainingSeconds(attempt, now, paper.minutes)}
              onNavigate={(id) => edit((current) => ({ ...current, currentQuestionId: id }))}
              onFlag={(id) => edit((current) => ({
                ...current,
                flagged: current.flagged.includes(id) ? current.flagged.filter((flag) => flag !== id) : [...current.flagged, id],
              }))}
              onAnswer={(question, change) => edit((current) => {
                const answers = { ...current.answers }
                const next = change(answers[question.id])
                if (next === undefined) delete answers[question.id]
                else answers[question.id] = next
                return { ...current, answers }
              })}
              onSubmit={() => edit((current, changedAt) => ({ ...current, submittedAt: changedAt }))}
            />
          )}
        </>
      )}
    </section>
  )
}

function MockLibrary({ papers, attempts, now, onOpen, onUndo, sync, offline }: {
  sync: boolean
  offline: boolean
  onUndo: (id: PlannedPaper['id'], startedAt: number) => void
  papers: PlannedPaper[]
  attempts: MockAttempts
  now: number
  onOpen: (id: string) => void
}) {
  const today = reviewDateInEasternTime(new Date(now))
  const playable = papers.filter(paper => paper.playable)
  const classPapers = papers.filter(paper => paper.classDate).length
  const completed = playable.filter(paper => {
    const attempt = attempts[paper.id]
    return attempt && isMockFinished(attempt, now, paper.minutes)
  }).length
  const running = playable
    .filter(paper => attempts[paper.id] && !isMockFinished(attempts[paper.id]!, now, paper.minutes))
    .toSorted((a, b) => attempts[b.id]!.startedAt - attempts[a.id]!.startedAt)[0]
  const fresh = playable.filter(paper => !attempts[paper.id])
  const next = running ?? fresh.find(paper => paper.date >= today) ?? fresh[0]
  const groups = [
    { title: 'December 2026', month: '2026-12' },
    { title: 'January 2027', month: '2027-01' },
  ]

  return (
    <>
      <header className="prepHero prepHeroArtwork mockLibraryHero">
        <div>
          <h2>Mock exam plan</h2>
          <p>{classPapers} class papers · <span>{papers.length - classPapers} Sunday mocks</span></p>
          <p>{completed} of {playable.length} timed exams complete</p>
        </div>
      </header>
      {next && !offline && <MockNextStepCard paper={next} attempt={attempts[next.id]} now={now} onOpen={onOpen} />}
      <p className="mockScheduleNote">Practice dates come first. <a href={springLightScheduleUrl} target="_blank" rel="noreferrer">SpringLight class dates</a> appear below each paper. {sync ? 'Missing a past result? Open BioBloom once in the browser you used for that exam.' : 'Progress saves in this browser.'}</p>
      {groups.map(({ title, month }) => (
        <section className="mockShelf" aria-label={title} key={month}>
          <h3>{title}</h3>
          <div className="mockPaperList">
            {papers.filter(paper => paper.date.startsWith(month)).map((paper) => {
              const attempt = attempts[paper.id]
              const finished = attempt && isMockFinished(attempt, now, paper.minutes)
              const count = paper.questions.length
              const result = finished && paper.playable ? timedResult(paper, attempt) : null
              const status = !paper.playable ? count ? 'Incomplete import' : 'Awaiting import'
                : finished ? 'Completed' : attempt ? 'In progress' : offline ? 'Sync needed' : paper.sourceGap ? 'Partial paper' : 'Ready'
              const pending = finished ? paper.questions.filter(question => needsReview(question, attempt)).length : 0
              const action = finished ? pending && paper.questions[0]?.lesson ? 'Review exam' : 'View results' : attempt ? 'Resume exam' : 'Open paper'

              return (
                <article className="mockPaperCard" key={paper.id} data-unavailable={!paper.playable} data-today={paper.date === today}>
                  <time dateTime={paper.date}>
                    {reviewDateLabel(paper.date)}
                    <small>{paper.date === today ? 'Today' : new Date(paper.date).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })}</small>
                  </time>
                  <div className="mockPaperDetails">
                    <h4>{paper.title}</h4>
                    <p>{paper.classDate ? `Class on ${reviewDateLabel(paper.classDate)} · ${springLightClassTime(paper.classDate)}` : 'Sunday mock'}
                      {count > 0 && (paper.playable ? ` · ${count} questions · ${paper.minutes} min` : ` · ${count} of ${openMockQuestionCount} questions loaded`)}</p>
                    {result && <strong className="mockCardScore">{result.points} / {result.maximumPoints} points{(paper.id === '2021' || paper.id === '2024' || paper.id === 'semi-2025') && ' · Provisional'}{pending > 0 && ' · ' + pending + ' to review'}</strong>}
                    {attempt && !finished && paper.playable && <span className="mockCardScore">{answeredCount(paper, attempt)} / {count} answered</span>}
                    {attempt && canUndoMockStart(attempt) && (
                      <button type="button" className="prepTextButton" aria-label={'Undo empty start for ' + paper.title}
                        onClick={() => onUndo(paper.id, attempt.startedAt)}>Undo empty start</button>
                    )}
                    {paper.sourceGap && <p>{paper.sourceGap} missing</p>}
                  </div>
                  <span className="prepBadge" data-tone={finished ? 'green' : attempt || paper.sourceGap ? 'amber' : 'neutral'}>{status}</span>
                  {paper.playable ? (
                    <button type="button" disabled={offline && !attempt} className="secondaryAction" aria-label={`${action} for ${paper.title.replace(' USABO Open', '')}`} onClick={() => onOpen(paper.id)}>
                      {finished && pending && !paper.questions[0]?.lesson ? '30 min review' : action}<ArrowRight aria-hidden="true" size={16} />
                    </button>
                  ) : <span className="mockUnavailable"><LockKeyhole aria-hidden="true" size={15} /> Unavailable</span>}
                </article>
              )
            })}
          </div>
        </section>
      ))}
    </>
  )
}

function MockNextStepCard({ paper, attempt, now, onOpen }: {
  paper: PlannedPaper
  attempt?: MockAttempt
  now: number
  onOpen: (id: string) => void
}) {
  const count = paper.questions.length
  const answered = attempt ? answeredCount(paper, attempt) : 0
  return (
    <section className="upNextCard" aria-labelledby="mock-next-title">
      <div className="upNextBody">
        <p className="eyebrow">{attempt ? 'Exam in progress' : 'Suggested next paper'}</p>
        <h3 id="mock-next-title">{paper.title}</h3>
        {attempt ? (
          <div className="upNextProgress">
            <span className="dashboardProgressTrack" aria-hidden="true">
              <span style={{ width: `${(100 * answered) / count}%` }} />
            </span>
            <span>{answered} / {count} answered · {formatTimer(mockRemainingSeconds(attempt, now, paper.minutes))} left</span>
          </div>
        ) : (
          <p className="prepMuted">{reviewDateLabel(paper.date)} · {count} questions · {paper.minutes} minutes{!paper.classDate && ' · Sunday mock'}</p>
        )}
      </div>
      <div className="upNextActions">
        <button type="button" className="primaryAction" onClick={() => onOpen(paper.id)}>
          {attempt ? 'Resume exam' : 'Open paper'}<ArrowRight aria-hidden="true" size={16} />
        </button>
      </div>
    </section>
  )
}

type MockExamProps = {
  paper: PlannedPaper
  attempt: MockAttempt
  remainingSeconds: number
  onNavigate: (id: string) => void
  onFlag: (id: string) => void
  onAnswer: (question: MockQuestion, change: (value: string[] | undefined) => string[] | undefined) => void
  onSubmit: () => void
}

function nextMatching(questions: MockQuestion[], index: number, matches: (question: MockQuestion) => boolean) {
  return [...questions.slice(index + 1), ...questions.slice(0, index)].find(matches)
}

function MockExam({ paper, attempt, remainingSeconds, onNavigate, onFlag, onAnswer, onSubmit }: MockExamProps) {
  const [confirming, setConfirming] = useState(false)
  const questionHeading = useRef<HTMLHeadingElement>(null)
  const finishButton = useRef<HTMLButtonElement>(null)
  const index = Math.max(0, paper.questions.findIndex((question) => question.id === attempt.currentQuestionId))
  const question = paper.questions[index]!
  const answer = attempt.answers[question.id]
  const answered = answeredCount(paper, attempt)
  const unanswered = paper.questions.length - answered
  const flagged = !question.newForClass && attempt.flagged.includes(question.id)
  const blank = nextMatching(paper.questions, index, q => attempt.answers[q.id] === undefined)
  const marked = nextMatching(paper.questions, index, q => !q.newForClass && attempt.flagged.includes(q.id))

  function navigate(id: string) {
    setConfirming(false)
    onNavigate(id)
    questionHeading.current?.focus()
    questionHeading.current?.scrollIntoView?.({ block: 'nearest' })
  }

  function choose(choiceId: string) {
    setConfirming(false)
    onAnswer(question, (current) => {
      if (question.format === 'single') return [choiceId]
      const selected = current ?? []
      const next = selected.includes(choiceId)
        ? selected.filter((id) => id !== choiceId)
        : [...selected, choiceId]
      return next.length ? next : undefined
    })
  }

  useStudyShortcuts(question.choices.map((choice) => choice.label), (shortcut) => {
    if (confirming) return
    switch (shortcut.kind) {
      case 'choice':
        choose(question.choices[shortcut.index]!.id)
        return
      case 'previous':
        if (index > 0) navigate(paper.questions[index - 1]!.id)
        return
      case 'next':
      case 'submit':
        if (index + 1 < paper.questions.length) navigate(paper.questions[index + 1]!.id)
    }
  })

  return (
    <>
      <header className="prepHero mockExamHeader">
        <div>
          <h2>{paper.title}</h2>
          <p><strong>{answered} / {paper.questions.length}</strong> answered · {attempt.flagged.length} flagged</p>
        </div>
        <div className="mockTimer" data-low={remainingSeconds <= 300} role="timer" aria-label="Time remaining">
          <Clock3 aria-hidden="true" size={20} />
          <span><small>Time remaining</small><strong>{formatTimer(remainingSeconds)}</strong></span>
        </div>
      </header>
      <div className="prepSplit mockSplit">
        <article className="prepSurface prepQuestion">
          <header className="prepQuestionHeader">
            <h3 ref={questionHeading} tabIndex={-1}>Question {question.printedNumber ?? question.number}</h3>
            <button className="secondaryAction compact" type="button" aria-pressed={flagged} onClick={() => onFlag(question.id)}>
              <Flag aria-hidden="true" size={15} /> Flag question
            </button>
          </header>
          <a className="mobileMockMapLink" href="#mock-question-map">Jump to question map</a>
          {question.unscored && question.format !== 'written' ? <span className="prepMuted">Practice only · Unscored</span>
            : question.points && <span className="prepMuted">{question.points} {question.points === 1 ? 'point' : 'points'}</span>}
          <ExamMarkdown markdown={question.promptMarkdown} />
          {question.format === 'true-false' && (
            <p className="prepNotice">
              {question.unscored ? '' : question.pointsByCorrectCount
                ? `Credit by number correct · ${question.pointsByCorrectCount.map((pts, n) => `${n} → ${pts}`).join(' · ')} points. `
                : 'Each statement is worth ¼ point. '}
              Unchecked statements count as false once you answer. Use “Record all false” if none are true.
            </p>
          )}
          {question.format === 'written' ? (
            <label className="mockWritten">
              Written response
              <span className="prepMuted">Label each part. You can describe a drawing in words. Compare with the guide after submission.</span>
              <textarea key={question.id} rows={8} value={answer?.[0] ?? ''} onChange={event => {
                setConfirming(false)
                const text = event.target.value
                onAnswer(question, () => text ? [text] : undefined)
              }} />
            </label>
          ) : (
            <fieldset className="prepChoices" key={question.id}>
              <legend>{question.format === 'true-false' ? 'Select each true statement' : question.format === 'single' ? 'Choose one answer' : 'Choose all that apply'}</legend>
              {question.choices.map((choice) => (
                <label className="prepChoice" key={choice.id} data-selected={answer?.includes(choice.id) ?? false}>
                  <input
                    type={question.format === 'single' ? 'radio' : 'checkbox'}
                    name={question.id}
                    checked={answer?.includes(choice.id) ?? false}
                    onChange={() => choose(choice.id)}
                  />
                  <span className="prepChoiceLetter">{choice.label}</span>
                  {choice.markdown && <ExamMarkdown className="prepChoiceText" markdown={choice.markdown} />}
                </label>
              ))}
            </fieldset>
          )}
          <div className="prepQuestionFooter">
            {question.format === 'true-false' && answer?.length === 0 && <strong role="status">All statements recorded as false</strong>}
            {question.format === 'true-false' && (answer === undefined || answer.length > 0) && (
              <button type="button" className="secondaryAction compact" onClick={() => onAnswer(question, () => [])}>Record all false</button>
            )}
            {question.format !== 'written' && answer !== undefined && <button type="button" className="prepTextButton" onClick={() => onAnswer(question, () => undefined)}>Clear answer</button>}
            {question.format !== 'written' && <p className="shortcutHint">Keys: A–E choose · Enter next · ← → move</p>}
            <div className="prepPagination">
              <button className="secondaryAction compact" type="button" disabled={index === 0} onClick={() => navigate(paper.questions[index - 1]!.id)}><ArrowLeft aria-hidden="true" size={16} /> Previous</button>
              {index + 1 < paper.questions.length ? (
                <button className="primaryAction compact" type="button" onClick={() => navigate(paper.questions[index + 1]!.id)}>Next <ArrowRight aria-hidden="true" size={16} /></button>
              ) : (
                <button className="primaryAction compact" type="button" onClick={() => {
                  setConfirming(true)
                  finishButton.current?.focus()
                }}>Finish exam</button>
              )}
            </div>
          </div>
        </article>
        <aside className="prepSurface prepRail" id="mock-question-map" tabIndex={-1} aria-label="Mock exam navigation">
          <h3>Question map</h3>
          <MockQuestionMap paper={paper} attempt={attempt} currentId={question.id} onNavigate={navigate} />
          <div className="mockLegend"><span><i data-state="answered" /> Answered</span><span><Flag aria-hidden="true" size={13} /> Flagged</span></div>
          <div className="prepPagination">
            {blank && <button className="secondaryAction compact" type="button" onClick={() => navigate(blank.id)}>Next unanswered</button>}
            {marked && <button className="secondaryAction compact" type="button" onClick={() => navigate(marked.id)}>Next flagged</button>}
          </div>
          <button className="secondaryAction" ref={finishButton} type="button" onClick={() => setConfirming(true)}>Finish exam</button>
          {confirming && (
            <section className="prepNotice mockConfirmation" aria-label="Confirm exam submission">
              <strong>Submit your exam?</strong>
              <p>{unanswered ? `${unanswered} ${unanswered === 1 ? 'question is' : 'questions are'} unanswered.` : 'All questions have an answer.'}</p>
              <p>{attempt.flagged.length} flagged. Submission is final.</p>
              <button type="button" className="secondaryAction" onClick={() => setConfirming(false)} autoFocus>Keep working</button>
              <button type="button" className="primaryAction" onClick={onSubmit}>Submit exam</button>
            </section>
          )}
        </aside>
      </div>
    </>
  )
}

function MockQuestionMap({ paper, attempt, currentId, onNavigate, scored = false }: {
  paper: PlannedPaper
  attempt: MockAttempt
  currentId: string
  onNavigate: (id: string) => void
  scored?: boolean
}) {
  return (
    <div className="mockQuestionMap">
      {paper.questions.map((question) => {
        const answer = attempt.answers[question.id]
        const flagged = !question.newForClass && attempt.flagged.includes(question.id)
        const history = attempt.review?.[question.id]
        const reviewed = scored && (history?.reflection || history?.selfReviewed || (history?.retries.length && !needsReview(question, attempt)))
        const status = question.newForClass ? 'new for class' : question.originalCredit !== undefined ? 'different key'
          : scored && question.unscored && (!question.lesson || answer !== undefined) ? 'unscored'
          : answer === undefined ? 'unanswered' : !scored ? 'answered' : mockQuestionPoints(question, answer) === (question.points ?? 1) ? 'correct' : 'missed'
        return (
          <button
            key={question.id}
            type="button"
            aria-label={`Question ${question.printedNumber ?? question.number}, ${status}${flagged ? ', flagged' : ''}${history?.reflection === 'ask' ? ', ask in class' : history?.reflection ? ', reviewed' : ''}`}
            aria-current={currentId === question.id ? 'step' : undefined}
            title={reviewed ? 'Review complete' : scored && paper.id !== '2023' && disputedMockKeys.has(question.id) ? 'Key under review' : `Question ${question.printedNumber ?? question.number}`}
            data-reviewed={reviewed ? true : undefined}
            data-reflection={history?.reflection}
            data-state={status}
            onClick={() => onNavigate(question.id)}
          >
            {question.printedNumber ?? question.number}{scored && paper.id !== '2023' && disputedMockKeys.has(question.id) && <sup aria-hidden="true">*</sup>}{flagged && <Flag aria-hidden="true" size={10} />}
          </button>
        )
      })}
    </div>
  )
}

function MockScorecard({ paper, attempt, guideHref, chapters, onRecord }: {
  onRecord: (question: MockQuestion, choice: string | number) => void
  paper: PlannedPaper
  attempt: MockAttempt
  guideHref: MockWorkspaceProps['guideHref']
  chapters: ChapterDetail[]
}) {
  const result = timedResult(paper, attempt)
  const unscoredCount = paper.questions.filter(q => q.unscored).length
  const pending = paper.questions.filter(question => needsReview(question, attempt))
  const plan = paper.questions[0]!.lesson ? null : openReviewPlan(paper.id, paper.questions, attempt)
  const [id, setId] = useState(() =>
    (plan?.pending[0]?.question ?? plan?.forClass[0]?.question ?? pending[0] ?? paper.questions[0]!).id)
  const questionHeading = useRef<HTMLHeadingElement>(null)
  const moveFocus = useRef(false)
  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    questionHeading.current?.focus({ preventScroll: true })
    questionHeading.current?.scrollIntoView?.({ block: 'start' })
  }, [id])

  function navigate(nextId: string) {
    if (nextId === id) return
    moveFocus.current = true
    setId(nextId)
  }

  const index = Math.max(0, paper.questions.findIndex((candidate) => candidate.id === id))
  const question = paper.questions[index]!
  const answer = question.newForClass ? undefined : attempt.answers[question.id]
  const points = mockQuestionPoints(question, answer)
  const maximum = question.points ?? 1
  const missed = nextMatching(paper.questions, index, q => needsReview(q, attempt))
  const marked = nextMatching(paper.questions, index, q => !q.newForClass && attempt.flagged.includes(q.id))
  const chapter = chapters.find((candidate) => candidate.id === question.chapterId)
  const guide = chapter?.studyGuide?.concepts.find((document) => question.conceptIds?.includes(document.id))
  const guideLink = guide && chapter && guideHref(chapter.id, guide.id)
  const formatChoices = (choiceIds: string[]) => question.printedNumber && question.format === 'true-false'
    ? question.choices.map(choice => choiceIds.includes(choice.id) ? 'T' : 'F').join(' · ')
    : question.choices.filter((choice) => choiceIds.includes(choice.id))
      .map((choice) => choice.label).join(question.format === 'single' ? ' or ' : ', ') || 'No true statements'
  const answerLabel = answer === undefined ? 'Unanswered' : answer.length === 0 ? 'All false' : formatChoices(answer)

  const choices = (
    <ul className="prepChoicesReadOnly">
      {question.choices.map(choice => {
        const picked = answer?.includes(choice.id)
        const keyed = question.correctChoiceIds.includes(choice.id)
        const statement = question.format === 'true-false'
        const earned = picked === keyed
        return (
          <li className="prepChoice" key={choice.id}
            data-correct={!question.unscored && (statement ? earned : keyed)}
            data-incorrect={!question.unscored && (statement ? answer !== undefined && !earned : picked && !keyed)}>
            <span className="prepChoiceLetter">{choice.label}</span>
            <div className="prepChoiceText">
              <MarkdownContent markdown={choice.markdown} />
              {statement ? <small>
                {answer === undefined ? 'Blank' : picked ? 'You marked true' : 'You marked false'}
                {paper.id === 'semi-2025' ? <> · Suggested {keyed ? 'true' : 'false'}</> : <> · Key {keyed ? 'true' : 'false'}
                  {!question.pointsByCorrectCount && <> · {earned ? '0.25' : '0'} point</>}
                </>}
              </small> : <>{picked && <small>Your choice</small>}{plan && keyed && <small>{paper.id === '2021' || paper.id === '2024' ? 'Suggested' : 'Key'}</small>}</>}
            </div>
          </li>
        )
      })}
    </ul>
  )
  const map = <MockQuestionMap paper={paper} attempt={attempt} currentId={question.id} onNavigate={navigate} scored />
  if (plan) {
    return <OpenResultReview paper={paper} attempt={attempt} plan={plan} current={plan.entries[index]!}
      heading={questionHeading} navigate={navigate} onRecord={onRecord} choices={choices} map={map}
      answer={answerLabel} keyLabel={formatChoices(question.correctChoiceIds)} score={result}
      nextFlagged={marked} guide={guide && guideLink ? <a href={guideLink} target="_blank" rel="noreferrer">Read {guide.title}</a> : null} />
  }

  const solution = question.format === 'written' ? (
    <section className="prepExplanation" aria-label="Written answer review">
      <h4>Your response</h4>
      <p className="mockResponse">{answer?.[0] ?? 'Unanswered'}</p>
      <h4>{paper.id === 'semi-2021' ? 'Published rubric summary' : 'BioBloom study guide · Unofficial'}</h4>
      <MarkdownContent markdown={question.explanation} />
    </section>
  ) : (
    <>
      {choices}
      <section className="prepExplanation">
        <dl className="prepAnswerPair">
          <div><dt>Your answer</dt><dd>{answerLabel}</dd></div>
          <div>
            <dt>{paper.id === 'semi-2025' ? 'BioBloom suggestion' : question.correctChoiceIds.length > 1 && question.format === 'single' ? 'Accepted answers' : 'Answer key'}</dt>
            <dd>{question.correctChoiceIds.length || question.format === 'true-false' ? formatChoices(question.correctChoiceIds) : 'No unambiguous choice'}</dd>
          </div>
        </dl>
        {question.hints.length > 0 && <details>
          <summary>Show hints</summary>
          <ul>{question.hints.map((hint) => <li key={hint.title}><MarkdownContent markdown={hint.body} /></li>)}</ul>
        </details>}
        {disputedMockKeys.has(question.id) && <p className="prepNotice">Key under review. The score uses the published key. Look up {question.id} in Question browser to see why it is disputed.</p>}
        {acceptsEitherChoice(question.id, question.correctChoiceIds) && <p className="prepNotice">The published key lists C and E. These combinations are mutually exclusive. Either answer alone earns the point.</p>}
        {question.explanation && <MarkdownContent markdown={question.explanation} />}
        {guideLink && <a href={guideLink} target="_blank" rel="noreferrer">Read {guide.title}</a>}
      </section>
    </>
  )

  return (
    <>
      <header className="prepHero mockResultHeader">
        <div>
          <span className="prepBadge" data-tone="green"><Check aria-hidden="true" size={14} /> {attempt.submittedAt === undefined ? 'Time expired' : 'Submitted'}</span>
          <h2>{paper.title} results</h2>
          <p>{result.fullyCorrect} fully correct · {result.unanswered} unanswered{unscoredCount > 0 ? ` · ${unscoredCount} unscored` : ''}{paper.sourceGap ? ' · Partial paper' : ''}</p>
          {question.lesson && <p>{pending.length} left to review · Practice won’t change your score</p>}
          {question.printedNumber && paper.id !== 'semi-2025' && <p>Scored with the published key. The worked solutions flag conflicts with the question or figure.</p>}
        </div>
        <div className="mockScore"><strong>{result.points}</strong><span> / {result.maximumPoints} points</span></div>
      </header>
      {paper.notice && <p className="prepNotice">{paper.notice}</p>}
      <div className="prepSplit mockSplit">
        <article className="prepSurface prepQuestion">
          <header className="prepQuestionHeader">
            <h3 ref={questionHeading} tabIndex={-1}>Question {question.printedNumber ?? question.number}</h3>
            <span className="prepBadge" data-tone={points === null ? 'neutral' : points === maximum ? 'green' : 'amber'}>
              {points === null ? 'Unscored' : `${points} / ${maximum} ${maximum === 1 ? 'point' : 'points'}`}
            </span>
          </header>
          <a className="mobileMockMapLink" href="#mock-question-map">Jump to answer breakdown</a>
          <MarkdownContent markdown={question.promptMarkdown} />
          <MockLessonReview key={question.id} question={question} attempt={attempt}
              onRecord={choice => onRecord(question, choice)}>
              {solution}
          </MockLessonReview>
          <nav className="prepQuestionFooter" aria-label="Result question navigation">
            <span className="prepMuted">{question.id} · {index + 1} of {paper.questions.length}{attempt.flagged.includes(question.id) && ' · Flagged'}</span>
            {missed && <button type="button" className="secondaryAction compact" onClick={() => navigate(missed.id)}>Next to review</button>}
            {marked && <button type="button" className="secondaryAction compact" onClick={() => navigate(marked.id)}>Next flagged</button>}
            <div className="prepPagination">
              <button className="secondaryAction compact" type="button" disabled={index === 0} onClick={() => navigate(paper.questions[index - 1]!.id)}><ArrowLeft aria-hidden="true" size={16} /> Previous</button>
              <button className="secondaryAction compact" type="button" disabled={index + 1 >= paper.questions.length} onClick={() => navigate(paper.questions[index + 1]!.id)}>Next <ArrowRight aria-hidden="true" size={16} /></button>
            </div>
          </nav>
        </article>
        <aside className="prepSurface prepRail" id="mock-question-map" tabIndex={-1} aria-label="Answer breakdown">
          {question.lesson && (
            <section className="originalQueue">
              <h3>{pending.length ? 'Still to review' : 'Review complete'}</h3>
              {pending.length > 0 && <p>Choose a subject to review its next question.</p>}
              {[...new Set(pending.map(q => q.lesson!.area))].map(area => {
                const group = pending.filter(q => q.lesson!.area === area)
                return <button className="secondaryAction compact" type="button" key={area}
                  onClick={() => navigate(group.find(q => q.id !== id)?.id ?? group[0]!.id)}>
                  {area} <strong>{group.length}</strong>
                </button>
              })}
            </section>
          )}
          <h3>Timed answers</h3>
          {question.lesson && <p className="prepMuted">Colors show the timed result. A green underline marks a completed review.</p>}
          {paper.questions.some(q => disputedMockKeys.has(q.id)) && <p className="prepMuted">* Disputed key. Scored as published.</p>}
          {map}
          <div className="mockLegend"><span><i data-state="correct" /> Fully correct</span><span><i data-state="missed" /> Missed</span><span><i /> Unanswered</span>{unscoredCount > 0 && <span><i data-state="unscored" /> Unscored</span>}</div>
        </aside>
      </div>
    </>
  )
}
