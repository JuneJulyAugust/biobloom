import { localSessionStorageKey } from '@/lib/auth/mock-session'

const localSessionChangeEvent = 'biobloom-local-session-change'
let memorySessionId = ''

export function subscribeToLocalSession(onStoreChange: () => void) {
  if (typeof window === 'undefined') {
    return () => {}
  }

  window.addEventListener('storage', onStoreChange)
  window.addEventListener(localSessionChangeEvent, onStoreChange)

  return () => {
    window.removeEventListener('storage', onStoreChange)
    window.removeEventListener(localSessionChangeEvent, onStoreChange)
  }
}

export function getLocalSessionSnapshot() {
  return readLocalSessionId() ?? ''
}

export function getLocalSessionServerSnapshot() {
  return ''
}

export function writeLocalSessionId(sessionId: string) {
  memorySessionId = sessionId

  try {
    if (typeof window.localStorage?.setItem === 'function') {
      window.localStorage.setItem(localSessionStorageKey, sessionId)
    }
  } catch {
    // Browser storage is optional for the local prototype; in-memory session still works.
  }

  notifyLocalSessionChange()
}

export function clearLocalSessionId() {
  memorySessionId = ''

  try {
    if (typeof window.localStorage?.removeItem === 'function') {
      window.localStorage.removeItem(localSessionStorageKey)
    }
  } catch {
    // Browser storage is optional for the local prototype; in-memory session still works.
  }

  notifyLocalSessionChange()
}

function readLocalSessionId() {
  try {
    if (typeof window.localStorage?.getItem === 'function') {
      return window.localStorage.getItem(localSessionStorageKey) ?? memorySessionId
    }
  } catch {
    return memorySessionId
  }

  return memorySessionId
}

function notifyLocalSessionChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(localSessionChangeEvent))
  }
}
