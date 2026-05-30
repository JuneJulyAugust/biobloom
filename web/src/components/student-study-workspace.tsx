import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock3,
  CircleHelp,
  ListChecks,
  Lightbulb,
  RotateCcw,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

import { MarkdownContent } from '@/components/markdown-content'
import {
  INITIAL_ATTEMPT_LIMIT,
  TOTAL_ATTEMPT_LIMIT,
  attemptCounters,
  type AttemptPhase,
} from '@/lib/study/attempt-policy'
import type { ChapterDetail, QuestionAttempt, StudyQuestion } from '@/lib/study/types'

type StudentStudyWorkspaceProps = {
  chapters: ChapterDetail[]
  initialChapterId?: string
  initialQuestionId?: string
  studentId: string
}

type QuestionPracticeCardProps = {
  chapter: ChapterDetail
  hasNextQuestion: boolean
  hasPreviousQuestion: boolean
  latestAttempt?: QuestionAttempt
  isWrongPracticeUnlocked: boolean
  onNextQuestion: () => void
  onPreviousQuestion: () => void
  onAttemptSubmitted: (questionId: string, attempt: QuestionAttempt) => void
  practiceMode: AttemptPhase
  question: StudyQuestion
  questionIndex: number
  questionCount: number
  studentId: string
}

type AnalysisSectionProps = {
  items: string[]
  title: string
}

type QuestionStatus = {
  className: string
  label: string
  shortLabel: string
}

type StudentViewMode = 'dashboard' | 'practice' | 'summary'

type ChapterDashboardMetrics = {
  actionLabel: string
  correctCount: number
  percentComplete: number
  reviewableWrongCount: number
  status: QuestionStatus
  submittedCount: number
  totalCount: number
  wrongCount: number
}

type ChapterTiming = {
  firstSubmittedAt?: string
  latestSubmittedAt?: string
}

const QUESTION_NAV_PAGE_SIZE = 10

function questionKindLabel(question: StudyQuestion) {
  return question.kind === 'authored' ? 'Authored' : 'USABO'
}

function allChapterQuestions(chapter: ChapterDetail) {
  return [...chapter.authoredQuestions, ...chapter.officialQuestions]
}

function correctAnswerText(question: StudyQuestion) {
  const correctChoices = question.choices.filter((choice) =>
    question.correctChoiceIds.includes(choice.id),
  )

  return correctChoices.map((choice) => `${choice.label}. ${choice.text}`).join('; ')
}

function isEvaluateOptionsLeadIn(item: string) {
  return /^evaluate the options:?$/i.test(item.trim())
}

function isAnswerRevealingReasoningItem(item: string) {
  const normalized = item
    .trim()
    .replace(/^[-*+]\s*/, '')
    .replaceAll('**', '')
    .trim()

  return (
    /^[A-E][.)]\s+/i.test(normalized) ||
    /^Choice\s+[A-E]\b/i.test(normalized) ||
    /\bcorrect answer\b/i.test(normalized)
  )
}

function analysisItemMarkdown(item: string) {
  if (isEvaluateOptionsLeadIn(item)) return '**Evaluate the options:**'
  if (/^\s*[*_`#\[]/.test(item)) return item

  const match = item.match(/^([A-Z][A-Za-z0-9 /().-]{1,64}?)(\s+(?:-|–|—)\s+|:\s+)(.+)$/)
  if (!match) return item

  const [, term, separator, rest] = match
  if (!term || !separator || !rest || term.trim().split(/\s+/).length > 6) return item

  return `**${term.trim()}**${separator}${rest}`
}

function statusForAttempt(attempt: QuestionAttempt | undefined): QuestionStatus {
  if (!attempt) {
    return {
      className: 'notSubmitted',
      label: 'Not submitted',
      shortLabel: 'New',
    }
  }

  return attempt.isCorrect
    ? {
        className: 'correct',
        label: 'Correct',
        shortLabel: 'Correct',
      }
    : {
        className: 'wrong',
        label: 'Wrong',
        shortLabel: 'Wrong',
      }
}

function attemptTryLabel(attemptNumber: number) {
  return attemptNumber === 1 ? '1 try' : `${attemptNumber} tries`
}

function navigatorStatusParts(attempt: QuestionAttempt | undefined) {
  if (!attempt) {
    return {
      result: 'New',
      tries: '',
    }
  }

  return {
    result: attempt.isCorrect ? 'Correct' : 'Wrong',
    tries: attemptTryLabel(attempt.attemptNumber),
  }
}

function attemptsFromChapters(chapters: ChapterDetail[]) {
  return Object.fromEntries(
    chapters.flatMap((chapter) =>
      allChapterQuestions(chapter)
        .filter((question) => question.latestAttempt)
        .map((question) => [question.id, question.latestAttempt as QuestionAttempt]),
    ),
  )
}

function chapterTimingForAttempts(
  questions: StudyQuestion[],
  attemptsByQuestionId: Record<string, QuestionAttempt>,
): ChapterTiming {
  const attempts = questions
    .map((question) => attemptsByQuestionId[question.id])
    .filter((attempt): attempt is QuestionAttempt => attempt !== undefined)
    .sort((left, right) => new Date(left.submittedAt).getTime() - new Date(right.submittedAt).getTime())

  return {
    firstSubmittedAt: attempts[0]?.submittedAt,
    latestSubmittedAt: attempts[attempts.length - 1]?.submittedAt,
  }
}

function elapsedSecondsSince(value: string | undefined, now: number) {
  if (!value) return null

  return Math.max(0, Math.round((now - new Date(value).getTime()) / 1000))
}

function elapsedSecondsBetween(start: string | undefined, end: string | undefined) {
  if (!start || !end) return null

  return Math.max(0, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 1000))
}

function formatElapsedTime(seconds: number | null) {
  if (seconds === null) return 'Not started'

  const totalSeconds = Math.max(0, Math.round(seconds))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const remainingSeconds = totalSeconds % 60

  if (hours > 0) return `${hours} h ${minutes} min ${remainingSeconds} sec`
  if (minutes > 0) return `${minutes} min ${remainingSeconds} sec`
  return `${remainingSeconds} sec`
}

function useChapterElapsedSeconds(firstSubmittedAt: string | undefined) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!firstSubmittedAt) return undefined

    const timerId = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timerId)
  }, [firstSubmittedAt])

  return elapsedSecondsSince(firstSubmittedAt, now)
}

function chapterProgressStatus(
  submittedCount: number,
  questionCount: number,
  wrongCount: number,
  reviewableWrongCount: number,
) {
  if (submittedCount === 0) return 'Not started'
  if (submittedCount < questionCount) return 'In progress'
  if (reviewableWrongCount > 0) return 'Review ready'
  if (wrongCount > 0) return 'Review done'
  return 'All correct'
}

function chapterDashboardMetrics(
  chapter: ChapterDetail,
  attemptsByQuestionId: Record<string, QuestionAttempt>,
): ChapterDashboardMetrics {
  const questions = allChapterQuestions(chapter)
  const attempts = questions
    .map((question) => attemptsByQuestionId[question.id])
    .filter((attempt): attempt is QuestionAttempt => attempt !== undefined)
  const submittedCount = attempts.length
  const correctCount = attempts.filter((attempt) => attempt.isCorrect).length
  const wrongCount = attempts.filter((attempt) => !attempt.isCorrect).length
  const reviewableWrongCount = attempts.filter(
    (attempt) => !attempt.isCorrect && attempt.attemptNumber < TOTAL_ATTEMPT_LIMIT,
  ).length
  const percentComplete = questions.length
    ? Math.round((submittedCount / questions.length) * 100)
    : 0

  if (submittedCount === 0) {
    return {
      actionLabel: `Start Chapter ${chapter.number}`,
      correctCount,
      percentComplete,
      reviewableWrongCount,
      status: {
        className: 'notSubmitted',
        label: 'Not started',
        shortLabel: 'New',
      },
      submittedCount,
      totalCount: questions.length,
      wrongCount,
    }
  }

  if (submittedCount < questions.length) {
    return {
      actionLabel: `Continue Chapter ${chapter.number}`,
      correctCount,
      percentComplete,
      reviewableWrongCount,
      status: {
        className: 'inProgress',
        label: 'In progress',
        shortLabel: 'Active',
      },
      submittedCount,
      totalCount: questions.length,
      wrongCount,
    }
  }

  if (reviewableWrongCount > 0) {
    return {
      actionLabel: `Review Chapter ${chapter.number}`,
      correctCount,
      percentComplete,
      reviewableWrongCount,
      status: {
        className: 'wrong',
        label: 'Review ready',
        shortLabel: 'Review',
      },
      submittedCount,
      totalCount: questions.length,
      wrongCount,
    }
  }

  return {
    actionLabel: `Review Chapter ${chapter.number}`,
    correctCount,
    percentComplete,
    reviewableWrongCount,
    status: {
      className: 'correct',
      label: 'Done',
      shortLabel: 'Done',
    },
    submittedCount,
    totalCount: questions.length,
    wrongCount,
  }
}

function initialSelection(
  chapters: ChapterDetail[],
  initialChapterId: string | undefined,
  initialQuestionId: string | undefined,
) {
  const chapter = chapters.find((candidate) => candidate.id === initialChapterId) ?? chapters[0]
  const questions = chapter ? allChapterQuestions(chapter) : []
  const question = questions.find((candidate) => candidate.id === initialQuestionId) ?? questions[0]

  return {
    chapterId: chapter?.id,
    questionId: question?.id ?? null,
  }
}

export function StudentStudyWorkspace({
  chapters,
  initialChapterId,
  initialQuestionId,
  studentId,
}: StudentStudyWorkspaceProps) {
  const router = useRouter()
  const initial = initialSelection(chapters, initialChapterId, initialQuestionId)
  const [attemptsByQuestionId, setAttemptsByQuestionId] = useState<Record<string, QuestionAttempt>>(
    () => attemptsFromChapters(chapters),
  )
  const [selectedChapterId, setSelectedChapterId] = useState(initial.chapterId)
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(initial.questionId)
  const [viewMode, setViewMode] = useState<StudentViewMode>(
    initialChapterId || initialQuestionId ? 'practice' : 'dashboard',
  )
  const [practiceMode, setPracticeMode] = useState<AttemptPhase>('initial')
  const selectedChapter =
    chapters.find((chapter) => chapter.id === selectedChapterId) ?? chapters[0]
  const questions = useMemo(
    () => (selectedChapter ? allChapterQuestions(selectedChapter) : []),
    [selectedChapter],
  )
  const selectedQuestion =
    questions.find((question) => question.id === selectedQuestionId) ?? questions[0]
  const selectedQuestionIndex = questions.findIndex((question) => question.id === selectedQuestion?.id)
  const navigatorPageCount = Math.ceil(questions.length / QUESTION_NAV_PAGE_SIZE)
  const activeNavigatorPage = Math.max(0, Math.floor(selectedQuestionIndex / QUESTION_NAV_PAGE_SIZE))
  const visibleNavigatorQuestions = questions.slice(
    activeNavigatorPage * QUESTION_NAV_PAGE_SIZE,
    (activeNavigatorPage + 1) * QUESTION_NAV_PAGE_SIZE,
  )
  const authoredCount = selectedChapter?.authoredQuestions.length ?? 0
  const officialCount = selectedChapter?.officialQuestions.length ?? 0
  const submittedCount = questions.filter((question) => attemptsByQuestionId[question.id]).length
  const chapterTiming = useMemo(
    () => chapterTimingForAttempts(questions, attemptsByQuestionId),
    [attemptsByQuestionId, questions],
  )
  const isWrongPracticeUnlocked = submittedCount === questions.length
  const wrongQuestions = useMemo(
    () =>
      questions.filter((question) => {
        const attempt = attemptsByQuestionId[question.id]
        return attempt && !attempt.isCorrect
      }),
    [attemptsByQuestionId, questions],
  )
  const reviewableWrongQuestions = useMemo(
    () =>
      wrongQuestions.filter((question) => {
        const attempt = attemptsByQuestionId[question.id]
        return attempt !== undefined && attempt.attemptNumber < TOTAL_ATTEMPT_LIMIT
      }),
    [attemptsByQuestionId, wrongQuestions],
  )
  const shouldShowActiveTimer =
    viewMode === 'practice' &&
    practiceMode === 'initial' &&
    submittedCount > 0 &&
    submittedCount < questions.length
  const activeElapsedSeconds = useChapterElapsedSeconds(
    shouldShowActiveTimer ? chapterTiming.firstSubmittedAt : undefined,
  )
  const isFirstRoundComplete = questions.length > 0 && submittedCount === questions.length
  const shouldShowElapsedTime =
    viewMode === 'practice' &&
    practiceMode === 'initial' &&
    submittedCount > 0
  const elapsedSeconds = isFirstRoundComplete
    ? elapsedSecondsBetween(chapterTiming.firstSubmittedAt, chapterTiming.latestSubmittedAt)
    : activeElapsedSeconds
  const progressStatus = chapterProgressStatus(
    submittedCount,
    questions.length,
    wrongQuestions.length,
    reviewableWrongQuestions.length,
  )

  if (!chapters.length || !selectedChapter) {
    return (
      <section className="emptyPanel" aria-labelledby="empty-study-title">
        <h2 id="empty-study-title">No study content loaded</h2>
        <p>Run migrations and import Markdown content to start a local test session.</p>
      </section>
    )
  }

  function selectChapter(chapter: ChapterDetail) {
    const chapterQuestions = allChapterQuestions(chapter)
    const firstReviewableWrongQuestion = chapterQuestions.find((question) => {
      const attempt = attemptsByQuestionId[question.id]

      return (
        attempt !== undefined &&
        !attempt.isCorrect &&
        chapterQuestions.every((chapterQuestion) => attemptsByQuestionId[chapterQuestion.id]) &&
        attempt.attemptNumber < TOTAL_ATTEMPT_LIMIT
      )
    })
    const questionId = (firstReviewableWrongQuestion ?? chapterQuestions[0])?.id

    if (!questionId) return

    setSelectedChapterId(chapter.id)
    setSelectedQuestionId(questionId)
    setPracticeMode(firstReviewableWrongQuestion ? 'review' : 'initial')
    setViewMode('practice')
    replaceStudyUrl(chapter.id, questionId)
  }

  function selectQuestionByOffset(offset: number) {
    const nextQuestion = questions[selectedQuestionIndex + offset]!

    setSelectedQuestionId(nextQuestion.id)
    setPracticeMode('initial')
    setViewMode('practice')
    replaceStudyUrl(selectedChapter.id, nextQuestion.id)
  }

  function canReviewQuestion(questionId: string) {
    const attempt = attemptsByQuestionId[questionId]

    return (
      isWrongPracticeUnlocked &&
      attempt !== undefined &&
      !attempt.isCorrect &&
      attempt.attemptNumber < TOTAL_ATTEMPT_LIMIT
    )
  }

  function nextQuestionPracticeMode(questionId: string, requestedPracticeMode?: AttemptPhase) {
    if (requestedPracticeMode) return requestedPracticeMode
    if (practiceMode === 'review' && canReviewQuestion(questionId)) return 'review'
    return 'initial'
  }

  function selectQuestion(questionId: string, nextPracticeMode?: AttemptPhase) {
    setSelectedQuestionId(questionId)
    setPracticeMode(nextQuestionPracticeMode(questionId, nextPracticeMode))
    setViewMode('practice')
    replaceStudyUrl(selectedChapter.id, questionId)
  }

  function selectQuestionGroup(pageIndex: number) {
    selectQuestion(questions[pageIndex * QUESTION_NAV_PAGE_SIZE]!.id)
  }

  function selectWrongQuestionPractice() {
    const questionId = reviewableWrongQuestions[0]!.id
    setSelectedQuestionId(questionId)
    setPracticeMode('review')
    setViewMode('practice')
    replaceStudyUrl(selectedChapter.id, questionId)
  }

  function replaceStudyUrl(chapterId: string, questionId: string) {
    const params = new URLSearchParams()
    params.set('chapter', chapterId)
    params.set('question', questionId)

    router.replace(`/?${params.toString()}`, { scroll: false })
  }

  function showChapterDashboard() {
    setViewMode('dashboard')
    setPracticeMode('initial')
    router.replace('/', { scroll: false })
  }

  if (viewMode === 'dashboard') {
    return (
      <section className="studyWorkspace">
        <ChapterDashboard
          attemptsByQuestionId={attemptsByQuestionId}
          chapters={chapters}
          onSelectChapter={selectChapter}
        />
      </section>
    )
  }

  if (!selectedQuestion) {
    return (
      <section className="emptyPanel" aria-labelledby="empty-study-title">
        <h2 id="empty-study-title">No study content loaded</h2>
        <p>Run migrations and import Markdown content to start a local test session.</p>
      </section>
    )
  }

  return (
    <section className="studyWorkspace">
      <section aria-label="Study controls" className="studyControls focusedStudyControls">
        <button
          className="secondaryAction summaryAction"
          onClick={showChapterDashboard}
          type="button"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          All chapters
        </button>

        <div className="chapterContext" aria-label="Chapter">
          <span>Chapter {selectedChapter.number}</span>
          <strong>{selectedChapter.title}</strong>
        </div>

        <div className="controlSummary" aria-label="Chapter progress">
          <strong>
            {submittedCount} / {questions.length}
          </strong>
          <span>{wrongQuestions.length} wrong</span>
          <em>{progressStatus}</em>
        </div>

        {shouldShowElapsedTime ? (
          <div className="elapsedChip" aria-label="Chapter elapsed time">
            <Clock3 aria-hidden="true" size={16} />
            <span>
              {isFirstRoundComplete ? 'Finished in ' : ''}
              {formatElapsedTime(elapsedSeconds)}
            </span>
          </div>
        ) : null}

        <button
          className={viewMode === 'summary' ? 'secondaryAction summaryAction activeAction' : 'secondaryAction summaryAction'}
          onClick={() => setViewMode('summary')}
          type="button"
        >
          <ListChecks aria-hidden="true" size={16} />
          Chapter summary
        </button>
      </section>

      <nav aria-label="Question navigator" className="questionNavigator">
        {navigatorPageCount > 1 ? (
          <div className="questionRangeTabs" aria-label="Question ranges">
            {Array.from({ length: navigatorPageCount }, (_value, pageIndex) => {
              const firstQuestionNumber = pageIndex * QUESTION_NAV_PAGE_SIZE + 1
              const lastQuestionNumber = Math.min(
                questions.length,
                (pageIndex + 1) * QUESTION_NAV_PAGE_SIZE,
              )

              return (
                <button
                  className={pageIndex === activeNavigatorPage ? 'rangeTab active' : 'rangeTab'}
                  key={firstQuestionNumber}
                  onClick={() => selectQuestionGroup(pageIndex)}
                  type="button"
                >
                  {firstQuestionNumber}-{lastQuestionNumber}
                </button>
              )
            })}
          </div>
        ) : null}
        <div className="questionStrip">
          {visibleNavigatorQuestions.map((question, pageQuestionIndex) => {
            const index = activeNavigatorPage * QUESTION_NAV_PAGE_SIZE + pageQuestionIndex
            const attempt = attemptsByQuestionId[question.id]
            const status = statusForAttempt(attempt)
            const statusParts = navigatorStatusParts(attempt)
            const isActive = question.id === selectedQuestion.id

            return (
              <button
                aria-label={`${questionKindLabel(question)} question ${index + 1}: ${question.title} - ${status.label}${attempt ? `, ${attemptTryLabel(attempt.attemptNumber)}` : ''}`}
                className={`questionNumber ${status.className}${isActive ? ' active' : ''}`}
                key={question.id}
                onClick={() => selectQuestion(question.id)}
                type="button"
              >
                <span>{index + 1}</span>
                <small>
                  <span>{statusParts.result}</span>
                  {statusParts.tries ? <span>{statusParts.tries}</span> : null}
                </small>
              </button>
            )
          })}
        </div>
      </nav>

      <section aria-label="Question workspace" className="questionWorkspace">
        <div className="questionFocus">
          {viewMode === 'summary' ? (
            <ChapterQuestionSummary
              attemptsByQuestionId={attemptsByQuestionId}
              authoredCount={authoredCount}
              chapter={selectedChapter}
              isWrongPracticeUnlocked={isWrongPracticeUnlocked}
            officialCount={officialCount}
            onPracticeWrongQuestions={selectWrongQuestionPractice}
            onSelectQuestion={selectQuestion}
            questions={questions}
            reviewableWrongQuestions={reviewableWrongQuestions}
            wrongQuestions={wrongQuestions}
          />
          ) : (
            <QuestionPracticeCard
              chapter={selectedChapter}
              hasNextQuestion={selectedQuestionIndex < questions.length - 1}
              hasPreviousQuestion={selectedQuestionIndex > 0}
              isWrongPracticeUnlocked={isWrongPracticeUnlocked}
              key={`${selectedQuestion.id}:${attemptsByQuestionId[selectedQuestion.id]?.id ?? 'new'}`}
              onAttemptSubmitted={(questionId, attempt) => {
                setAttemptsByQuestionId((attempts) => ({ ...attempts, [questionId]: attempt }))
                router.refresh()
              }}
              onNextQuestion={() => selectQuestionByOffset(1)}
              onPreviousQuestion={() => selectQuestionByOffset(-1)}
              practiceMode={practiceMode}
              question={selectedQuestion}
              questionCount={questions.length}
              questionIndex={selectedQuestionIndex}
              studentId={studentId}
              latestAttempt={attemptsByQuestionId[selectedQuestion.id]}
            />
          )}
        </div>
      </section>
    </section>
  )
}

type ChapterDashboardProps = {
  attemptsByQuestionId: Record<string, QuestionAttempt>
  chapters: ChapterDetail[]
  onSelectChapter: (chapter: ChapterDetail) => void
}

function ChapterDashboard({
  attemptsByQuestionId,
  chapters,
  onSelectChapter,
}: ChapterDashboardProps) {
  const chapterMetrics = chapters.map((chapter) => ({
    chapter,
    metrics: chapterDashboardMetrics(chapter, attemptsByQuestionId),
  }))
  const totalQuestions = chapterMetrics.reduce(
    (count, { metrics }) => count + metrics.totalCount,
    0,
  )
  const submittedQuestions = chapterMetrics.reduce(
    (count, { metrics }) => count + metrics.submittedCount,
    0,
  )
  const correctQuestions = chapterMetrics.reduce(
    (count, { metrics }) => count + metrics.correctCount,
    0,
  )
  const reviewReadyCount = chapterMetrics.filter(
    ({ metrics }) =>
      metrics.totalCount > 0 &&
      metrics.submittedCount === metrics.totalCount &&
      metrics.reviewableWrongCount > 0,
  ).length

  return (
    <section className="chapterDashboard" aria-label="Chapter dashboard">
      <div className="chapterDashboardHeader">
        <div>
          <p className="eyebrow">Student dashboard</p>
          <h2>All chapters</h2>
          <p>Pick up the next chapter, finish open work, and come back to review misses.</p>
        </div>
        <div className="dashboardStats" aria-label="Overall student progress">
          <div>
            <strong>
              {submittedQuestions} / {totalQuestions}
            </strong>
            <span>submitted</span>
          </div>
          <div>
            <strong>{correctQuestions}</strong>
            <span>correct</span>
          </div>
          <div>
            <strong>{reviewReadyCount}</strong>
            <span>ready to review</span>
          </div>
        </div>
      </div>

      <div className="chapterDashboardTableWrap">
        <table className="chapterDashboardTable">
          <thead>
            <tr>
              <th>Chapter</th>
              <th>Progress</th>
              <th>Correct</th>
              <th>Wrong</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {chapterMetrics.map(({ chapter, metrics }) => (
              <tr key={chapter.id}>
                <td>
                  <div className="chapterTitleCell">
                    <strong>Chapter {chapter.number}</strong>
                    <span>{chapter.title}</span>
                  </div>
                </td>
                <td>
                  <div className="chapterProgressCell">
                    <div>
                      <span>
                        {metrics.submittedCount} / {metrics.totalCount} submitted
                      </span>
                      <span>{metrics.percentComplete}%</span>
                    </div>
                    <div
                      aria-label={`Chapter ${chapter.number} progress`}
                      aria-valuemax={100}
                      aria-valuemin={0}
                      aria-valuenow={metrics.percentComplete}
                      className="dashboardProgressTrack"
                      role="progressbar"
                    >
                      <span style={{ width: `${metrics.percentComplete}%` }} />
                    </div>
                  </div>
                </td>
                <td>{metrics.correctCount} correct</td>
                <td>{metrics.wrongCount} wrong</td>
                <td>
                  <span className={`statusPill ${metrics.status.className}`}>
                    {metrics.status.label}
                  </span>
                </td>
                <td>
                  <button
                    className="primaryAction compactAction"
                    disabled={metrics.totalCount === 0}
                    onClick={() => onSelectChapter(chapter)}
                    type="button"
                  >
                    {metrics.actionLabel}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

type ChapterQuestionSummaryProps = {
  attemptsByQuestionId: Record<string, QuestionAttempt>
  authoredCount: number
  chapter: ChapterDetail
  isWrongPracticeUnlocked: boolean
  officialCount: number
  onPracticeWrongQuestions: () => void
  onSelectQuestion: (questionId: string, practiceMode?: AttemptPhase) => void
  questions: StudyQuestion[]
  reviewableWrongQuestions: StudyQuestion[]
  wrongQuestions: StudyQuestion[]
}

function ChapterQuestionSummary({
  attemptsByQuestionId,
  authoredCount,
  chapter,
  isWrongPracticeUnlocked,
  officialCount,
  onPracticeWrongQuestions,
  onSelectQuestion,
  questions,
  reviewableWrongQuestions,
  wrongQuestions,
}: ChapterQuestionSummaryProps) {
  const reviewStatusMessage = !isWrongPracticeUnlocked
    ? `Submit all ${questions.length} questions to unlock wrong-question review.`
    : reviewableWrongQuestions.length > 0
      ? 'Wrong-question review is unlocked for this chapter.'
      : wrongQuestions.length > 0
        ? 'Review attempts are finished for this chapter.'
        : 'No wrong questions are waiting for review.'

  return (
    <article className="chapterSummaryPanel" aria-labelledby="chapter-summary-title">
      <div className="summaryHeader">
        <div>
          <h2 id="chapter-summary-title">Chapter {chapter.number} Question Summary</h2>
          <p>{reviewStatusMessage}</p>
        </div>
        <button
          className="secondaryAction"
          disabled={!isWrongPracticeUnlocked || reviewableWrongQuestions.length === 0}
          onClick={onPracticeWrongQuestions}
          type="button"
        >
          <RotateCcw aria-hidden="true" size={16} />
          Review wrong questions ({reviewableWrongQuestions.length})
        </button>
      </div>

      <div className="summaryMeta" aria-label="Chapter question mix">
        <span>{authoredCount} authored</span>
        <span>{officialCount} USABO</span>
      </div>

      <div className="summaryTableWrap">
        <table className="questionSummaryTable">
          <thead>
            <tr>
              <th>#</th>
              <th>Question</th>
              <th>Type</th>
              <th>Submitted</th>
              <th>Result</th>
              <th>Initial tries</th>
              <th>Review tries</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {questions.map((question, index) => {
              const attempt = attemptsByQuestionId[question.id]
              const status = statusForAttempt(attempt)
              const isWrong = attempt !== undefined && !attempt.isCorrect
              const isLockedWrong = isWrong && !isWrongPracticeUnlocked
              const counters = attemptCounters(attempt?.attemptNumber ?? 0)
              const canPracticeWrong =
                attempt !== undefined &&
                !attempt.isCorrect &&
                isWrongPracticeUnlocked &&
                attempt.attemptNumber < TOTAL_ATTEMPT_LIMIT
              const actionLabel = !attempt
                ? 'Start'
                : canPracticeWrong
                  ? 'Review'
                  : isLockedWrong
                    ? 'Locked'
                    : 'Open'

              return (
                <tr key={question.id}>
                  <td>{index + 1}</td>
                  <td>{question.id}</td>
                  <td>{questionKindLabel(question)}</td>
                  <td>{attempt ? 'Submitted' : 'Not submitted'}</td>
                  <td>
                    <span className={`statusPill ${status.className}`}>{status.label}</span>
                  </td>
                  <td>{counters.initialTries}</td>
                  <td>{counters.reviewTries}</td>
                  <td>
                    <button
                      className="secondaryAction compact"
                      disabled={isLockedWrong}
                      onClick={() => onSelectQuestion(question.id, canPracticeWrong ? 'review' : 'initial')}
                      type="button"
                    >
                      {actionLabel}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </article>
  )
}

function QuestionPracticeCard({
  chapter,
  hasNextQuestion,
  hasPreviousQuestion,
  isWrongPracticeUnlocked,
  latestAttempt,
  onAttemptSubmitted,
  onNextQuestion,
  onPreviousQuestion,
  practiceMode,
  question,
  questionIndex,
  questionCount,
  studentId,
}: QuestionPracticeCardProps) {
  const [visibleHintCount, setVisibleHintCount] = useState(0)
  const [selectedChoiceIds, setSelectedChoiceIds] = useState<string[]>(
    latestAttempt?.selectedChoiceIds ?? [],
  )
  const [submittedAttempt, setSubmittedAttempt] = useState<QuestionAttempt | null>(
    latestAttempt ?? null,
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const isMultiAnswer = question.correctChoiceIds.length > 1
  const isCorrect = submittedAttempt?.isCorrect ?? false
  const submittedAttemptNumber = submittedAttempt?.attemptNumber ?? 0
  const canTryAgain =
    submittedAttempt !== null &&
    !isCorrect &&
    (submittedAttemptNumber < INITIAL_ATTEMPT_LIMIT ||
      (practiceMode === 'review' &&
        isWrongPracticeUnlocked &&
        submittedAttemptNumber < TOTAL_ATTEMPT_LIMIT))
  const isWaitingForReview =
    submittedAttempt !== null &&
    !isCorrect &&
    submittedAttemptNumber >= INITIAL_ATTEMPT_LIMIT &&
    submittedAttemptNumber < TOTAL_ATTEMPT_LIMIT &&
    practiceMode !== 'review'
  const isReviewComplete =
    submittedAttempt !== null && !isCorrect && submittedAttemptNumber >= TOTAL_ATTEMPT_LIMIT
  const shouldShowFullAnalysis = isCorrect || isReviewComplete
  const canRevealHint = !isCorrect && visibleHintCount < question.hints.length
  const feedbackTitle = isCorrect
    ? 'Correct'
    : isReviewComplete
      ? 'Review complete'
      : isWaitingForReview
        ? 'Marked for review'
        : 'Not yet'
  const correctAnswer = correctAnswerText(question)
  const fullAnalysisSections = [
    { title: 'What you need to know', items: question.analysis.whatYouNeedToKnow },
    { title: 'Reasoning walkthrough', items: question.analysis.reasoningWalkthrough },
    { title: 'Each option', items: question.analysis.optionAnalysis },
    { title: 'Gap check', items: question.analysis.gapCheck },
    { title: 'Try it yourself', items: question.analysis.tryItYourself },
    { title: 'Memory hooks', items: question.analysis.memoryHooks },
    { title: 'Why this question is hard', items: question.analysis.whyThisQuestionIsHard },
  ]
  const guidedAnalysisSections = [
    { title: 'What you need to know', items: question.analysis.whatYouNeedToKnow },
    { title: 'Word roots / memory hooks', items: question.analysis.memoryHooks },
    { title: 'Try it yourself', items: question.analysis.tryItYourself },
    {
      title: 'Reasoning walkthrough',
      items: question.analysis.reasoningWalkthrough
        .filter((item) => !isEvaluateOptionsLeadIn(item) && !isAnswerRevealingReasoningItem(item))
        .slice(0, 3),
    },
  ]

  function resetForRetry() {
    setSelectedChoiceIds([])
    setSubmittedAttempt(null)
    setSubmissionError(null)
  }

  function revealNextHint() {
    setVisibleHintCount((count) => Math.min(count + 1, question.hints.length))
  }

  function toggleChoice(choiceId: string) {
    if (!isMultiAnswer) {
      setSelectedChoiceIds([choiceId])
      return
    }

    setSelectedChoiceIds((choiceIds) =>
      choiceIds.includes(choiceId)
        ? choiceIds.filter((id) => id !== choiceId)
        : [...choiceIds, choiceId],
    )
  }

  async function submitAnswer() {
    setIsSubmitting(true)
    setSubmissionError(null)

    try {
      const response = await fetch('/api/study/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          questionId: question.id,
          practiceMode,
          selectedChoiceIds,
        }),
      })

      if (!response.ok) {
        if (response.status === 409) {
          const body = (await response.json()) as { error?: string }
          setSubmissionError(body.error ?? 'This attempt is not available yet.')
          return
        }

        throw new Error(await response.text())
      }

      const attempt = (await response.json()) as QuestionAttempt
      setSubmittedAttempt(attempt)
      onAttemptSubmitted(question.id, attempt)
    } catch {
      const localAttempt: QuestionAttempt = {
        id: 0,
        questionId: question.id,
        selectedChoiceIds,
        isCorrect: sameChoiceSet(selectedChoiceIds, question.correctChoiceIds),
        submittedAt: new Date().toISOString(),
        attemptNumber: (submittedAttempt?.attemptNumber ?? latestAttempt?.attemptNumber ?? 0) + 1,
      }
      setSubmittedAttempt(localAttempt)
      onAttemptSubmitted(question.id, localAttempt)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <article className="questionCard" aria-labelledby="active-question-title">
      <div className="playerControls">
        <button
          aria-label="Previous question"
          className="secondaryAction playerButton"
          disabled={!hasPreviousQuestion}
          onClick={onPreviousQuestion}
          type="button"
        >
          <ArrowLeft aria-hidden="true" size={16} />
        </button>
        <strong>
          Question {questionIndex + 1} of {questionCount}
        </strong>
        <button
          aria-label="Next question"
          className="secondaryAction playerButton"
          disabled={!hasNextQuestion}
          onClick={onNextQuestion}
          type="button"
        >
          <ArrowRight aria-hidden="true" size={16} />
        </button>
      </div>

      <div className="practiceLayout">
        <section className="questionDocument" aria-label="Question prompt">
          <div className="questionMeta">
            <span className={question.kind === 'authored' ? 'typeBadge authored' : 'typeBadge usabo'}>
              {questionKindLabel(question)}
            </span>
            <span>Chapter {chapter.number}</span>
            <span>{isMultiAnswer ? 'Multi-answer' : 'Single answer'}</span>
            <span>{question.difficulty}</span>
          </div>

          <div className="questionHeader">
            <div>
              <h2 id="active-question-title">{question.id}</h2>
              <MarkdownContent markdown={question.promptMarkdown} />
            </div>
          </div>

          <details className="attemptRule">
            <summary>
              <CircleHelp aria-hidden="true" size={15} />
              2 tries now, 2 review tries later
            </summary>
            <p>
              A wrong answer shows guided help without the answer. Full analysis appears after a
              correct answer, or after four wrong tries across initial practice and wrong-question
              review.
            </p>
          </details>

          <div className="hintStack" aria-live="polite">
            {question.hints.slice(0, visibleHintCount).map((hint) => (
              <div className="hintBox" key={hint.title}>
                <strong>{hint.title}</strong>
                <span>{hint.body}</span>
              </div>
            ))}
          </div>

          {submittedAttempt ? (
            <section className={isCorrect ? 'feedback correct' : 'feedback incorrect'}>
              <div className="analysisHeader">
                <h4>{shouldShowFullAnalysis ? 'Question analysis' : 'Guided review'}</h4>
                {shouldShowFullAnalysis && question.explanation.answer ? <p>{question.explanation.answer}</p> : null}
              </div>
              <dl>
                {shouldShowFullAnalysis ? (
                  <div aria-label="Correct answer" className="correctAnswerPanel">
                    <dt>Correct answer</dt>
                    <dd>{correctAnswer}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>In plain words</dt>
                  <dd>{question.explanation.plainWords}</dd>
                </div>
                <div>
                  <dt>Core rule</dt>
                  <dd>{question.explanation.coreRule}</dd>
                </div>
              </dl>
              <AnalysisDeck
                sections={shouldShowFullAnalysis ? fullAnalysisSections : guidedAnalysisSections}
              />
              {shouldShowFullAnalysis && question.explanation.readMore.length ? (
                <>
                  <strong>Read more</strong>
                  <ul>
                    {question.explanation.readMore.map((item) => (
                      <li key={item}>
                        <BookOpen aria-hidden="true" size={14} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </section>
          ) : null}
        </section>

        <section className="answerPanel" aria-label="Answer panel">
          {submittedAttempt ? (
            <section className={isCorrect ? 'feedbackBanner correct' : 'feedbackBanner incorrect'}>
              <div className="feedbackTop">
                <h3>{feedbackTitle}</h3>
                {canTryAgain || canRevealHint ? (
                  <div className="feedbackActions">
                    {canRevealHint ? (
                      <button
                        className="secondaryAction compact"
                        onClick={revealNextHint}
                        type="button"
                      >
                        <Lightbulb aria-hidden="true" size={16} />
                        Show hint
                      </button>
                    ) : null}
                    {canTryAgain ? (
                      <button
                        className="secondaryAction compact"
                        onClick={resetForRetry}
                        type="button"
                      >
                        <RotateCcw aria-hidden="true" size={16} />
                        Try again
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
              {canTryAgain ? (
                <p>Use the clues, then try again without the answer being shown.</p>
              ) : null}
              {isWaitingForReview ? (
                <p>
                  {isWrongPracticeUnlocked
                    ? 'Open chapter summary to start wrong-question review.'
                    : `Submit all ${questionCount} questions to unlock wrong-question review.`}
                </p>
              ) : null}
              {isReviewComplete ? (
                <p>
                  Four wrong tries are complete. Review the full explanation, then revisit the
                  source material before another study session.
                </p>
              ) : null}
            </section>
          ) : null}

          <fieldset className="choiceList">
            <legend>{isMultiAnswer ? 'Choose all that apply' : 'Choose one answer'}</legend>
            {question.choices.map((choice) => (
              <label className="choiceItem" key={choice.id}>
                <input
                  checked={selectedChoiceIds.includes(choice.id)}
                  disabled={submittedAttempt !== null}
                  name={question.id}
                  onChange={() => toggleChoice(choice.id)}
                  type={isMultiAnswer ? 'checkbox' : 'radio'}
                />
                <div className="choiceBody">
                  <strong>{choice.label}.</strong>
                  <MarkdownContent className="choiceMarkdown" markdown={choice.markdown} />
                </div>
              </label>
            ))}
          </fieldset>

          {!submittedAttempt ? (
            <div className="questionActions">
              {canRevealHint ? (
                <button
                  className="secondaryAction"
                  onClick={revealNextHint}
                  type="button"
                >
                  <Lightbulb aria-hidden="true" size={16} />
                  Show hint
                </button>
              ) : null}
              <button
                className="primaryAction"
                disabled={selectedChoiceIds.length === 0 || isSubmitting}
                onClick={submitAnswer}
                type="button"
              >
                {isSubmitting ? 'Submitting...' : 'Submit answer'}
              </button>
            </div>
          ) : null}

          {submissionError ? <p className="errorText">{submissionError}</p> : null}
        </section>
      </div>
    </article>
  )
}

function AnalysisDeck({ sections }: { sections: AnalysisSectionProps[] }) {
  const visibleSections = sections.filter((section) => section.items.length > 0)
  const [activeIndex, setActiveIndex] = useState(0)

  if (!visibleSections.length) return null

  const activePanelIndex = Math.min(activeIndex, visibleSections.length - 1)
  const activeSection = visibleSections[activePanelIndex]!

  return (
    <section className="analysisDeck" aria-label="Analysis sections">
      <div className="analysisTabs" role="tablist" aria-label="Analysis section tabs">
        {visibleSections.map((section, index) => {
          const isActive = section.title === activeSection.title

          return (
            <button
              aria-controls={`analysis-panel-${index}`}
              aria-selected={isActive}
              className={isActive ? 'analysisTab active' : 'analysisTab'}
              id={`analysis-tab-${index}`}
              key={section.title}
              onClick={() => setActiveIndex(index)}
              role="tab"
              type="button"
            >
              {section.title}
            </button>
          )
        })}
      </div>
      <section
        aria-labelledby={`analysis-tab-${activePanelIndex}`}
        className="analysisSection"
        id={`analysis-panel-${activePanelIndex}`}
        role="tabpanel"
      >
        <ul>
          {activeSection.items.map((item) => (
            <li key={item}>
              <MarkdownContent
                className="analysisMarkdown"
                markdown={analysisItemMarkdown(item)}
              />
            </li>
          ))}
        </ul>
      </section>
    </section>
  )
}

function sameChoiceSet(left: string[], right: string[]) {
  return left.length === right.length && left.every((choiceId) => right.includes(choiceId))
}
