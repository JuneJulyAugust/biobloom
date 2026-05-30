import { describe, expect, it } from 'vitest'

import { findMockSessionByLogin } from '@/lib/auth/mock-session'

describe('mock local sessions', () => {
  it('finds family users with case-insensitive aliases and emails', () => {
    expect(findMockSessionByLogin('Fang')?.id).toBe('parent-demo')
    expect(findMockSessionByLogin('fang')?.id).toBe('parent-demo')
    expect(findMockSessionByLogin('fAng')?.id).toBe('parent-demo')
    expect(findMockSessionByLogin('cindy')?.id).toBe('student-demo')
    expect(findMockSessionByLogin('cindy.cute.xu@gmail.com')?.id).toBe('student-demo')
    expect(findMockSessionByLogin('admin')?.id).toBe('admin-demo')
  })
})
