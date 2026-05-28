import type { UserRole } from '@/lib/study/types'

export type MockSession = {
  id: string
  displayName: string
  email: string
  role: UserRole
  aliases: string[]
}

export const localSessionStorageKey = 'biobloom.localSessionId'

export const mockSessions: MockSession[] = [
  {
    id: 'student-demo',
    displayName: 'Cindy',
    email: 'cindy.cute.xu@gmail.com',
    role: 'student',
    aliases: ['Cindy', 'cindy', 'cindy.cute.xu@gmail.com'],
  },
  {
    id: 'parent-demo',
    displayName: 'Fang',
    email: 'xufango@gmail.com',
    role: 'parent',
    aliases: ['Fang', 'fang', 'fAng', 'xufango@gmail.com', 'xufango@gmai.com'],
  },
  {
    id: 'admin-demo',
    displayName: 'Admin',
    email: 'xufango@gmail.com',
    role: 'admin',
    aliases: ['Admin', 'admin', 'xufango@gmail.com'],
  },
]

export function findMockSessionById(sessionId: string) {
  return mockSessions.find((session) => session.id === sessionId)
}

export function findMockSessionByLogin(login: string) {
  return findMockSessionsByLogin(login)[0]
}

export function findMockSessionsByLogin(login: string) {
  const normalizedLogin = login.trim().toLowerCase()
  return mockSessions.filter((session) =>
    [session.displayName, session.email, ...session.aliases].some(
      (alias) => alias.toLowerCase() === normalizedLogin,
    ),
  )
}
