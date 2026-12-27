import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'

import { emptyMockAttemptsSnapshot, mockAttemptsSnapshot, parseMockAttempts, subscribeToMockAttempts } from '@/lib/study/mock-attempt-storage'
import { hasPendingMocks, syncMockAttempts } from '@/lib/study/mock-attempt-sync'

export const MockSyncEnabled = createContext(false)

// A returning student might go straight to Chapters. Import older work on that visit too.
export function useImportSavedMocks(studentId: string | null) {
  useEffect(() => {
    if (!studentId) return
    async function importSaved(id: string) {
      if (hasPendingMocks(id)) await syncMockAttempts(id, true)
    }
    importSaved(studentId).catch(() => console.warn('Saved exams will retry when Mock exams opens.'))
  }, [studentId])
}

type SyncStatus = 'loading' | 'saving' | 'saved' | 'offline' | 'conflict'

export function useMockAttempts(studentId: string) {
  const enabled = useContext(MockSyncEnabled)
  const snapshot = useSyncExternalStore(
    subscribeToMockAttempts,
    () => mockAttemptsSnapshot(studentId),
    emptyMockAttemptsSnapshot,
  )
  const attempts = useMemo(() => parseMockAttempts(snapshot), [snapshot])
  const [status, setStatus] = useState<SyncStatus>('loading')
  const sequence = useRef(0)
  const run = useCallback((refresh: boolean) => {
    const request = ++sequence.current
    syncMockAttempts(studentId, refresh).then(conflict => {
      if (request === sequence.current) setStatus(conflict ? 'conflict' : 'saved')
    }, () => {
      if (request === sequence.current) setStatus('offline')
    })
  }, [studentId])

  useEffect(() => {
    if (!enabled) return
    const refresh = () => run(true)
    refresh()
    window.addEventListener('online', refresh)
    window.addEventListener('focus', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.removeEventListener('online', refresh)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [enabled, run])

  function save() {
    if (!enabled) return
    setStatus('saving')
    run(false)
  }

  const notice = !enabled ? null : status === 'offline' ? (
    <p role="alert" className="prepNotice">Couldn’t check your account. Local work stays in this browser. <button type="button" className="prepTextButton" onClick={() => run(true)}>Retry sync</button></p>
  ) : status === 'conflict' ? (
    <p role="alert" className="prepNotice">Another browser saved different work. Showing the account version. A backup remains in this browser.</p>
  ) : (
    <span className="prepMuted" role="status">{status === 'loading' ? 'Checking saved exams…' : status === 'saving' ? 'Saving to account…' : 'Synced to account'}</span>
  )

  return { attempts, enabled, save, notice, loading: enabled && status === 'loading', offline: enabled && status === 'offline' }
}
