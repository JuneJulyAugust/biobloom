'use client'

import { useState, type FormEvent } from 'react'

import { BioBloomLogo, UserAvatar } from '@/components/brand'
import {
  findMockSessionsByLogin,
  type MockSession,
} from '@/lib/auth/mock-session'

type LocalLoginProps = {
  onLogin: (session: MockSession) => void
}

const roleLabels: Record<MockSession['role'], string> = {
  admin: 'Admin workspace',
  parent: 'Parent dashboard',
  student: 'Student practice',
}

export function LocalLogin({ onLogin }: LocalLoginProps) {
  const [login, setLogin] = useState('')
  const [matchingSessions, setMatchingSessions] = useState<MockSession[]>([])
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const sessions = findMockSessionsByLogin(login)
    if (sessions.length === 0) {
      setError('No local account matches that name or email.')
      setMatchingSessions([])
      return
    }

    if (sessions.length === 1) {
      onLogin(sessions[0])
      return
    }

    setError('')
    setMatchingSessions(sessions)
  }

  return (
    <section className="authPanel" aria-label="Local sign in">
      <p className="eyebrow">Private pilot</p>
      <BioBloomLogo />
      <p className="authTagline">Chapter practice, study guides, and timed USABO Open mocks in one place.</p>
      <p>Sign in with a local family account.</p>

      <form className="authForm" onSubmit={handleSubmit}>
        <label htmlFor="local-login">Email or name</label>
        <div className="authInputRow">
          <input
            autoComplete="email"
            id="local-login"
            onChange={(event) => setLogin(event.target.value)}
            placeholder="cindy, fang, or admin"
            type="text"
            value={login}
          />
          <button className="primaryAction" type="submit">
            Sign in
          </button>
        </div>
        {error ? (
          <p className="errorText" role="alert">
            {error}
          </p>
        ) : null}
      </form>

      {matchingSessions.length > 1 ? (
        <div className="workspaceChoices">
          <h2>Choose Workspace</h2>
          <div className="workspaceChoiceList">
            {matchingSessions.map((session) => (
              <button
                className="secondaryAction workspaceChoice"
                key={session.id}
                onClick={() => onLogin(session)}
                type="button"
              >
                <UserAvatar displayName={session.displayName} role={session.role} />
                <span>
                  <strong>{session.displayName}</strong>
                  <small>{roleLabels[session.role]}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}
