import type { MockSession } from '@/lib/auth/mock-session'

type RoleSwitcherProps = {
  activeSession: MockSession
  sessions: MockSession[]
  onSelectSession: (session: MockSession) => void
}

export function RoleSwitcher({ activeSession, sessions, onSelectSession }: RoleSwitcherProps) {
  return (
    <div className="roleSwitcher" aria-label="Local role switcher">
      {sessions.map((session) => (
        <button
          className={session.id === activeSession.id ? 'roleButton active' : 'roleButton'}
          key={session.id}
          onClick={() => onSelectSession(session)}
          type="button"
        >
          {session.displayName}
        </button>
      ))}
    </div>
  )
}
