import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  clearLocalSessionId,
  getLocalSessionServerSnapshot,
  getLocalSessionSnapshot,
  subscribeToLocalSession,
  writeLocalSessionId,
} from '@/lib/auth/local-session-store'
import { localSessionStorageKey } from '@/lib/auth/mock-session'

const originalLocalStorage = Object.getOwnPropertyDescriptor(window, 'localStorage')

afterEach(() => {
  clearLocalSessionId()
  if (originalLocalStorage) {
    Object.defineProperty(window, 'localStorage', originalLocalStorage)
  }
  vi.restoreAllMocks()
})

describe('local session store', () => {
  it('persists the local session and notifies same-tab subscribers', () => {
    const storage = installStorage()
    const listener = vi.fn()
    const unsubscribe = subscribeToLocalSession(listener)

    writeLocalSessionId('student-demo')

    expect(storage.getItem(localSessionStorageKey)).toBe('student-demo')
    expect(getLocalSessionSnapshot()).toBe('student-demo')
    expect(listener).toHaveBeenCalledTimes(1)

    clearLocalSessionId()

    expect(storage.getItem(localSessionStorageKey)).toBeNull()
    expect(getLocalSessionSnapshot()).toBe('')
    expect(listener).toHaveBeenCalledTimes(2)

    unsubscribe()
    writeLocalSessionId('parent-demo')
    expect(listener).toHaveBeenCalledTimes(2)
  })

  it('uses the in-memory session when browser storage has no matching value', () => {
    installStorage()

    expect(getLocalSessionSnapshot()).toBe('')
  })

  it('keeps an in-memory session when browser storage is unavailable', () => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: () => {
          throw new Error('storage blocked')
        },
        removeItem: () => {
          throw new Error('storage blocked')
        },
        setItem: () => {
          throw new Error('storage blocked')
        },
      },
    })

    writeLocalSessionId('student-demo')
    expect(getLocalSessionSnapshot()).toBe('student-demo')

    clearLocalSessionId()
    expect(getLocalSessionSnapshot()).toBe('')
  })

  it('has a stable empty server snapshot for hydration', () => {
    expect(getLocalSessionServerSnapshot()).toBe('')
  })

  it('survives a storage object whose removeItem is missing without throwing', () => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {},
    })

    writeLocalSessionId('student-demo')
    expect(getLocalSessionSnapshot()).toBe('student-demo')

    clearLocalSessionId()
    expect(getLocalSessionSnapshot()).toBe('')
  })

  it('does not subscribe or dispatch browser events when rendered without a window', () => {
    vi.stubGlobal('window', undefined)

    try {
      const onStoreChange = vi.fn()
      const unsubscribe = subscribeToLocalSession(onStoreChange)

      writeLocalSessionId('student-demo')
      expect(getLocalSessionSnapshot()).toBe('student-demo')
      expect(unsubscribe()).toBeUndefined()
      expect(onStoreChange).not.toHaveBeenCalled()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

function installStorage() {
  const values = new Map<string, string>()
  const storage = {
    getItem: vi.fn((key: string) => values.get(key) ?? null),
    removeItem: vi.fn((key: string) => {
      values.delete(key)
    }),
    setItem: vi.fn((key: string, value: string) => {
      values.set(key, value)
    }),
  }
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: storage,
  })

  return storage
}
