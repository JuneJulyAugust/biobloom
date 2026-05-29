import { BookOpen, CheckCircle2, RotateCcw, TrendingUp } from 'lucide-react'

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
  const completedChapters = student.chapters.filter(
    (chapter) => chapter.total > 0 && chapter.answered === chapter.total,
  ).length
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
        <div className="parentMetric">
          <CheckCircle2 aria-hidden="true" size={18} />
          <span>Completed chapters</span>
          <strong>{completedChapters}</strong>
        </div>
      </div>

      <section aria-labelledby="chapter-progress-title" className="progressTable">
        <h3 id="chapter-progress-title">Chapter progress</h3>
        <div className="parentTableWrap">
          <table className="parentChapterTable" aria-label={`${student.studentName} chapter progress`}>
            <thead>
              <tr>
                <th>Chapter</th>
                <th>Progress</th>
                <th>Review</th>
                <th>First worked</th>
                <th>Latest work</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {student.chapters.map((chapter) => {
                const isComplete = chapter.total > 0 && chapter.answered === chapter.total

                return (
                  <tr key={chapter.chapterId}>
                    <td>{chapter.chapterTitle}</td>
                    <td>
                      <strong>
                        {chapter.answered} / {chapter.total}
                      </strong>
                    </td>
                    <td>{chapter.wrongQueueCount} items</td>
                    <td>{formatDate(chapter.firstSubmittedAt)}</td>
                    <td>{formatDate(chapter.latestSubmittedAt)}</td>
                    <td>{formatDuration(chapter.activeSeconds)}</td>
                    <td>
                      <span className={`statusPill ${isComplete ? 'correct' : 'inProgress'}`}>
                        {isComplete ? 'Complete' : chapter.answered > 0 ? 'In progress' : 'Not started'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="parentInsightGrid">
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

        <section aria-labelledby="recent-activity-title">
          <h3 id="recent-activity-title">Recent activity</h3>
          <div className="activityList">
            {student.recentActivity.length ? (
              student.recentActivity.map((activity) => <span key={activity}>{activity}</span>)
            ) : (
              <span>No submissions yet</span>
            )}
          </div>
        </section>
      </div>
    </section>
  )
}

function formatDate(value: string | undefined) {
  if (!value) return 'Not started'

  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

function formatDuration(seconds: number | null) {
  if (seconds === null) return 'Not started'

  const minutes = Math.max(0, Math.round(seconds / 60))
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (hours === 0) return `${remainingMinutes} min`
  if (remainingMinutes === 0) return `${hours} h`
  return `${hours} h ${remainingMinutes} min`
}
