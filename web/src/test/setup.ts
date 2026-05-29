import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

import { clearLocalSessionId } from '@/lib/auth/local-session-store'

export const mockRouter = {
  refresh: vi.fn(),
  replace: vi.fn(),
}

vi.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
}))

afterEach(() => {
  mockRouter.refresh.mockReset()
  mockRouter.replace.mockReset()
  clearLocalSessionId()
  cleanup()
})
