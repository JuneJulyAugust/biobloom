import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

import { clearLocalSessionId } from '@/lib/auth/local-session-store'

export const mockRouter = {
  refresh: vi.fn(),
  replace: vi.fn(),
}

export const mockRedirect = vi.fn((path: string) => {
  throw new Error(`NEXT_REDIRECT:${path}`)
})

vi.mock('next/navigation', () => ({
  redirect: mockRedirect,
  useRouter: () => mockRouter,
}))

afterEach(() => {
  mockRedirect.mockReset()
  mockRouter.refresh.mockReset()
  mockRouter.replace.mockReset()
  clearLocalSessionId()
  cleanup()
})
