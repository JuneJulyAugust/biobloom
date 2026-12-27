'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useSyncExternalStore } from 'react'

import { AdminPanel } from '@/components/admin-panel'
import { BioBloomLogo, UserAvatar } from '@/components/brand'
import { LocalLogin } from '@/components/local-login'
import { MockSyncEnabled, useImportSavedMocks } from '@/components/use-mock-attempts'
import { ParentProgressPanel } from '@/components/parent-progress'
import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import {
  clearLocalSessionId,
  getLocalSessionServerSnapshot,
  getLocalSessionSnapshot,
  subscribeToLocalSession,
  writeLocalSessionId,
} from '@/lib/auth/local-session-store'
import {
  findMockSessionById,
  type MockSession,
} from '@/lib/auth/mock-session'
import type { ParentProgress, ChapterDetail } from '@/lib/study/types'
import type { MockOnlyPaper } from '@/lib/study/open-mock'

type AppShellProps = {
  bulkResetEnabled?: boolean
  chapters: ChapterDetail[]
  initialChapterId?: string
  initialGuideId?: string
  initialQuestionId?: string
  initialStudyArea?: string
  initialMockId?: string
  syncMocks?: boolean
  mockOnlyPapers?: MockOnlyPaper[]
  parentProgress: ParentProgress
}

export function AppShell({
  bulkResetEnabled = false,
  chapters,
  initialChapterId,
  initialGuideId,
  initialQuestionId,
  initialStudyArea,
  initialMockId,
  syncMocks = false,
  mockOnlyPapers,
  parentProgress,
}: AppShellProps) {
  const router = useRouter()
  const localSessionId = useSyncExternalStore(
    subscribeToLocalSession,
    getLocalSessionSnapshot,
    getLocalSessionServerSnapshot,
  )
  const activeSession = useMemo(
    () => (localSessionId ? findMockSessionById(localSessionId) ?? null : null),
    [localSessionId],
  )
  useImportSavedMocks(syncMocks && initialStudyArea !== 'mock' && activeSession?.role === 'student' ? activeSession.id : null)
  const activeParentProgress = useMemo(
    () => ({
      ...parentProgress,
      parentId: activeSession?.id ?? parentProgress.parentId,
    }),
    [activeSession?.id, parentProgress],
  )
  const adminStats = useMemo(() => {
    const questions = chapters.flatMap((chapter) => [
      ...chapter.authoredQuestions,
      ...chapter.officialQuestions,
    ])

    return {
      chapterCount: chapters.length,
      questionCount: questions.length,
      submittedQuestionCount: questions.filter((question) => question.latestAttempt).length,
    }
  }, [chapters])

  function handleLogin(session: MockSession) {
    writeLocalSessionId(session.id)
  }

  function handleSignOut() {
    clearLocalSessionId()
    window.history.replaceState(null, '', '/')
    router.replace('/', { scroll: false })
  }

  if (!activeSession) {
    return (
      <main className="appShell authShell">
        <LocalLogin onLogin={handleLogin} />
      </main>
    )
  }

  return (
    <main className={activeSession.role === 'student' ? 'appShell studentAppShell' : 'appShell'}>
      <header className="topBar">
        <BioBloomLogo />
        <div className="sessionPanel" aria-label="Signed-in user">
          <UserAvatar displayName={activeSession.displayName} role={activeSession.role} />
          <span className="sessionName">
            <span className="sessionPrefix">Signed in as </span>
            {activeSession.displayName}
          </span>
          <button className="secondaryAction compact" onClick={handleSignOut} type="button">
            Sign out
          </button>
        </div>
      </header>

      {activeSession.role === 'admin' ? (
        <AdminPanel {...adminStats} bulkResetEnabled={bulkResetEnabled} chapters={chapters} />
      ) : activeSession.role === 'parent' ? (
        <ParentProgressPanel progress={activeParentProgress} />
      ) : (
        <MockSyncEnabled value={syncMocks}>
          <StudentStudyWorkspace
            chapters={chapters}
            initialChapterId={initialChapterId}
            initialGuideId={initialGuideId}
            initialQuestionId={initialQuestionId}
            initialStudyArea={initialStudyArea}
            initialMockId={initialMockId}
            mockOnlyPapers={mockOnlyPapers}
            key={initialGuideId ? `guide:${initialChapterId ?? ''}:${initialGuideId}` : 'workspace'}
            studentId={activeSession.id}
          />
        </MockSyncEnabled>
      )}
    </main>
  )
}
