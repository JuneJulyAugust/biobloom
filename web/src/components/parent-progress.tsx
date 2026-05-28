import { BookOpen, RotateCcw, TrendingUp } from 'lucide-react'

import type { ParentProgress } from '@/lib/study/types'

type ParentProgressProps = {
  progress: ParentProgress
}

export function ParentProgressPanel({ progress }: ParentProgressProps) {
  const student = progress.students[0]

  if (!student) {
    return (
      <section aria-labelledby="parent-progress-title" className="parentPanel">
        <p className="eyebrow">Parent workspace</p>
        <h2 id="parent-progress-title">Parent Progress</h2>
        <p>No linked students yet.</p>
      </section>
    )
  }

  const answered = student.chapters.reduce((total, chapter) => total + chapter.answered, 0)
  const total = student.chapters.reduce((sum, chapter) => sum + chapter.total, 0)
  const wrongQueueCount = student.chapters.reduce(
    (sum, chapter) => sum + chapter.wrongQueueCount,
    0,
  )
  const completion = total ? Math.round((answered / total) * 100) : 0

  return (
    <section aria-labelledby="parent-progress-title" className="parentPanel">
      <div className="parentHeader">
        <div>
          <p className="eyebrow">Parent workspace</p>
          <h2 id="parent-progress-title">Parent Progress</h2>
          <p>Track chapter coverage and review pressure for {student.studentName}.</p>
        </div>
        <div className="linkedStudent">{student.studentName}</div>
      </div>

      <div className="parentMetrics" aria-label={`${student.studentName} progress metrics`}>
        <div className="parentMetric">
          <BookOpen aria-hidden="true" size={18} />
          <span>Answered</span>
          <strong>
            {answered} / {total}
          </strong>
        </div>
        <div className="parentMetric">
          <RotateCcw aria-hidden="true" size={18} />
          <span>Wrong-question queue</span>
          <strong>{wrongQueueCount}</strong>
        </div>
        <div className="parentMetric">
          <TrendingUp aria-hidden="true" size={18} />
          <span>Coverage</span>
          <strong>{completion}%</strong>
        </div>
      </div>

      <section aria-labelledby="chapter-progress-title" className="progressTable">
        <h3 id="chapter-progress-title">Chapter progress</h3>
        <div className="progressRows">
          {student.chapters.map((chapter) => (
            <div className="progressRow" key={chapter.chapterId}>
              <span>{chapter.chapterTitle}</span>
              <strong>
                {chapter.answered} / {chapter.total}
              </strong>
              <span>{chapter.wrongQueueCount} review items</span>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="weak-concepts-title">
        <h3 id="weak-concepts-title">Watch list</h3>
        <div className="tagList">
          {student.weakConcepts.length ? (
            student.weakConcepts.map((concept) => <span key={concept}>{concept}</span>)
          ) : (
            <span>No weak concepts yet</span>
          )}
        </div>
      </section>
    </section>
  )
}
