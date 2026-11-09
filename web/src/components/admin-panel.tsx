'use client'

import { Database, FileQuestion, ShieldAlert, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { StudyResetRequest } from '@/lib/study/postgres-actions'
import type { ChapterSummary } from '@/lib/study/types'

type AdminPanelProps = {
  bulkResetEnabled: boolean
  chapterCount: number
  chapters: Pick<ChapterSummary, 'id' | 'number' | 'title'>[]
  questionCount: number
  submittedQuestionCount: number
}

type DeleteAction = {
  successMessage: string
  title: string
  warning: string
} & StudyResetRequest

const deleteActions: (DeleteAction & { description: string; icon: typeof Database })[] = [
  {
    description: 'Clear Cindy\'s attempts while keeping the current content set.',
    icon: Database,
    scope: 'study',
    successMessage: 'Study attempts deleted. Cindy can test the chapter flow from a clean state.',
    title: 'Delete study data',
    warning: 'This removes submitted answers and wrong-question queues. Imported questions stay available.',
  },
  {
    description: 'Clear imported chapter/question content and dependent attempts.',
    icon: FileQuestion,
    scope: 'questions',
    successMessage: 'Imported questions deleted. Run `npm run db:import` to reload content.',
    title: 'Delete questions',
    warning: 'This removes chapters, questions, choices, analyses, and dependent attempts.',
  },
  {
    description: 'Clear both imported content and study attempts.',
    icon: ShieldAlert,
    scope: 'all',
    successMessage: 'All local study data deleted. Run `npm run db:bootstrap` to rebuild from scratch.',
    title: 'Delete all',
    warning: 'This is a full reset of the local study database.',
  },
]

export function AdminPanel({
  bulkResetEnabled,
  chapterCount,
  chapters,
  questionCount,
  submittedQuestionCount,
}: AdminPanelProps) {
  const router = useRouter()
  const [status, setStatus] = useState<'idle' | 'clearing' | 'cleared' | 'failed'>('idle')
  const [activeAction, setActiveAction] = useState<DeleteAction | null>(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [selectedChapterId, setSelectedChapterId] = useState('')
  const selectedChapter = chapters.find((chapter) => chapter.id === selectedChapterId)

  async function clearDatabase(action: DeleteAction) {
    setStatus('clearing')
    setErrorMessage('')

    try {
      const response = await fetch('/api/admin/reset', {
        body: JSON.stringify(action.scope === 'chapter'
          ? { scope: action.scope, chapterId: action.chapterId }
          : { scope: action.scope }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      })
      if (!response.ok) {
        const body = await response.json().catch(() => null)
        setErrorMessage(typeof body?.error === 'string'
          ? body.error
          : `Could not complete the reset (HTTP ${response.status}). Please try again.`)
        setStatus('failed')
        return
      }
      setSuccessMessage(action.successMessage)
      setStatus('cleared')
      setActiveAction(null)
      router.refresh()
    } catch {
      setErrorMessage('Could not reach the server. Please try again.')
      setStatus('failed')
    }
  }

  return (
    <section className="adminPanel" aria-labelledby="admin-title">
      <div>
        <p className="eyebrow">Admin workspace</p>
        <h2 id="admin-title">Local Database Controls</h2>
        <p>
          Reset only the layer you need. Each destructive action requires confirmation
          before touching the database.
        </p>
      </div>

      <div className="adminSummary adminSummaryGrid" aria-label="Local database summary">
        <div>
          <span>Imported chapters</span>
          <strong>{chapterCount}</strong>
        </div>
        <div>
          <span>Imported questions</span>
          <strong>{questionCount}</strong>
        </div>
        <div>
          <span>Submitted questions</span>
          <strong>{submittedQuestionCount}</strong>
        </div>
      </div>

      {bulkResetEnabled ? <div className="adminActionGrid">
        {deleteActions.map((action) => {
          const Icon = action.icon

          return (
            <article className="adminActionCard" key={action.scope}>
              <Icon aria-hidden="true" size={18} />
              <div>
                <h3>{action.title}</h3>
                <p>{action.description}</p>
              </div>
              <button
                className="dangerAction"
                disabled={status === 'clearing'}
                onClick={() => {
                  setStatus('idle')
                  setActiveAction(action)
                }}
                type="button"
              >
                <Trash2 aria-hidden="true" size={16} />
                {action.title}
              </button>
            </article>
          )
        })}
      </div> : null}

      <article className="adminActionCard">
        <h3>Clear chapter answers</h3>
        <p>Remove all submitted answers and retry history for one chapter. Other chapters and imported content stay available.</p>
        <label className="controlGroup">
          <span>Chapter to clear</span>
          <select
            disabled={status === 'clearing'}
            onChange={(event) => setSelectedChapterId(event.target.value)}
            value={selectedChapter?.id ?? ''}
          >
            <option value="">Select a chapter</option>
            {chapters.map((chapter) => (
              <option key={chapter.id} value={chapter.id}>
                Chapter {chapter.number}: {chapter.title}
              </option>
            ))}
          </select>
        </label>
        <button
          className="dangerAction"
          disabled={!selectedChapter || status === 'clearing'}
          onClick={() => {
            if (!selectedChapter) return
            const chapterLabel = `Chapter ${selectedChapter.number}: ${selectedChapter.title}`
            setStatus('idle')
            setActiveAction({
              chapterId: selectedChapter.id,
              scope: 'chapter',
              successMessage: `Answers cleared for ${chapterLabel}.`,
              title: 'Clear chapter answers',
              warning: `This permanently removes all students' submitted answers and retry history for ${chapterLabel}. Other chapters and imported content are kept.`,
            })
          }}
          type="button"
        >
          <Trash2 aria-hidden="true" size={16} />
          Clear chapter answers
        </button>
      </article>

      {activeAction ? (
        <section
          aria-label={`Confirm ${activeAction.title.toLowerCase()}`}
          aria-modal="true"
          className="deleteConfirmation"
          role="dialog"
        >
          <div>
            <h3>Confirm {activeAction.title.toLowerCase()}</h3>
            <p>{activeAction.warning}</p>
          </div>
          <div className="confirmationActions">
            <button
              className="secondaryAction"
              disabled={status === 'clearing'}
              onClick={() => setActiveAction(null)}
              type="button"
            >
              Cancel
            </button>
            <button
              className="dangerAction"
              disabled={status === 'clearing'}
              onClick={() => clearDatabase(activeAction)}
              type="button"
            >
              {status === 'clearing'
                ? 'Deleting...'
                : `Confirm ${activeAction.title.toLowerCase()}`}
            </button>
          </div>
        </section>
      ) : null}

      {status === 'cleared' ? (
        <p className="successText">{successMessage}</p>
      ) : null}
      {status === 'failed' ? (
        <p className="errorText" role="alert">{errorMessage}</p>
      ) : null}
    </section>
  )
}
