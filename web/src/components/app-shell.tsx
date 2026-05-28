'use client'

import { useMemo, useState } from 'react'

import { AdminPanel } from '@/components/admin-panel'
import { ParentProgressPanel } from '@/components/parent-progress'
import { RoleSwitcher } from '@/components/role-switcher'
import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import { mockSessions } from '@/lib/auth/mock-session'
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
  const [activeSession, setActiveSession] = useState(mockSessions[0])
  const activeParentProgress = useMemo(
    () => ({
      ...parentProgress,
      parentId: activeSession.id,
    }),
    [activeSession.id, parentProgress],
  )

  return (
    <main className="appShell">
      <header className="topBar">
        <div>
          <h1>BioBloom</h1>
          <p>Local frontend prototype for chapter-first USABO preparation.</p>
        </div>
        <RoleSwitcher
          activeSession={activeSession}
          onSelectSession={setActiveSession}
          sessions={mockSessions}
        />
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
