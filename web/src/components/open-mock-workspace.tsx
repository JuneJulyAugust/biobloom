import {
  ArrowLeft, ArrowRight, Check, ClipboardList, Clock3, Flag, LockKeyhole, Play,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'

import { MarkdownContent } from '@/components/markdown-content'
import { useStudyShortcuts } from '@/components/use-study-shortcuts'
import { acceptsEitherChoice, disputedMockKeys } from '@/lib/study/answer-key'
import {
  emptyMockAttemptsSnapshot,
  mockAttemptsSnapshot,
  parseMockAttempts,
  subscribeToMockAttempts,
  updateMockAttempt,
} from '@/lib/study/mock-attempt-storage'
import {
  buildOpenMockPapers,
  isMockFinished,
  mockQuestionPoints,
  mockRemainingSeconds,
  mockResult,
  openMockMinutes,
  openMockQuestionCount,
  recentOpenYears,
  type MockAttempt,
  type MockAttempts,
  type MockOnlyPaper,
  type MockPaper,
  type MockQuestion,
} from '@/lib/study/open-mock'
import type { ChapterDetail } from '@/lib/study/types'

type MockWorkspaceProps = {
  chapters: ChapterDetail[]
  mockOnlyPapers?: MockOnlyPaper[]
  studentId: string
  year: number | null
  onSelectYear: (year: number | null) => void
  guideHref: (chapterId: string, documentId: string) => string
}

function missingFromSource(paper: MockPaper) {
  const missing = paper.missingQuestionNumbers.join(',')
  if (paper.year === 2019 && missing === '48,49,50') return 'Questions 48–50'
  if (paper.year === 2026 && missing === '50') return 'Question 50'
  return null
}

function isPlayable(paper: MockPaper) {
  return paper.missingQuestionNumbers.length === 0 || missingFromSource(paper) !== null
}

function formatTimer(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

function answeredCount(paper: MockPaper, attempt: MockAttempt) {
  return paper.questions.filter((question) => attempt.answers[question.id] !== undefined).length
}

export function OpenMockWorkspace({ chapters, mockOnlyPapers, studentId, year, onSelectYear, guideHref }: MockWorkspaceProps) {
  const papers = useMemo(() => buildOpenMockPapers(chapters, mockOnlyPapers), [chapters, mockOnlyPapers])
  const snapshot = useSyncExternalStore(
    subscribeToMockAttempts,
    () => mockAttemptsSnapshot(studentId),
    emptyMockAttemptsSnapshot,
  )
  const attempts = useMemo(() => parseMockAttempts(snapshot), [snapshot])
  const [now, setNow] = useState(() => Date.now())
  const [storageError, setStorageError] = useState(false)
  const hasRunningAttempt = Object.values(attempts).some((attempt) => attempt && !isMockFinished(attempt, now))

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

  const paper = papers.find((candidate) => candidate.year === year && isPlayable(candidate))
  const attempt = paper ? attempts[paper.year] : undefined
  const unscoredCount = paper?.questions.filter((question) => question.unscored).length ?? 0

  function write(update: (current: MockAttempt | undefined, changedAt: number) => MockAttempt | undefined) {
    if (!paper) return
    try {
      setNow(updateMockAttempt(studentId, paper.year, update))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }

  function start() {
    if (!paper) return
    write((current, changedAt) => current ?? {
      startedAt: changedAt,
      answers: {},
      flagged: [],
      currentQuestionId: paper.questions[0]!.id,
    })
  }

  function edit(update: (current: MockAttempt, changedAt: number) => MockAttempt) {
    write((current, changedAt) => {
      if (!current || isMockFinished(current, changedAt)) return current
      return update(current, changedAt)
    })
  }

  function selectYear(nextYear: number | null) {
    setNow(Date.now())
    setStorageError(false)
    onSelectYear(nextYear)
  }

  return (
    <section className="prepWorkspace" aria-label="USABO Open mocks">
      {storageError && <p className="prepNotice" role="alert">The browser could not save this change. Check that local storage is available and try again.</p>}
      {!paper ? (
        <MockLibrary papers={papers} attempts={attempts} now={now} onOpen={selectYear} />
      ) : (
        <>
          <button className="prepBack" type="button" onClick={() => selectYear(null)}>
            <ArrowLeft aria-hidden="true" size={16} /> All mock exams
          </button>
          {!attempt ? (
            <section className="prepSurface mockIntro" aria-labelledby="mock-year-title">
              <div className="mockIntroMain">
                <span className="prepIcon"><ClipboardList aria-hidden="true" size={26} /></span>
                <h2 id="mock-year-title">{paper.year} USABO Open</h2>
                <div className="prepFacts">
                  <span><Clock3 aria-hidden="true" size={17} /> {openMockMinutes} minutes</span>
                  <span><ClipboardList aria-hidden="true" size={17} /> {paper.questions.length} questions</span>
                </div>
                {missingFromSource(paper) && <p className="prepNotice">{missingFromSource(paper)} missing from the source paper. The score uses the {paper.questions.length} available questions.</p>}
                {unscoredCount > 0 && <p className="prepNotice">The score uses {paper.questions.length - unscoredCount} questions. The {unscoredCount} unscored questions are included in the exam and answer review.</p>}
                <button type="button" className="primaryAction" onClick={start}><Play aria-hidden="true" size={16} /> Start {openMockMinutes}-minute mock</button>
              </div>
              <div className="mockIntroGuide">
                <h3>How it works</h3>
                <ul className="mockRules">
                  <li>Jump between questions and flag any you want to revisit.</li>
                  <li>Your answers save in this browser. The timer keeps running if you leave or reload.</li>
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
          ) : isMockFinished(attempt, now) ? (
            <MockScorecard paper={paper} attempt={attempt} guideHref={guideHref} chapters={chapters} />
          ) : (
            <MockExam
              paper={paper}
              attempt={attempt}
              remainingSeconds={mockRemainingSeconds(attempt, now)}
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

function MockLibrary({ papers, attempts, now, onOpen }: {
  papers: MockPaper[]
  attempts: MockAttempts
  now: number
  onOpen: (year: number) => void
}) {
  const groups = [
    { title: 'Recent papers', papers: papers.slice(0, recentOpenYears.length) },
    { title: 'Earlier papers', papers: papers.slice(recentOpenYears.length) },
  ]
  const nextStep = mockNextStep(papers, attempts, now)

  return (
    <>
      <header className="prepHero prepHeroArtwork mockLibraryHero">
        <div>
          <h2>USABO Open mocks</h2>
          <p>Practice with a {openMockMinutes}-minute timer, then review your score and explanations.</p>
        </div>
      </header>
      {nextStep && <MockNextStepCard {...nextStep} now={now} onOpen={onOpen} />}
      {groups.map((group) => (
        <section className="mockShelf" aria-label={group.title} key={group.title}>
          <h3>{group.title}</h3>
          <div className="mockPaperList">
            {group.papers.map((paper) => {
              const attempt = attempts[paper.year]
              const playable = isPlayable(paper)
              const finished = attempt && isMockFinished(attempt, now)
              const count = paper.questions.length
              const missing = missingFromSource(paper)
              const result = finished && playable ? mockResult(paper, attempt) : null
              const status = !playable
                ? count ? 'Incomplete import' : 'Awaiting import'
                : finished ? 'Completed' : attempt ? 'In progress' : missing ? 'Partial paper' : 'Ready'
              const action = finished ? 'View results' : attempt ? 'Resume exam' : 'Open paper'

              return (
                <article className="mockPaperCard" key={paper.year} data-unavailable={!playable}>
                  <h4>{paper.year}</h4>
                  <div className="mockPaperDetails">
                    {count > 0 && <p>{playable ? `${count} questions · ${openMockMinutes} min` : `${count} of ${openMockQuestionCount} questions loaded`}</p>}
                    {result && <strong className="mockCardScore">{result.points} / {result.maximumPoints} points</strong>}
                    {attempt && !finished && playable && <span className="mockCardScore">{answeredCount(paper, attempt)} / {count} answered</span>}
                    {missing && <span className="prepMuted">{missing} missing</span>}
                  </div>
                  <span className="prepBadge" data-tone={finished ? 'green' : attempt || missing ? 'amber' : 'neutral'}>{status}</span>
                  {playable ? (
                    <button type="button" className="secondaryAction" aria-label={`${action} for ${paper.year}`} onClick={() => onOpen(paper.year)}>
                      {action}<ArrowRight aria-hidden="true" size={16} />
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

type MockNextStep = { paper: MockPaper; attempt?: MockAttempt }

function mockNextStep(papers: MockPaper[], attempts: MockAttempts, now: number): MockNextStep | null {
  const playable = papers.filter(isPlayable)
  const running = playable
    .flatMap((paper) => {
      const attempt = attempts[paper.year]
      return attempt && !isMockFinished(attempt, now) ? [{ paper, attempt }] : []
    })
    .toSorted((left, right) => right.attempt.startedAt - left.attempt.startedAt)[0]
  if (running) return running
  const fresh = playable
    .filter((paper) => !attempts[paper.year] && !missingFromSource(paper))
    .toSorted((left, right) => right.year - left.year)[0]
  return fresh ? { paper: fresh } : null
}

function MockNextStepCard({ paper, attempt, now, onOpen }: MockNextStep & { now: number; onOpen: (year: number) => void }) {
  const count = paper.questions.length

  return (
    <section className="upNextCard" aria-labelledby="mock-next-title">
      <div className="upNextBody">
        <p className="eyebrow">{attempt ? 'Exam in progress' : 'Suggested next paper'}</p>
        <h3 id="mock-next-title">{paper.year} USABO Open</h3>
        {attempt ? (
          <div className="upNextProgress">
            <span className="dashboardProgressTrack" aria-hidden="true">
              <span style={{ width: `${(100 * answeredCount(paper, attempt)) / count}%` }} />
            </span>
            <span>{answeredCount(paper, attempt)} / {count} answered · {formatTimer(mockRemainingSeconds(attempt, now))} left</span>
          </div>
        ) : (
          <p className="prepMuted">{count} questions · {openMockMinutes} minutes · Not attempted yet</p>
        )}
      </div>
      <div className="upNextActions">
        <button type="button" className="primaryAction" onClick={() => onOpen(paper.year)}>
          {attempt ? 'Resume exam' : 'Open paper'}<ArrowRight aria-hidden="true" size={16} />
        </button>
      </div>
    </section>
  )
}

type MockExamProps = {
  paper: MockPaper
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
  const flagged = attempt.flagged.includes(question.id)
  const blank = nextMatching(paper.questions, index, q => attempt.answers[q.id] === undefined)
  const marked = nextMatching(paper.questions, index, q => attempt.flagged.includes(q.id))

  function navigate(id: string) {
    setConfirming(false)
    onNavigate(id)
    questionHeading.current?.focus()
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
          <h2>{paper.year} USABO Open</h2>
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
            <h3 ref={questionHeading} tabIndex={-1}>Question {question.number}</h3>
            <button className="secondaryAction compact" type="button" aria-pressed={flagged} onClick={() => onFlag(question.id)}>
              <Flag aria-hidden="true" size={15} /> Flag question
            </button>
          </header>
          <a className="mobileMockMapLink" href="#mock-question-map">Jump to question map</a>
          <MarkdownContent markdown={question.promptMarkdown} />
          {question.format === 'true-false' && (
            <p className="prepNotice">Each statement is worth ¼ point. Unchecked statements count as false once you answer. Use “Record all false” to submit four false statements. A blank scores zero.</p>
          )}
          <fieldset className="prepChoices" key={question.id}>
            <legend>{question.format === 'true-false' ? 'Select each true statement' : question.format === 'multiple' ? 'Choose all that apply' : 'Choose one answer'}</legend>
            {question.choices.map((choice) => (
              <label className="prepChoice" key={choice.id} data-selected={answer?.includes(choice.id) ?? false}>
                <input
                  type={question.format === 'single' ? 'radio' : 'checkbox'}
                  name={question.id}
                  checked={answer?.includes(choice.id) ?? false}
                  onChange={() => choose(choice.id)}
                />
                <span className="prepChoiceLetter">{choice.label}</span>
                <MarkdownContent className="prepChoiceText" markdown={choice.markdown} />
              </label>
            ))}
          </fieldset>
          <div className="prepQuestionFooter">
            {question.format === 'true-false' && answer?.length === 0 && <strong role="status">All statements recorded as false</strong>}
            {question.format === 'true-false' && (answer === undefined || answer.length > 0) && (
              <button type="button" className="secondaryAction compact" onClick={() => onAnswer(question, () => [])}>Record all false</button>
            )}
            {answer !== undefined && <button type="button" className="prepTextButton" onClick={() => onAnswer(question, () => undefined)}>Clear answer</button>}
            <p className="shortcutHint">Keys: A–E choose · Enter next · ← → move</p>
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
  paper: MockPaper
  attempt: MockAttempt
  currentId: string
  onNavigate: (id: string) => void
  scored?: boolean
}) {
  return (
    <div className="mockQuestionMap">
      {paper.questions.map((question) => {
        const answer = attempt.answers[question.id]
        const flagged = attempt.flagged.includes(question.id)
        const status = scored && question.unscored ? 'unscored'
          : answer === undefined ? 'unanswered' : !scored ? 'answered' : mockQuestionPoints(question, answer) === 1 ? 'correct' : 'missed'
        return (
          <button
            key={question.id}
            type="button"
            aria-label={`Question ${question.number}, ${status}${flagged ? ', flagged' : ''}`}
            aria-current={currentId === question.id ? 'step' : undefined}
            title={scored && disputedMockKeys.has(question.id) ? 'Key under review' : question.id}
            data-state={status}
            onClick={() => onNavigate(question.id)}
          >
            {question.number}{scored && disputedMockKeys.has(question.id) && <sup aria-hidden="true">*</sup>}{flagged && <Flag aria-hidden="true" size={10} />}
          </button>
        )
      })}
    </div>
  )
}

function MockScorecard({ paper, attempt, guideHref, chapters }: {
  paper: MockPaper
  attempt: MockAttempt
  guideHref: MockWorkspaceProps['guideHref']
  chapters: ChapterDetail[]
}) {
  const result = mockResult(paper, attempt)
  const unscoredCount = paper.questions.length - result.maximumPoints
  const [id, setId] = useState(
    () => (paper.questions.find((question) => !question.unscored && mockQuestionPoints(question, attempt.answers[question.id]) !== 1) ?? paper.questions[0]!).id,
  )
  const questionHeading = useRef<HTMLHeadingElement>(null)
  const moveFocus = useRef(false)
  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    questionHeading.current?.focus()
  }, [id])

  function navigate(nextId: string) {
    if (nextId === id) return
    moveFocus.current = true
    setId(nextId)
  }

  const index = Math.max(0, paper.questions.findIndex((candidate) => candidate.id === id))
  const question = paper.questions[index]!
  const answer = attempt.answers[question.id]
  const points = mockQuestionPoints(question, answer)
  const missed = nextMatching(paper.questions, index, q => !q.unscored && mockQuestionPoints(q, attempt.answers[q.id]) !== 1)
  const marked = nextMatching(paper.questions, index, q => attempt.flagged.includes(q.id))
  const chapter = chapters.find((candidate) => candidate.id === question.chapterId)
  const guide = chapter?.studyGuide?.concepts.find((document) => question.conceptIds?.includes(document.id))
  const guideLink = guide && chapter && guideHref(chapter.id, guide.id)
  const formatChoices = (choiceIds: string[]) => question.choices.filter((choice) => choiceIds.includes(choice.id))
    .map((choice) => choice.label).join(question.format === 'single' ? ' or ' : ', ') || 'No true statements'
  const answerLabel = answer === undefined ? 'Unanswered' : answer.length === 0 ? 'All false' : formatChoices(answer)

  return (
    <>
      <header className="prepHero mockResultHeader">
        <div>
          <span className="prepBadge" data-tone="green"><Check aria-hidden="true" size={14} /> {attempt.submittedAt === undefined ? 'Time expired' : 'Submitted'}</span>
          <h2>{paper.year} USABO Open results</h2>
          <p>{result.fullyCorrect} fully correct · {result.unanswered} unanswered{unscoredCount > 0 ? ` · ${unscoredCount} unscored` : ''}{missingFromSource(paper) ? ' · Partial paper' : ''}</p>
        </div>
        <div className="mockScore"><strong>{result.points}</strong><span> / {result.maximumPoints} points</span></div>
      </header>
      <div className="prepSplit mockSplit">
        <article className="prepSurface prepQuestion">
          <header className="prepQuestionHeader">
            <h3 ref={questionHeading} tabIndex={-1}>Question {question.number}</h3>
            <span className="prepBadge" data-tone={points === null ? 'neutral' : points === 1 ? 'green' : 'amber'}>
              {points === null ? 'Unscored' : `${points} / 1 point`}
            </span>
          </header>
          <a className="mobileMockMapLink" href="#mock-question-map">Jump to answer breakdown</a>
          <MarkdownContent markdown={question.promptMarkdown} />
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
                      {' · Key '}{keyed ? 'true' : 'false'} · {earned ? '0.25' : '0'} point
                    </small> : picked && <small>Your choice</small>}
                  </div>
                </li>
              )
            })}
          </ul>
          <section className="prepExplanation" aria-label="Answer explanation">
            <dl className="prepAnswerPair">
              <div><dt>Your answer</dt><dd>{answerLabel}</dd></div>
              <div>
                <dt>{question.correctChoiceIds.length > 1 && question.format === 'single' ? 'Accepted answers' : 'Answer key'}</dt>
                <dd>{question.unscored ? 'No unambiguous choice' : formatChoices(question.correctChoiceIds)}</dd>
              </div>
            </dl>
            {question.hints.length > 0 && <details>
              <summary>Show hints</summary>
              <ul>{question.hints.map((hint) => <li key={hint.title}><MarkdownContent markdown={hint.body} /></li>)}</ul>
            </details>}
            {disputedMockKeys.has(question.id) && <p className="prepNotice">Key under review. The score uses the published key. Look up {question.id} in Question browser to see why it is disputed.</p>}
            {acceptsEitherChoice(question.id, question.correctChoiceIds) && <p className="prepNotice">The published key lists C and E. These combinations are mutually exclusive. Either answer alone earns the point.</p>}
            <MarkdownContent markdown={question.explanation} />
            {guideLink && <a href={guideLink} target="_blank" rel="noreferrer">Read {guide.title}</a>}
          </section>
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
          <h3>Answer breakdown</h3>
          {paper.questions.some(q => disputedMockKeys.has(q.id)) && <p className="prepMuted">* Disputed key. Scored as published.</p>}
          <MockQuestionMap paper={paper} attempt={attempt} currentId={question.id} onNavigate={navigate} scored />
          <div className="mockLegend"><span><i data-state="correct" /> Fully correct</span><span><i data-state="missed" /> Needs review</span><span><i /> Unanswered</span>{unscoredCount > 0 && <span><i data-state="unscored" /> Unscored</span>}</div>
        </aside>
      </div>
    </>
  )
}
