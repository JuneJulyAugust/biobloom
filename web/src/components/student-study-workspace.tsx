import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleCheck,
  Clock3,
  CircleHelp,
  ListChecks,
  Lightbulb,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'

import { MarkdownContent } from '@/components/markdown-content'
import { mockHref } from '@/lib/study/mock-schedule'
import { DecemberReviewWorkspace } from '@/components/december-review/december-review-workspace'
import { StudentWorkspaceLayout, type StudyArea } from '@/components/student-workspace-layout'
import { useStudyShortcuts } from '@/components/use-study-shortcuts'
import {
  analysisItemMarkdown,
  filterGuidedAnalysisItems,
} from '@/lib/study/analysis-content'
import {
  TOTAL_ATTEMPT_LIMIT,
  attemptCounters,
  canReviewQuestion,
  chapterProgressStatus,
  computeQuestionFeedback,
  resolveEntryPracticeMode,
  type AttemptPhase,
} from '@/lib/study/attempt-lifecycle'
import { studyPartForChapter, studyParts } from '@/lib/study/study-parts'
import { acceptsEitherChoice, isCorrectChoiceSet } from '@/lib/study/answer-key'
import type { MockOnlyPaper } from '@/lib/study/open-mock'
import type { ChapterDetail, QuestionAttempt, StudyQuestion } from '@/lib/study/types'
import type { ChapterStudyDocument, ChapterStudyDocumentKind } from '@/lib/study/types'

// Load the exam bank only when the student opens Mock exams.
const OpenMockWorkspace = dynamic(() => import('@/components/open-mock-workspace').then(module => module.OpenMockWorkspace), {
  loading: () => <p role="status">Loading mock exams…</p>,
})

type StudentStudyWorkspaceProps = {
  chapters: ChapterDetail[]
  initialChapterId?: string
  initialGuideId?: string
  initialQuestionId?: string
  initialStudyArea?: string
  initialMockId?: string
  mockOnlyPapers?: MockOnlyPaper[]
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

type StudentViewMode = 'dashboard' | 'practice' | 'summary' | 'guide' | 'review' | 'mock'
type StudyGuideSection = Exclude<ChapterStudyDocumentKind, 'concept'> | 'concept'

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

const otherStudyPart = { id: 'other', name: 'Other chapters', textbook: '', focus: false }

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

  return correctChoices.map((choice) => `${choice.label}. ${choice.text}`).join(acceptsEitherChoice(question.id, question.correctChoiceIds) ? ' or ' : '; ')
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
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const remainingSeconds = totalSeconds % 60

  if (days > 0) return `${days} d ${hours % 24} h`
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

function studyGuideDocuments(chapter: ChapterDetail | undefined) {
  if (!chapter?.studyGuide) return []

  return [
    chapter.studyGuide.essentials,
    ...chapter.studyGuide.concepts,
    chapter.studyGuide.misconceptions,
  ].filter((document) => document.markdown.trim())
}

function firstStudyGuideDocumentId(chapter: ChapterDetail | undefined) {
  return studyGuideDocuments(chapter)[0]?.id ?? null
}

function studyGuideDocumentById(chapter: ChapterDetail, documentId: string) {
  return studyGuideDocuments(chapter).find((document) => document.id === documentId)
}

function studyGuideHref(chapterId: string, documentId: string) {
  const params = new URLSearchParams()
  params.set('chapter', chapterId)
  params.set('guide', documentId)

  return `/?${params.toString()}`
}

const bareStudyGuideReferencePattern =
  /(^|[\s])((?:(?:\.\.\/|\.\/)+(?:concepts\/)?[a-z0-9][a-z0-9-]*(?:\.md)?(?:#[A-Za-z0-9_~:%-]+)?|concepts\/[a-z0-9][a-z0-9-]*(?:\.md)?(?:#[A-Za-z0-9_~:%-]+)?|(?:misconceptions|essentials)(?:\.md)?#[A-Za-z0-9_~:%-]+))(?=[.,;:)\]\s]|$)/gi

const fencedCodeBlockPattern = /(```[\s\S]*?```)/g

function studyGuideMarkdownForRendering(
  chapter: ChapterDetail,
  document: ChapterStudyDocument,
) {
  return document.markdown
    .split(fencedCodeBlockPattern)
    .map((part) => {
      if (part.startsWith('```')) return part

      return part.replace(bareStudyGuideReferencePattern, (match, prefix: string, href: string) => {
        const resolvedHref = resolveStudyGuideMarkdownHref(chapter, document, href)
        if (resolvedHref === href) return match

        return `${prefix}[${studyGuideReferenceLabel(href)}](${href})`
      })
    })
    .join('')
}

function resolveStudyGuideMarkdownHref(
  chapter: ChapterDetail,
  currentDocument: ChapterStudyDocument,
  href: string,
) {
  if (!isRelativeStudyGuideHref(href)) return href

  const target = studyGuideTargetForHref(chapter, currentDocument, href)
  if (!target) return href

  const resolvedHref = studyGuideHref(chapter.id, target.document.id)

  return target.fragment ? `${resolvedHref}#${target.fragment}` : resolvedHref
}

function isRelativeStudyGuideHref(href: string) {
  return (
    !href.startsWith('#') &&
    !href.startsWith('/') &&
    !href.startsWith('//') &&
    !/^[a-z][a-z0-9+.-]*:/i.test(href)
  )
}

function studyGuideTargetForHref(
  chapter: ChapterDetail,
  currentDocument: ChapterStudyDocument,
  href: string,
) {
  const { fragment, path } = splitHrefFragment(href)
  const documentId = studyGuideDocumentIdForPath(chapter.id, currentDocument, path)
  const document = documentId ? studyGuideDocumentById(chapter, documentId) : null

  return document ? { document, fragment } : null
}

function splitHrefFragment(href: string) {
  const hashIndex = href.indexOf('#')

  if (hashIndex === -1) {
    return { fragment: '', path: href }
  }

  return {
    fragment: href.slice(hashIndex + 1),
    path: href.slice(0, hashIndex),
  }
}

function studyGuideDocumentIdForPath(
  chapterId: string,
  currentDocument: ChapterStudyDocument,
  hrefPath: string,
) {
  const pathSegments = hrefPath
    .trim()
    .replace(/\\/g, '/')
    .split('/')
    .filter((segment) => segment && segment !== '.' && segment !== '..')

  if (pathSegments[0] === 'concepts') {
    pathSegments.shift()
  }

  const rawSlug = pathSegments.at(-1)?.replace(/\.md$/i, '') ?? ''
  if (!rawSlug) return currentDocument.id

  return `${chapterId}/${rawSlug}`
}

function studyGuideReferenceLabel(href: string) {
  const { fragment, path } = splitHrefFragment(href)
  const pathLabel = path
    .replace(/\.md$/i, '')
    .split('/')
    .filter((segment) => segment && segment !== '.' && segment !== '..')
    .at(-1)

  return (fragment || pathLabel || 'study guide')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function studyGuideSectionForKind(kind: ChapterStudyDocumentKind): StudyGuideSection {
  return kind === 'concept' ? 'concept' : kind
}

export function StudentStudyWorkspace({
  chapters,
  initialChapterId,
  initialGuideId,
  initialQuestionId,
  initialStudyArea,
  initialMockId,
  mockOnlyPapers,
  studentId,
}: StudentStudyWorkspaceProps) {
  const router = useRouter()
  const initial = initialSelection(chapters, initialChapterId, initialQuestionId)
  const [attemptsByQuestionId, setAttemptsByQuestionId] = useState<Record<string, QuestionAttempt>>(
    () => attemptsFromChapters(chapters),
  )
  const [newIncorrectAttempts, setNewIncorrectAttempts] = useState<Record<string, QuestionAttempt>>({})
  const [selectedChapterId, setSelectedChapterId] = useState(initial.chapterId)
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(initial.questionId)
  const [viewMode, setViewMode] = useState<StudentViewMode>(
    () => {
      if (initialStudyArea === 'mock' || initialStudyArea === 'review') return initialStudyArea
      if (initialGuideId) return 'guide'
      return initialChapterId || initialQuestionId ? 'practice' : 'dashboard'
    },
  )
  const [mockId, setMockId] = useState(initialMockId ?? null)
  const [chapterSearch, setChapterSearch] = useState('')
  const [expandedPart, setExpandedPart] = useState<string | null>(() => {
    const partIds = new Set(chapters.map((chapter) => (studyPartForChapter(chapter.number) ?? otherStudyPart).id))
    if (partIds.size === 1) return [...partIds][0]!
    const startingChapter = chapters.find((chapter) => chapter.id === initialChapterId)
    return startingChapter ? (studyPartForChapter(startingChapter.number) ?? otherStudyPart).id : null
  })
  const [practiceMode, setPracticeMode] = useState<AttemptPhase>('initial')
  const selectedChapter =
    chapters.find((chapter) => chapter.id === selectedChapterId) ?? chapters[0]
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(
    () => initialGuideId ?? firstStudyGuideDocumentId(selectedChapter),
  )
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
  const progressStatus = chapterProgressStatus({
    submittedCount,
    questionCount: questions.length,
    wrongCount: wrongQuestions.length,
    reviewableWrongCount: reviewableWrongQuestions.length,
  })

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
    const chapterAttempts = chapterQuestions.map((q) => attemptsByQuestionId[q.id])
    const isChapterComplete = chapterAttempts.every((a) => a !== undefined)

    const firstReviewableWrongQuestion = chapterQuestions.find((question) =>
      canReviewQuestion({
        latestAttempt: attemptsByQuestionId[question.id] ?? null,
        isWrongPracticeUnlocked: isChapterComplete,
      }),
    )
    const questionId = (firstReviewableWrongQuestion ?? chapterQuestions[0])?.id

    if (!questionId) return

    setSelectedChapterId(chapter.id)
    setSelectedQuestionId(questionId)
    setSelectedGuideId(firstStudyGuideDocumentId(chapter))
    setPracticeMode(firstReviewableWrongQuestion ? 'review' : 'initial')
    setViewMode('practice')
    replaceStudyUrl(chapter.id, questionId)
  }

  function selectQuestionByOffset(offset: number) {
    const nextQuestion = questions[selectedQuestionIndex + offset]!
    const mode = resolveEntryPracticeMode({
      latestAttempt: attemptsByQuestionId[nextQuestion.id] ?? null,
      currentPracticeMode: practiceMode,
      isWrongPracticeUnlocked,
    })

    setSelectedQuestionId(nextQuestion.id)
    setPracticeMode(mode)
    setViewMode('practice')
    replaceStudyUrl(selectedChapter.id, nextQuestion.id)
  }

  function selectQuestion(questionId: string, nextPracticeMode?: AttemptPhase) {
    const mode = resolveEntryPracticeMode({
      latestAttempt: attemptsByQuestionId[questionId] ?? null,
      currentPracticeMode: practiceMode,
      isWrongPracticeUnlocked,
      requestedMode: nextPracticeMode,
    })

    setSelectedQuestionId(questionId)
    setPracticeMode(mode)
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

  function replaceGuideUrl(chapterId: string, guideId: string, scroll: boolean) {
    const params = new URLSearchParams()
    params.set('chapter', chapterId)
    params.set('guide', guideId)

    router.replace(`/?${params.toString()}`, { scroll })
  }

  function showStudyGuide(chapter: ChapterDetail = selectedChapter, guideId?: string, scroll = false) {
    const activeChapterGuideId = chapter.id === selectedChapter.id ? selectedGuideId : null
    const documentId = guideId ?? activeChapterGuideId ?? firstStudyGuideDocumentId(chapter)
    if (!documentId) return

    setSelectedChapterId(chapter.id)
    setSelectedGuideId(documentId)
    setViewMode('guide')
    replaceGuideUrl(chapter.id, documentId, scroll)
  }

  function showChapterDashboard() {
    setViewMode('dashboard')
    setPracticeMode('initial')
    router.replace('/')
  }

  function showMock(id: string | null) {
    setMockId(id)
    // The papers are already loaded. Keep the URL in sync even on an immediate reload.
    window.history.replaceState(null, '', mockHref(id))
  }

  function showStudyArea(area: StudyArea) {
    if (area === 'chapters') {
      showChapterDashboard()
      return
    }
    if (area === 'review') {
      setViewMode(area)
      router.replace('/?study=review')
      return
    }
    setViewMode('mock')
    showMock(area === 'map' ? 'open-study' : mockId === 'open-study' ? null : mockId)
  }

  const area = viewMode === 'mock' ? (mockId === 'open-study' ? 'map' : 'mock')
    : viewMode === 'review' ? 'review' : 'chapters'

  if (viewMode === 'dashboard' || viewMode === 'review' || viewMode === 'mock') {
    return (
      <StudentWorkspaceLayout area={area} onSelect={showStudyArea}>
        {viewMode === 'dashboard' ? (
          <ChapterDashboard
            attemptsByQuestionId={attemptsByQuestionId}
            chapters={chapters}
            expandedPart={expandedPart}
            search={chapterSearch}
            onSearchChange={setChapterSearch}
            onTogglePart={(partId) => setExpandedPart(expandedPart === partId ? null : partId)}
            onOpenStudyGuide={showStudyGuide}
            onSelectChapter={selectChapter}
          />
        ) : viewMode === 'review' ? (
          <DecemberReviewWorkspace
            chapters={chapters}
            studentId={studentId}
            questionBrowser={{ attempts: attemptsByQuestionId, newIncorrectAttempts, guideHref: studyGuideHref }}
          />
        ) : (
          <OpenMockWorkspace
            chapters={chapters}
            mockOnlyPapers={mockOnlyPapers}
            studentId={studentId}
            paperId={mockId}
            onSelectPaper={showMock}
            guideHref={studyGuideHref}
          />
        )}
      </StudentWorkspaceLayout>
    )
  }

  if (viewMode !== 'guide' && !selectedQuestion) {
    return (
      <StudentWorkspaceLayout area={area} onSelect={showStudyArea}>
        <section className="emptyPanel" aria-labelledby="empty-study-title">
          <h2 id="empty-study-title">No study content loaded</h2>
          <p>Run migrations and import Markdown content to start a local test session.</p>
        </section>
      </StudentWorkspaceLayout>
    )
  }

  return (
    <StudentWorkspaceLayout area={area} onSelect={showStudyArea}>
      <section aria-label="Study controls" className="practiceBar">
        <button className="prepBack practiceBack" onClick={showChapterDashboard} type="button">
          <ArrowLeft aria-hidden="true" size={16} />
          All chapters
        </button>

        <div className="chapterContext" aria-label="Chapter">
          <span>Chapter {selectedChapter.number}</span>
          <strong title={selectedChapter.title}>{selectedChapter.title}</strong>
        </div>

        <div className="controlSummary" aria-label="Chapter progress">
          <div>
            <strong>
              {submittedCount} / {questions.length}
            </strong>
            <span>{wrongQuestions.length} wrong</span>
            <em>{progressStatus}</em>
          </div>
          <span className="dashboardProgressTrack" aria-hidden="true">
            <span style={{ width: `${chapterDashboardMetrics(selectedChapter, attemptsByQuestionId).percentComplete}%` }} />
          </span>
        </div>

        {shouldShowElapsedTime ? (
          <div className="elapsedChip" aria-label="Chapter elapsed time">
            <Clock3 aria-hidden="true" size={15} />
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

      {viewMode !== 'guide' ? <nav aria-label="Question navigator" className="questionNavigator">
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
            const isActive = question.id === selectedQuestion.id
            const label = `${questionKindLabel(question)} question ${index + 1}: ${question.title} - ${status.label}${attempt ? `, ${attemptTryLabel(attempt.attemptNumber)}` : ''}`
            const StatusIcon = attempt?.isCorrect ? Check : X

            return (
              <button
                aria-current={isActive ? 'step' : undefined}
                aria-label={label}
                className={`questionNumber ${status.className}${isActive ? ' active' : ''}`}
                key={question.id}
                onClick={() => selectQuestion(question.id)}
                title={label}
                type="button"
              >
                <span>{index + 1}</span>
                {attempt ? <StatusIcon aria-hidden="true" size={13} /> : null}
              </button>
            )
          })}
        </div>
      </nav> : null}

      <section aria-label="Question workspace" className="questionWorkspace">
        <div className="questionFocus">
          {viewMode === 'guide' ? (
            <ChapterStudyGuideView
              chapter={selectedChapter}
              onSelectDocument={(documentId, scroll) => showStudyGuide(selectedChapter, documentId, scroll)}
              selectedDocumentId={selectedGuideId}
            />
          ) : viewMode === 'summary' ? (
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
                if (selectedQuestion.kind === 'official' && !attempt.isCorrect) {
                  setNewIncorrectAttempts((attempts) => ({ ...attempts, [questionId]: attempt }))
                }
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
    </StudentWorkspaceLayout>
  )
}

type ChapterStudyGuideViewProps = {
  chapter: ChapterDetail
  onSelectDocument: (documentId: string, scroll?: boolean) => void
  selectedDocumentId: string | null
}

function ChapterStudyGuideView({
  chapter,
  onSelectDocument,
  selectedDocumentId,
}: ChapterStudyGuideViewProps) {
  const documentNav = useRef<HTMLElement>(null)
  const documents = studyGuideDocuments(chapter)
  const selectedDocument =
    documents.find((document) => document.id === selectedDocumentId) ?? documents[0]

  useEffect(() => {
    const nav = documentNav.current
    const active = nav?.querySelector('.active')
    if (!nav || !active) return
    nav.scrollLeft += active.getBoundingClientRect().left - nav.getBoundingClientRect().left
  }, [selectedDocument?.id])
  const activeSection = selectedDocument
    ? studyGuideSectionForKind(selectedDocument.kind)
    : 'essentials'
  const sections = ([
    {
      documents: chapter.studyGuide?.essentials.markdown.trim()
        ? [chapter.studyGuide.essentials]
        : [],
      id: 'essentials',
      label: 'Essentials',
    },
    {
      documents: chapter.studyGuide?.concepts.filter((document) => document.markdown.trim()) ?? [],
      id: 'concept',
      label: 'Concepts',
    },
    {
      documents: chapter.studyGuide?.misconceptions.markdown.trim()
        ? [chapter.studyGuide.misconceptions]
        : [],
      id: 'misconceptions',
      label: 'Misconceptions',
    },
  ] satisfies Array<{
    documents: ChapterStudyDocument[]
    id: StudyGuideSection
    label: string
  }>).filter((section) => section.documents.length > 0)
  const activeDocuments =
    sections.find((section) => section.id === activeSection)?.documents ?? documents

  if (!selectedDocument) {
    return (
      <article className="chapterSummaryPanel" aria-labelledby="chapter-guide-title">
        <h2 id="chapter-guide-title">Chapter {chapter.number} Study Guide</h2>
        <p>No study-guide content is available for this chapter yet.</p>
      </article>
    )
  }

  const renderedMarkdown = studyGuideMarkdownForRendering(chapter, selectedDocument)
  const documentIndex = documents.indexOf(selectedDocument)
  const pages = [
    { direction: 'Previous', document: documents[documentIndex - 1] },
    { direction: 'Next', document: documents[documentIndex + 1] },
  ]

  return (
    <article className="studyGuidePanel" aria-labelledby="chapter-guide-title">
      <div className="studyGuideHeader">
        <div>
          <p className="eyebrow">Chapter reference</p>
          <h2 id="chapter-guide-title">Chapter {chapter.number} Study Guide</h2>
          <p>{chapter.title}</p>
        </div>
      </div>

      <div className="studyGuideTabs" role="tablist" aria-label="Study guide sections">
        {sections.map((section) => (
          <button
            aria-selected={section.id === activeSection}
            className={section.id === activeSection ? 'analysisTab active' : 'analysisTab'}
            key={section.id}
            onClick={() => onSelectDocument(section.documents[0]!.id)}
            role="tab"
            type="button"
          >
            {section.label}
          </button>
        ))}
      </div>

      <div className="studyGuideLayout">
        <nav aria-label="Study guide documents" className="studyGuideDocumentNav" ref={documentNav}>
          {activeDocuments.map((document) => (
            <button
              aria-label={document.title}
              className={document.id === selectedDocument.id ? 'active' : ''}
              key={document.id}
              onClick={() => onSelectDocument(document.id)}
              type="button"
            >
              <strong>{document.title}</strong>
              {document.summary ? <span>{document.summary}</span> : null}
            </button>
          ))}
        </nav>

        <section className="studyGuideArticle" aria-label={selectedDocument.title}>
          <h3>{selectedDocument.title}</h3>
          <MarkdownContent
            className="studyGuideMarkdown"
            markdown={renderedMarkdown}
            resolveHref={(href) => resolveStudyGuideMarkdownHref(chapter, selectedDocument, href)}
          />
          {documents.length > 1 ? (
            <nav aria-label="Study guide pages" className="studyGuidePager">
              {pages.map(({ direction, document }) => document ? (
                <button
                  aria-label={`${direction}: ${document.title}`}
                  className={direction === 'Next' ? 'next' : ''}
                  key={direction}
                  onClick={() => onSelectDocument(document.id, true)}
                  type="button"
                >
                  <span>{direction}</span>
                  <strong>{document.title}</strong>
                </button>
              ) : null)}
            </nav>
          ) : null}
        </section>
      </div>
    </article>
  )
}

type ChapterDashboardActions = {
  onOpenStudyGuide: (chapter: ChapterDetail) => void
  onSelectChapter: (chapter: ChapterDetail) => void
}

type ChapterDashboardProps = ChapterDashboardActions & {
  attemptsByQuestionId: Record<string, QuestionAttempt>
  chapters: ChapterDetail[]
  expandedPart: string | null
  search: string
  onSearchChange: (search: string) => void
  onTogglePart: (partId: string) => void
}

function ChapterDashboard({
  attemptsByQuestionId,
  chapters,
  expandedPart,
  search,
  onSearchChange,
  onTogglePart,
  ...actions
}: ChapterDashboardProps) {
  const searchInput = useRef<HTMLInputElement>(null)
  const query = search.trim().toLowerCase()
  const chapterNumber = query.match(/^(?:chapter\s+)?(\d+)$/)?.[1]
  const chapterMetrics = chapters.map((chapter) => ({
    chapter,
    metrics: chapterDashboardMetrics(chapter, attemptsByQuestionId),
    partId: (studyPartForChapter(chapter.number) ?? otherStudyPart).id,
  }))
  const parts = [...studyParts, otherStudyPart].map((part) => ({
    ...part,
    entries: chapterMetrics.filter((entry) => entry.partId === part.id),
  })).filter((part) => part.entries.length)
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
  const matchingChapters = query ? chapterMetrics.filter(({ chapter }) => chapterNumber
    ? chapter.number === Number(chapterNumber)
    : chapter.title.toLowerCase().includes(query),
  ) : []
  const upNext = recommendedChapter(parts.flatMap((part) => part.entries), attemptsByQuestionId)

  return (
    <section className="chapterDashboard" aria-label="Chapter dashboard">
      <header className="chapterDashboardHeader">
        <h2>All chapters</h2>
        <p>Campbell Biology, 12th edition</p>
      </header>
      <div className="dashboardStats" aria-label="Overall student progress">
        <div>
          <span>Questions</span>
          <strong>{submittedQuestions} / {totalQuestions}</strong>
          <span>submitted</span>
          <span className="dashboardProgressTrack" aria-hidden="true">
            <span style={{ width: `${totalQuestions ? (100 * submittedQuestions) / totalQuestions : 0}%` }} />
          </span>
        </div>
        <div>
          <span>Accuracy</span>
          <strong>{submittedQuestions ? `${Math.round((100 * correctQuestions) / submittedQuestions)}%` : '—'}</strong>
          <span>{correctQuestions} correct</span>
        </div>
        <div>
          <span>Review</span>
          <strong>{reviewReadyCount}</strong>
          <span>chapters ready to review</span>
        </div>
      </div>
      {upNext ? <UpNextCard {...upNext} {...actions} /> : null}
      <div className="chapterSearch">
        <label htmlFor="chapter-search">Find a chapter</label>
        <div className="chapterSearchField">
          <Search aria-hidden="true" size={18} />
          <input id="chapter-search" ref={searchInput} placeholder="Chapter number or title" type="search" value={search} onChange={(event) => onSearchChange(event.target.value)} />
          {search && (
            <button aria-label="Clear chapter search" type="button" onClick={() => { onSearchChange(''); searchInput.current?.focus() }}>
              <X aria-hidden="true" size={18} />
            </button>
          )}
        </div>
      </div>
      {query ? (
        <section className="chapterSearchResults" aria-label="Chapter search results">
          <p role="status">{matchingChapters.length ? `${matchingChapters.length} ${matchingChapters.length === 1 ? 'chapter' : 'chapters'} found` : 'No chapters match your search.'}</p>
          {matchingChapters.length > 0 && <ChapterPartTable entries={matchingChapters} {...actions} />}
        </section>
      ) : [{ title: 'Focus areas', focus: true }, { title: 'Additional parts', focus: false }].map(({ title, focus }) => {
        const sectionParts = parts.filter((part) => part.focus === focus)
        if (!sectionParts.length) return null

        return (
          <section key={title} className="chapterPartSection" aria-label={title}>
            <h3>{title}</h3>
            {sectionParts.map((part) => {
              const expanded = part.id === expandedPart
              const submitted = part.entries.reduce((count, { metrics }) => count + metrics.submittedCount, 0)
              const total = part.entries.reduce((count, { metrics }) => count + metrics.totalCount, 0)
              const descriptionId = `study-part-${part.id}-description`
              const panelId = `study-part-${part.id}-chapters`

              return (
                <div className="chapterPart" key={part.id}>
                  <button
                    aria-controls={panelId}
                    aria-describedby={`${descriptionId} ${panelId}-progress`}
                    aria-expanded={expanded}
                    aria-label={part.name}
                    className="chapterPartToggle"
                    onClick={() => onTogglePart(part.id)}
                    type="button"
                  >
                    <span className="chapterPartName">{part.name}</span>
                    <span className="chapterPartDescription" id={descriptionId}>
                      {part.textbook && <span>{part.textbook}</span>}
                      <span>{part.entries.length} {part.entries.length === 1 ? 'chapter' : 'chapters'}</span>
                    </span>
                    <span className="chapterPartProgress">
                      <span id={`${panelId}-progress`}>{submitted} / {total} submitted</span>
                      <span className="dashboardProgressTrack" aria-hidden="true"><span style={{ width: `${total ? 100 * submitted / total : 0}%` }} /></span>
                    </span>
                    <ChevronRight aria-hidden="true" size={20} />
                  </button>
                  <div id={panelId} hidden={!expanded}>
                    {expanded && <ChapterPartTable entries={part.entries} {...actions} />}
                  </div>
                </div>
              )
            })}
          </section>
        )
      })}
    </section>
  )
}

type ChapterEntry = { chapter: ChapterDetail; metrics: ChapterDashboardMetrics }
type UpNext = ChapterEntry & { reason: 'continue' | 'review' | 'start' }

function recommendedChapter(
  entries: ChapterEntry[],
  attemptsByQuestionId: Record<string, QuestionAttempt>,
): UpNext | null {
  const latestActivity = ({ chapter }: ChapterEntry) => Math.max(
    ...allChapterQuestions(chapter).flatMap((question) => {
      const attempt = attemptsByQuestionId[question.id]
      return attempt ? [Date.parse(attempt.submittedAt)] : []
    }),
  )
  const mostRecent = (candidates: ChapterEntry[]) =>
    candidates.toSorted((left, right) => latestActivity(right) - latestActivity(left))[0]

  const inProgress = mostRecent(entries.filter(({ metrics }) => metrics.status.className === 'inProgress'))
  if (inProgress) return { ...inProgress, reason: 'continue' }
  const reviewReady = mostRecent(entries.filter(({ metrics }) => metrics.status.className === 'wrong'))
  if (reviewReady) return { ...reviewReady, reason: 'review' }
  const fresh = entries.find(({ metrics }) => metrics.status.className === 'notSubmitted' && metrics.totalCount > 0)
  return fresh ? { ...fresh, reason: 'start' } : null
}

const upNextCopy = {
  continue: { eyebrow: 'Continue where you left off', action: 'Continue practice' },
  review: { eyebrow: 'Ready for review', action: 'Review wrong questions' },
  start: { eyebrow: 'Start here', action: 'Start practice' },
} as const

function UpNextCard({ chapter, metrics, reason, onOpenStudyGuide, onSelectChapter }: UpNext & ChapterDashboardActions) {
  const copy = upNextCopy[reason]

  return (
    <section className="upNextCard" aria-labelledby="up-next-title">
      <div className="upNextBody">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h3 id="up-next-title">
          <span>Chapter {chapter.number}</span> {chapter.title}
        </h3>
        <div className="upNextProgress">
          <span className="dashboardProgressTrack" aria-hidden="true">
            <span style={{ width: `${metrics.percentComplete}%` }} />
          </span>
          <span>
            {metrics.submittedCount} / {metrics.totalCount} submitted
            {metrics.reviewableWrongCount > 0 ? ` · ${metrics.reviewableWrongCount} to review` : ''}
          </span>
        </div>
      </div>
      <div className="upNextActions">
        <button className="primaryAction" onClick={() => onSelectChapter(chapter)} type="button">
          {copy.action}
          <ArrowRight aria-hidden="true" size={16} />
        </button>
        {studyGuideDocuments(chapter).length ? (
          <button
            aria-label={`Read the Chapter ${chapter.number} study guide`}
            className="secondaryAction"
            onClick={() => onOpenStudyGuide(chapter)}
            type="button"
          >
            <BookOpen aria-hidden="true" size={16} />
            Study guide
          </button>
        ) : null}
      </div>
    </section>
  )
}

function ChapterPartTable({
  entries,
  onOpenStudyGuide,
  onSelectChapter,
}: ChapterDashboardActions & {
  entries: ChapterEntry[]
}) {
  return (
    <div className="chapterDashboardTableWrap">
      <table className="chapterDashboardTable">
        <thead>
          <tr>
            <th>Chapter</th>
            <th>Progress</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(({ chapter, metrics }) => (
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
                  <small>
                    {metrics.correctCount} correct · {metrics.wrongCount} wrong
                  </small>
                </div>
              </td>
              <td>
                <span className={`statusPill ${metrics.status.className}`}>
                  {metrics.status.label}
                </span>
              </td>
              <td>
                <div className="dashboardActionGroup">
                  <button
                    aria-label={metrics.actionLabel}
                    className="secondaryAction compactAction practiceRowAction"
                    disabled={metrics.totalCount === 0}
                    onClick={() => onSelectChapter(chapter)}
                    type="button"
                  >
                    Practice
                  </button>
                  <button
                    aria-label={`Study guide Chapter ${chapter.number}`}
                    className="prepTextButton compactAction"
                    disabled={!studyGuideDocuments(chapter).length}
                    onClick={() => onOpenStudyGuide(chapter)}
                    type="button"
                  >
                    <BookOpen aria-hidden="true" size={15} />
                    Study guide
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
  const isMultiAnswer = !acceptsEitherChoice(question.id, question.correctChoiceIds) &&
    (question.correctChoiceIds.length > 1 || /\bselect all\b/i.test(question.promptMarkdown))

  const feedback = computeQuestionFeedback({
    latestAttempt: submittedAttempt
      ? { isCorrect: submittedAttempt.isCorrect, attemptNumber: submittedAttempt.attemptNumber }
      : null,
    practiceMode,
    isWrongPracticeUnlocked,
  })
  const isCorrect = submittedAttempt?.isCorrect ?? false
  const canRevealHint = !isCorrect && visibleHintCount < question.hints.length
  const canRevealFeedbackHint = feedback.canRevealHint && canRevealHint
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
    { title: 'What you need to know', items: filterGuidedAnalysisItems(question.analysis.whatYouNeedToKnow) },
    { title: 'Word roots / memory hooks', items: question.analysis.memoryHooks },
    { title: 'Try it yourself', items: question.analysis.tryItYourself },
    {
      title: 'Reasoning walkthrough',
      items: filterGuidedAnalysisItems(question.analysis.reasoningWalkthrough, 3),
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

        if (response.status === 503) {
          // No database configured — local grading for mock/fixture development
          const localAttempt: QuestionAttempt = {
            id: 0,
            questionId: question.id,
            selectedChoiceIds,
            isCorrect: isCorrectChoiceSet(selectedChoiceIds, question.correctChoiceIds, question.id),
            submittedAt: new Date().toISOString(),
            attemptNumber: (submittedAttempt?.attemptNumber ?? latestAttempt?.attemptNumber ?? 0) + 1,
          }
          setSubmittedAttempt(localAttempt)
          onAttemptSubmitted(question.id, localAttempt)
          return
        }

        throw new Error(await response.text())
      }

      const attempt = (await response.json()) as QuestionAttempt
      setSubmittedAttempt(attempt)
      onAttemptSubmitted(question.id, attempt)
    } catch (error) {
      setSubmissionError(
        error instanceof Error && error.message
          ? error.message
          : 'Could not submit answer. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const canSubmit = !submittedAttempt && selectedChoiceIds.length > 0 && !isSubmitting
  const canContinue = submittedAttempt !== null && hasNextQuestion && !feedback.canTryAgain
  const submittedResult = isCorrect ? 'correct' : 'incorrect'
  const choiceLabels = question.choices.map((choice) => choice.label)

  useStudyShortcuts(choiceLabels, (shortcut) => {
    switch (shortcut.kind) {
      case 'previous':
        if (hasPreviousQuestion) onPreviousQuestion()
        return
      case 'next':
        if (hasNextQuestion) onNextQuestion()
        return
      case 'choice':
        if (!submittedAttempt) toggleChoice(question.choices[shortcut.index]!.id)
        return
      case 'submit':
        if (canSubmit) void submitAnswer()
        else if (canContinue) onNextQuestion()
    }
  })

  return (
    <article className="questionCard" aria-labelledby="active-question-title">
      <header className="questionCardHeader">
        <div>
          <div className="questionMeta">
            <span className={question.kind === 'authored' ? 'typeBadge authored' : 'typeBadge usabo'}>
              {questionKindLabel(question)}
            </span>
            <span>{question.id}</span>
            <span>{isMultiAnswer ? 'Multi-answer' : 'Single answer'}</span>
            <span>{question.difficulty}</span>
          </div>
          <h2 id="active-question-title">Question {questionIndex + 1} of {questionCount}</h2>
        </div>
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
      </header>

      <section className="questionDocument" aria-label="Question prompt">
        <MarkdownContent markdown={question.promptMarkdown} />

        <div className="hintStack" aria-live="polite">
          {question.hints.slice(0, visibleHintCount).map((hint) => (
            <div className="hintBox" key={hint.title}>
              <strong>{hint.title}</strong>
              <span>{hint.body}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="answerPanel" aria-label="Answer panel">
        <fieldset className="choiceList">
          <legend>{isMultiAnswer ? 'Choose all that apply' : 'Choose one answer'}</legend>
          {question.choices.map((choice) => {
            const isSelected = selectedChoiceIds.includes(choice.id)

            return (
              <label
                className="choiceItem"
                data-answer-key={feedback.shouldShowFullAnalysis && question.correctChoiceIds.includes(choice.id)}
                data-result={submittedAttempt && isSelected ? submittedResult : undefined}
                data-selected={isSelected}
                key={choice.id}
              >
                <input
                  checked={isSelected}
                  disabled={submittedAttempt !== null}
                  name={question.id}
                  onChange={() => toggleChoice(choice.id)}
                  type={isMultiAnswer ? 'checkbox' : 'radio'}
                />
                <span className="choiceLetter" aria-hidden="true">{choice.label}</span>
                <MarkdownContent className="choiceMarkdown" markdown={choice.markdown} />
              </label>
            )
          })}
        </fieldset>

        {submittedAttempt ? (
          <section className={isCorrect ? 'feedbackBanner correct' : 'feedbackBanner incorrect'}>
            <div className="feedbackTop">
              {isCorrect ? <CircleCheck aria-hidden="true" size={22} /> : <Lightbulb aria-hidden="true" size={22} />}
              <h3>{feedback.heading}</h3>
              {feedback.canTryAgain || canRevealFeedbackHint || canContinue ? (
                <div className="feedbackActions">
                  {canRevealFeedbackHint ? (
                    <button
                      className="secondaryAction compact"
                      onClick={revealNextHint}
                      type="button"
                    >
                      <Lightbulb aria-hidden="true" size={16} />
                      Show hint
                    </button>
                  ) : null}
                  {feedback.canTryAgain ? (
                    <button
                      className="secondaryAction compact"
                      onClick={resetForRetry}
                      type="button"
                    >
                      <RotateCcw aria-hidden="true" size={16} />
                      Try again
                    </button>
                  ) : null}
                  {canContinue ? (
                    <button className="primaryAction compact" onClick={onNextQuestion} type="button">
                      Continue to question {questionIndex + 2}
                      <ArrowRight aria-hidden="true" size={16} />
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
            {feedback.canTryAgain ? (
              <p>Use the clues, then try again without the answer being shown.</p>
            ) : null}
            {feedback.isLockedOut ? (
              <p>
                {feedback.lockoutReason === 'chapter_incomplete'
                  ? `Submit all ${questionCount} questions to unlock wrong-question review.`
                  : 'Open chapter summary to start wrong-question review.'}
              </p>
            ) : null}
            {feedback.heading === 'Review complete' ? (
              <p>
                Four wrong tries are complete. Review the full explanation, then revisit the
                source material before another study session.
              </p>
            ) : null}
          </section>
        ) : (
          <div className="questionActions">
            <p className="shortcutHint">
              Keys: {choiceLabels[0]}–{choiceLabels.at(-1)} choose · Enter submit · ← → move
            </p>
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
              disabled={!canSubmit}
              onClick={submitAnswer}
              type="button"
            >
              {isSubmitting ? 'Submitting...' : 'Submit answer'}
            </button>
          </div>
        )}

        {submissionError ? <p className="errorText">{submissionError}</p> : null}
      </section>

      {submittedAttempt ? (
        <section className={isCorrect ? 'feedback correct' : 'feedback incorrect'}>
          <div className="analysisHeader">
            <h4>{feedback.shouldShowFullAnalysis ? 'Question analysis' : 'Guided review'}</h4>
            {feedback.shouldShowFullAnalysis && question.explanation.answer ? <p>{question.explanation.answer}</p> : null}
          </div>
          <dl>
            {feedback.shouldShowFullAnalysis ? (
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
            sections={feedback.shouldShowFullAnalysis ? fullAnalysisSections : guidedAnalysisSections}
          />
          {feedback.shouldShowFullAnalysis && question.explanation.readMore.length ? (
            <>
              <strong>Read more</strong>
              <ul>
                {question.explanation.readMore.map((item) => {
                  const document = studyGuideDocumentById(chapter, item)

                  return (
                    <li key={item}>
                      <BookOpen aria-hidden="true" size={14} />
                      {document ? (
                        <a
                          href={studyGuideHref(chapter.id, document.id)}
                          rel="noreferrer"
                          target="_blank"
                        >
                          {document.title}
                        </a>
                      ) : (
                        item
                      )}
                    </li>
                  )
                })}
              </ul>
            </>
          ) : null}
        </section>
      ) : null}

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
