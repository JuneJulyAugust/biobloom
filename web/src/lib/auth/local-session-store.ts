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
    const storage = browserLocalStorage()
    if (typeof storage?.setItem === 'function') {
      storage.setItem(localSessionStorageKey, sessionId)
    }
  } catch {
    // Browser storage is optional for the local prototype; in-memory session still works.
  }

  notifyLocalSessionChange()
}

export function clearLocalSessionId() {
  memorySessionId = ''

  try {
    const storage = browserLocalStorage()
    if (typeof storage?.removeItem === 'function') {
      storage.removeItem(localSessionStorageKey)
    }
  } catch {
    // Browser storage is optional for the local prototype; in-memory session still works.
  }

  notifyLocalSessionChange()
}

function readLocalSessionId() {
  try {
    const storage = browserLocalStorage()
    if (typeof storage?.getItem === 'function') {
      return storage.getItem(localSessionStorageKey) ?? memorySessionId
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

function browserLocalStorage() {
  return typeof window === 'undefined' ? null : window.localStorage
}
