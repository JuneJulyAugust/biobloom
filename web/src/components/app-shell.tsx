'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useSyncExternalStore } from 'react'

import { AdminPanel } from '@/components/admin-panel'
import { LocalLogin } from '@/components/local-login'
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

type AppShellProps = {
  chapters: ChapterDetail[]
  initialChapterId?: string
  initialQuestionId?: string
  parentProgress: ParentProgress
}

export function AppShell({
  chapters,
  initialChapterId,
  initialQuestionId,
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
  const activeParentProgress = useMemo(
    () => ({
      ...parentProgress,
      parentId: activeSession?.id ?? parentProgress.parentId,
    }),
    [activeSession?.id, parentProgress],
  )

  function handleLogin(session: MockSession) {
    writeLocalSessionId(session.id)
    router.replace('/', { scroll: false })
  }

  function handleSignOut() {
    clearLocalSessionId()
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
    <main className="appShell">
      <header className="topBar">
        <div>
          <h1>BioBloom</h1>
        </div>
        <div className="sessionPanel" aria-label="Signed-in user">
          <span>Signed in as {activeSession.displayName}</span>
          <button className="secondaryAction compact" onClick={handleSignOut} type="button">
            Sign out
          </button>
        </div>
      </header>

      {activeSession.role === 'admin' ? (
        <AdminPanel chapterCount={chapters.length} />
      ) : activeSession.role === 'parent' ? (
        <ParentProgressPanel progress={activeParentProgress} />
      ) : (
        <StudentStudyWorkspace
          chapters={chapters}
          initialChapterId={initialChapterId}
          initialQuestionId={initialQuestionId}
          studentId={activeSession.id}
        />
      )}
    </main>
  )
}
