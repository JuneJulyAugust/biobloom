import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CircleHelp,
  Lightbulb,
  RotateCcw,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'

import { MarkdownContent } from '@/components/markdown-content'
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
  onNextQuestion: () => void
  onPreviousQuestion: () => void
  onAttemptSubmitted: (questionId: string, attempt: QuestionAttempt) => void
  question: StudyQuestion
  questionIndex: number
  questionCount: number
  studentId: string
}

type AnalysisSectionProps = {
  items: string[]
  title: string
}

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

function attemptsFromChapters(chapters: ChapterDetail[]) {
  return Object.fromEntries(
    chapters.flatMap((chapter) =>
      allChapterQuestions(chapter)
        .filter((question) => question.latestAttempt)
        .map((question) => [question.id, question.latestAttempt as QuestionAttempt]),
    ),
  )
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
  const selectedChapter =
    chapters.find((chapter) => chapter.id === selectedChapterId) ?? chapters[0]
  const questions = useMemo(
    () => (selectedChapter ? allChapterQuestions(selectedChapter) : []),
    [selectedChapter],
  )
  const selectedQuestion =
    questions.find((question) => question.id === selectedQuestionId) ?? questions[0]
  const selectedQuestionIndex = questions.findIndex((question) => question.id === selectedQuestion?.id)
  const authoredCount = selectedChapter?.authoredQuestions.length ?? 0
  const officialCount = selectedChapter?.officialQuestions.length ?? 0
  const submittedCount = questions.filter((question) => attemptsByQuestionId[question.id]).length

  if (!chapters.length || !selectedChapter || !selectedQuestion) {
    return (
      <section className="emptyPanel" aria-labelledby="empty-study-title">
        <h2 id="empty-study-title">No study content loaded</h2>
        <p>Run migrations and import Markdown content to start a local test session.</p>
      </section>
    )
  }

  function selectChapter(chapterId: string) {
    const chapter = chapters.find((candidate) => candidate.id === chapterId) ?? chapters[0]
    const questionId = allChapterQuestions(chapter)[0]?.id ?? null
    setSelectedChapterId(chapter.id)
    setSelectedQuestionId(questionId)
    replaceStudyUrl(chapter.id, questionId)
  }

  function selectQuestionByOffset(offset: number) {
    const nextQuestion = questions[selectedQuestionIndex + offset]
    if (!nextQuestion) return

    setSelectedQuestionId(nextQuestion.id)
    replaceStudyUrl(selectedChapter.id, nextQuestion.id)
  }

  function selectQuestion(questionId: string) {
    setSelectedQuestionId(questionId)
    replaceStudyUrl(selectedChapter.id, questionId)
  }

  function replaceStudyUrl(chapterId: string, questionId: string | null) {
    const params = new URLSearchParams()
    params.set('chapter', chapterId)
    if (questionId) params.set('question', questionId)

    router.replace(`/?${params.toString()}`, { scroll: false })
  }

  return (
    <section className="studyWorkspace">
      <section aria-label="Study controls" className="studyControls">
        <label className="controlGroup" htmlFor="chapter-select">
          <span>Chapter</span>
          <select
            id="chapter-select"
            onChange={(event) => selectChapter(event.target.value)}
            value={selectedChapter.id}
          >
            {chapters.map((chapter) => (
              <option key={chapter.id} value={chapter.id}>
                Chapter {chapter.number}: {chapter.title}
              </option>
            ))}
          </select>
        </label>

        <label className="controlGroup questionJump" htmlFor="question-select">
          <span>Jump to question</span>
          <select
            id="question-select"
            onChange={(event) => selectQuestion(event.target.value)}
            value={selectedQuestion.id}
          >
            {questions.map((question, index) => (
              <option key={question.id} value={question.id}>
                {index + 1}. {questionKindLabel(question)} {question.title}
              </option>
            ))}
          </select>
        </label>

        <div className="controlSummary" aria-label="Chapter progress">
          <strong>
            {submittedCount} / {questions.length}
          </strong>
          <span>submitted / total</span>
        </div>

        <div className="controlSummary" aria-label="Question set summary">
          <strong>{questions.length}</strong>
          <span>
            {authoredCount} authored, {officialCount} USABO
          </span>
        </div>
      </section>

      <nav aria-label="Question navigator" className="questionNavigator">
        <div className="questionStrip">
          {questions.map((question, index) => (
            <button
              aria-label={`${questionKindLabel(question)} question ${index + 1}: ${question.title}`}
              className={question.id === selectedQuestion.id ? 'questionNumber active' : 'questionNumber'}
              key={question.id}
              onClick={() => selectQuestion(question.id)}
              type="button"
            >
              <span>{index + 1}</span>
              <small>{question.kind === 'authored' ? 'A' : 'U'}</small>
            </button>
          ))}
        </div>
      </nav>

      <section aria-label="Question workspace" className="questionWorkspace">
        <div className="questionFocus">
          <QuestionPracticeCard
            chapter={selectedChapter}
            hasNextQuestion={selectedQuestionIndex < questions.length - 1}
            hasPreviousQuestion={selectedQuestionIndex > 0}
            key={`${selectedQuestion.id}:${attemptsByQuestionId[selectedQuestion.id]?.id ?? 'new'}`}
            onAttemptSubmitted={(questionId, attempt) => {
              setAttemptsByQuestionId((attempts) => ({ ...attempts, [questionId]: attempt }))
              router.refresh()
            }}
            onNextQuestion={() => selectQuestionByOffset(1)}
            onPreviousQuestion={() => selectQuestionByOffset(-1)}
            question={selectedQuestion}
            questionCount={questions.length}
            questionIndex={selectedQuestionIndex}
            studentId={studentId}
            latestAttempt={attemptsByQuestionId[selectedQuestion.id]}
          />
        </div>
      </section>
    </section>
  )
}

function QuestionPracticeCard({
  chapter,
  hasNextQuestion,
  hasPreviousQuestion,
  latestAttempt,
  onAttemptSubmitted,
  onNextQuestion,
  onPreviousQuestion,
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
  const isMultiAnswer = question.correctChoiceIds.length > 1
  const isCorrect = submittedAttempt?.isCorrect ?? false
  const correctAnswer = correctAnswerText(question)
  const analysisSections = [
    { title: 'What you need to know', items: question.analysis.whatYouNeedToKnow },
    { title: 'Reasoning walkthrough', items: question.analysis.reasoningWalkthrough },
    { title: 'Each option', items: question.analysis.optionAnalysis },
    { title: 'Gap check', items: question.analysis.gapCheck },
    { title: 'Try it yourself', items: question.analysis.tryItYourself },
    { title: 'Memory hooks', items: question.analysis.memoryHooks },
    { title: 'Why this question is hard', items: question.analysis.whyThisQuestionIsHard },
  ]

  function toggleChoice(choiceId: string) {
    if (submittedAttempt) return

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

    try {
      const response = await fetch('/api/study/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          questionId: question.id,
          selectedChoiceIds,
        }),
      })

      if (!response.ok) throw new Error(await response.text())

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
          Previous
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
          Next
          <ArrowRight aria-hidden="true" size={16} />
        </button>
      </div>

      <div className="questionMeta">
        <span className={question.kind === 'authored' ? 'typeBadge authored' : 'typeBadge usabo'}>
          {questionKindLabel(question)}
        </span>
        <span>Chapter {chapter.number}</span>
        <span>{isMultiAnswer ? 'Multi-answer' : 'Single answer'}</span>
      </div>

      <div className="questionHeader">
        <div>
          <h2 id="active-question-title">{question.id}</h2>
          <MarkdownContent markdown={question.promptMarkdown} />
        </div>
        <div className="difficultyPill">
          <CircleHelp aria-hidden="true" size={15} />
          {question.difficulty}
        </div>
      </div>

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

      <div className="questionActions">
        {visibleHintCount < question.hints.length ? (
          <button
            className="secondaryAction"
            onClick={() => setVisibleHintCount((count) => count + 1)}
            type="button"
          >
            <Lightbulb aria-hidden="true" size={16} />
            Show hint
          </button>
        ) : null}
        <button
          className="primaryAction"
          disabled={selectedChoiceIds.length === 0 || submittedAttempt !== null || isSubmitting}
          onClick={submitAnswer}
          type="button"
        >
          {isSubmitting ? 'Submitting...' : 'Submit answer'}
        </button>
      </div>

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
          <h3>{isCorrect ? 'Correct' : 'Not yet'}</h3>
          <div className="analysisHeader">
            <h4>Question analysis</h4>
            {question.explanation.answer ? <p>{question.explanation.answer}</p> : null}
          </div>
          <dl>
            <div>
              <dt>Correct answer</dt>
              <dd>{correctAnswer}</dd>
            </div>
            <div>
              <dt>In plain words</dt>
              <dd>{question.explanation.plainWords}</dd>
            </div>
            <div>
              <dt>Core rule</dt>
              <dd>{question.explanation.coreRule}</dd>
            </div>
          </dl>
          <div className="analysisDetails">
            {analysisSections.map((section) => (
              <AnalysisSection
                items={section.items}
                key={section.title}
                title={section.title}
              />
            ))}
          </div>
          <strong>Read more</strong>
          <ul>
            {question.explanation.readMore.map((item) => (
              <li key={item}>
                <BookOpen aria-hidden="true" size={14} />
                {item}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {submittedAttempt ? (
        <button
          className="secondaryAction compact"
          onClick={() => {
            setVisibleHintCount(0)
            setSelectedChoiceIds([])
            setSubmittedAttempt(null)
          }}
          type="button"
        >
          <RotateCcw aria-hidden="true" size={16} />
          Practice again
        </button>
      ) : null}
    </article>
  )
}

function AnalysisSection({ items, title }: AnalysisSectionProps) {
  if (!items.length) return null

  return (
    <section className="analysisSection">
      <h5>{title}</h5>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

function sameChoiceSet(left: string[], right: string[]) {
  return left.length === right.length && left.every((choiceId) => right.includes(choiceId))
}
