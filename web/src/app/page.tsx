'use client'

import { useMemo, useState } from 'react'

import { ParentProgressPanel } from '@/components/parent-progress'
import { RoleSwitcher } from '@/components/role-switcher'
import { StudentStudyWorkspace } from '@/components/student-study-workspace'
import { mockSessions } from '@/lib/auth/mock-session'
import { mockChapters, mockParentProgress } from '@/lib/study/mock-data'

export default function Page() {
  const [activeSession, setActiveSession] = useState(mockSessions[0])
  const activeParentProgress = useMemo(
    () => ({
      ...mockParentProgress,
      parentId: activeSession.id,
    }),
    [activeSession.id],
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

      {activeSession.role === 'parent' ? (
        <ParentProgressPanel progress={activeParentProgress} />
      ) : (
        <StudentStudyWorkspace chapters={mockChapters} />
      )}
    </main>
  )
}
