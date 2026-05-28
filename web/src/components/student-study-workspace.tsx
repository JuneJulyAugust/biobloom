import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CircleHelp,
  Lightbulb,
  RotateCcw,
} from 'lucide-react'
import { useMemo, useState } from 'react'

import type { ChapterDetail, StudyQuestion } from '@/lib/study/types'

type StudentStudyWorkspaceProps = {
  chapters: ChapterDetail[]
}

type QuestionPracticeCardProps = {
  chapter: ChapterDetail
  hasNextQuestion: boolean
  hasPreviousQuestion: boolean
  onNextQuestion: () => void
  onPreviousQuestion: () => void
  question: StudyQuestion
  questionIndex: number
  questionCount: number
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

export function StudentStudyWorkspace({ chapters }: StudentStudyWorkspaceProps) {
  const [selectedChapterId, setSelectedChapterId] = useState(chapters[0]?.id)
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    allChapterQuestions(chapters[0])[0]?.id ?? null,
  )
  const selectedChapter =
    chapters.find((chapter) => chapter.id === selectedChapterId) ?? chapters[0]
  const questions = useMemo(() => allChapterQuestions(selectedChapter), [selectedChapter])
  const selectedQuestion =
    questions.find((question) => question.id === selectedQuestionId) ?? questions[0]
  const selectedQuestionIndex = questions.findIndex((question) => question.id === selectedQuestion.id)
  const authoredCount = selectedChapter.authoredQuestions.length
  const officialCount = selectedChapter.officialQuestions.length

  function selectChapter(chapterId: string) {
    const chapter = chapters.find((candidate) => candidate.id === chapterId) ?? chapters[0]
    setSelectedChapterId(chapter.id)
    setSelectedQuestionId(allChapterQuestions(chapter)[0]?.id ?? null)
  }

  function selectQuestionByOffset(offset: number) {
    const nextQuestion = questions[selectedQuestionIndex + offset]
    if (nextQuestion) setSelectedQuestionId(nextQuestion.id)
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
            onChange={(event) => setSelectedQuestionId(event.target.value)}
            value={selectedQuestion.id}
          >
            {questions.map((question, index) => (
              <option key={question.id} value={question.id}>
                {index + 1}. {questionKindLabel(question)} {question.title}
              </option>
            ))}
          </select>
        </label>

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
              onClick={() => setSelectedQuestionId(question.id)}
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
            key={selectedQuestion.id}
            onNextQuestion={() => selectQuestionByOffset(1)}
            onPreviousQuestion={() => selectQuestionByOffset(-1)}
            question={selectedQuestion}
            questionCount={questions.length}
            questionIndex={selectedQuestionIndex}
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
  onNextQuestion,
  onPreviousQuestion,
  question,
  questionIndex,
  questionCount,
}: QuestionPracticeCardProps) {
  const [visibleHintCount, setVisibleHintCount] = useState(0)
  const [selectedChoiceIds, setSelectedChoiceIds] = useState<string[]>([])
  const [submittedChoiceIds, setSubmittedChoiceIds] = useState<string[] | null>(null)
  const isMultiAnswer = question.correctChoiceIds.length > 1
  const isCorrect = submittedChoiceIds
    ? sameChoiceSet(submittedChoiceIds, question.correctChoiceIds)
    : false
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
    if (submittedChoiceIds) return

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
          <h2 id="active-question-title">{question.title}</h2>
          <p>{question.prompt}</p>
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
              disabled={submittedChoiceIds !== null}
              name={question.id}
              onChange={() => toggleChoice(choice.id)}
              type={isMultiAnswer ? 'checkbox' : 'radio'}
            />
            <span>
              <strong>{choice.label}.</strong> {choice.text}
            </span>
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
          disabled={selectedChoiceIds.length === 0 || submittedChoiceIds !== null}
          onClick={() => setSubmittedChoiceIds(selectedChoiceIds)}
          type="button"
        >
          Submit answer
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

      {submittedChoiceIds ? (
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

      {submittedChoiceIds ? (
        <button
          className="secondaryAction compact"
          onClick={() => {
            setVisibleHintCount(0)
            setSelectedChoiceIds([])
            setSubmittedChoiceIds(null)
          }}
          type="button"
        >
          <RotateCcw aria-hidden="true" size={16} />
          Try again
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
