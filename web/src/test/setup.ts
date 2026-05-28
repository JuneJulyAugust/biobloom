import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

import { clearLocalSessionId } from '@/lib/auth/local-session-store'

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    refresh: vi.fn(),
    replace: vi.fn(),
  }),
}))

afterEach(() => {
  clearLocalSessionId()
  cleanup()
})
