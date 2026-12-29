import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { MockSyncEnabled, useImportSavedMocks } from '@/components/use-mock-attempts'
import { OpenMockWorkspace } from '@/components/open-mock-workspace'
import { MockReviewShelf } from '@/components/original-mock-review'
import { parseMockAttempts, storageKey, updateMockAttempt } from '@/lib/study/mock-attempt-storage'
import { hasPendingMocks, syncMockAttempts } from '@/lib/study/mock-attempt-sync'
import type { MockWrite } from '@/lib/study/postgres-mock-attempts'

const student = 'student-demo'
const key = storageKey(student)
const blank = { startedAt: Date.now(), answers: {}, flagged: [], currentQuestionId: '2025-Q01' }
const done = { ...blank, submittedAt: blank.startedAt + 1, answers: { '2025-Q01': ['c'] } }
const row = { paperKey: '2025', attempt: done, saveId: crypto.randomUUID(), revision: 1 }
const read = () => parseMockAttempts(localStorage.getItem(key)!)
const fetchMock = vi.fn<typeof fetch>()
const sync = (refresh = true) => syncMockAttempts(student, refresh)

beforeEach(() => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (id: string) => data.get(id) ?? null,
    setItem: vi.fn((id: string, raw: string) => data.set(id, raw)),
    removeItem: (id: string) => data.delete(id),
  })
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  fetchMock.mockReset()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('imports a paused retest with its last pause time and waits for active time to run out', async () => {
  const paused = { ...blank, currentQuestionId: 'dec-retest-Q2018r1', pauseEvents: [blank.startedAt + 500] }
  localStorage.setItem(key, JSON.stringify({ 'dec-retest': paused }))
  fetchMock.mockResolvedValueOnce(Response.json([])).mockResolvedValueOnce(Response.json({ revision: 1 }))
  await sync()
  expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toMatchObject({
    paperKey: 'dec-retest', editedAt: paused.pauseEvents[0], attempt: paused,
  })
  vi.useFakeTimers()
  try {
    vi.setSystemTime(blank.startedAt + 500)
    render(<MockReviewShelf studentId={student} />)
    act(() => vi.advanceTimersByTime(120 * 60_000))
    const link = () => screen.queryByRole('link', { name: /Review Open retest/ })
    expect(link()).toBeNull()
    act(() => {
      updateMockAttempt(student, 'dec-retest', () => ({ ...paused, pauseEvents: [...paused.pauseEvents, Date.now()] }))
    })
    act(() => vi.advanceTimersByTime(110 * 60_000 - 501))
    expect(link()).toBeNull()
    act(() => vi.advanceTimersByTime(1))
    expect(link()).toBeVisible()
  } finally {
    vi.useRealTimers()
  }
})

it('uploads an old submitted attempt once on student login, preserving incompatible editions and other records', async () => {
  localStorage.setItem(key, JSON.stringify({ 2025: done, 'original-a': blank, 2019: blank, 2024: 'bad' }))
  expect(hasPendingMocks(student)).toBe(true)
  fetchMock.mockResolvedValueOnce(Response.json([])).mockResolvedValueOnce(Response.json({ revision: 1 }))
  function Login() {
    useImportSavedMocks(student)
    return null
  }
  render(<Login />)
  await waitFor(() => expect(hasPendingMocks(student)).toBe(false))
  expect(fetchMock).toHaveBeenCalledTimes(2)
  const write = JSON.parse(String(fetchMock.mock.calls[1][1]?.body))
  expect(write).toMatchObject({ revision: 0, paperKey: '2025', attempt: done })
  expect(JSON.parse(localStorage.getItem(key)!)).toMatchObject({ 'original-a': blank, 2019: blank, 2024: 'bad' })
  fetchMock.mockResolvedValueOnce(Response.json([row, { ...row, paperKey: '2019' }]))
  await sync()
  expect(read()).toEqual({ 2025: done })
  expect(fetchMock).toHaveBeenCalledTimes(3)
})

it('restores a lost response without dropping newer local edits or resubmitting the older snapshot', async () => {
  let sent: MockWrite
  updateMockAttempt(student, 2025, () => blank, true)
  fetchMock.mockImplementationOnce(async (_, init) => {
    sent = JSON.parse(String(init?.body))
    updateMockAttempt(student, 2025, () => done, true)
    throw new Error('lost reply')
  })
  await expect(sync(false)).rejects.toThrow('lost reply')
  expect(hasPendingMocks(student)).toBe(true)
  fetchMock.mockResolvedValueOnce(Response.json([{ ...sent!, revision: 1 }]))
    .mockResolvedValueOnce(Response.json({ revision: 2 }))
  await sync(false)
  expect(JSON.parse(String(fetchMock.mock.calls[2][1]?.body))).toMatchObject({ revision: 1, attempt: done })
  expect(read()['2025']).toEqual(done)
  expect(hasPendingMocks(student)).toBe(false)
})

it('gives an answered legacy attempt priority over empty starts, even on a different device', async () => {
  localStorage.setItem(key, JSON.stringify({ 2025: done }))
  fetchMock.mockResolvedValueOnce(Response.json([{ ...row, attempt: blank }]))
    .mockResolvedValueOnce(Response.json({ revision: 2 }))
  await sync()
  expect(read()['2025']).toEqual(done)
  expect(hasPendingMocks(student)).toBe(false)
  expect(fetchMock).toHaveBeenCalledTimes(2)
})

it('keeps a recovery copy for a conflict and never overwrites a finished account result', async () => {
  const pending = { ...blank, answers: { '2025-Q01': ['e'] } }
  updateMockAttempt(student, 2025, () => pending, true)
  fetchMock.mockResolvedValueOnce(Response.json({ conflict: row }, { status: 409 }))
  expect(await sync(false)).toBe(true)
  expect(localStorage.setItem).toHaveBeenCalledWith(expect.stringContaining('.backup.2025.'), JSON.stringify(pending))
  expect(read()['2025']).toEqual(done)
  expect(hasPendingMocks(student)).toBe(false)
})

it('preserves an empty undo across reloads and rejects stale copies from a second browser', async () => {
  localStorage.setItem(key, JSON.stringify({ 2025: blank }))
  updateMockAttempt(student, 2025, () => null, true)
  fetchMock.mockResolvedValueOnce(Response.json({ revision: 1 }))
  await sync(false)
  expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toMatchObject({ attempt: null })
  localStorage.setItem(key, JSON.stringify({ 2025: blank }))
  fetchMock.mockResolvedValueOnce(Response.json([{ ...row, attempt: null }]))
  await sync()
  expect(read()).toEqual({})
  expect(fetchMock).toHaveBeenCalledTimes(2)
})

it('keeps review changes separate from the pending timed answer even if the timer expires offline', async () => {
  const id = 'original-a-Q01'
  const attempt = { ...blank, currentQuestionId: id, answers: { [id]: ['a'] } }
  const before = updateMockAttempt(student, 'original-a', () => attempt, true)
  const review = { [id]: { transfer: [0], retries: [] } }
  vi.spyOn(Date, 'now').mockReturnValue(before + 3_600_000)
  updateMockAttempt(student, 'original-a', () => ({ ...attempt, review }), true)
  fetchMock.mockResolvedValueOnce(Response.json({ revision: 1 }))
  await sync(false)
  expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toMatchObject({
    paperKey: 'original-a.v2', editedAt: before, attempt: { ...attempt, review },
  })
})

it('blocks a fresh start until loading succeeds and retries failed writes on reconnect', async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 503 }))
  render(<MockSyncEnabled value>
    <OpenMockWorkspace chapters={[]} studentId={student} paperId="original-b" onSelectPaper={vi.fn()} guideHref={() => '/'} />
  </MockSyncEnabled>)
  expect(screen.getByText(/Checking saved exams/)).toBeVisible()
  expect(await screen.findByRole('alert')).toHaveTextContent(/Couldn’t check/)
  expect(screen.queryByText(/Start 50-minute/)).toBeNull()
  fetchMock.mockResolvedValueOnce(Response.json([]))
  fireEvent.click(screen.getByText('Retry sync'))
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }))
  fireEvent.click(await screen.findByText('Start 50-minute mock'))
  expect(await screen.findByRole('alert')).toBeVisible()
  expect(hasPendingMocks(student)).toBe(true)
  fetchMock.mockResolvedValueOnce(Response.json([])).mockResolvedValueOnce(Response.json({ revision: 1 }))
  fireEvent(window, new Event('online'))
  expect(await screen.findByText('Synced to account')).toBeVisible()
  expect(hasPendingMocks(student)).toBe(false)
  expect(screen.getByRole('timer')).toBeVisible()
})

it('refreshes the review shelf on focus and displays an actual conflict', async () => {
  const id = 'original-c-Q01'
  const active = { ...blank, currentQuestionId: id, flagged: [id] }
  localStorage.setItem(key, JSON.stringify({ 'original-c.v2': active }))
  const remote = { ...row, paperKey: 'original-c.v2', attempt: { ...active, submittedAt: blank.startedAt + 1 } }
  fetchMock.mockResolvedValueOnce(Response.json([remote, row]))
  render(<MockSyncEnabled value><MockReviewShelf studentId={student} /></MockSyncEnabled>)
  expect(await screen.findByRole('alert')).toHaveTextContent(/backup/)
  expect(screen.getByRole('link', { name: 'Review 2025 USABO Open' })).toHaveAttribute('href', '/?study=mock&year=2025')
  expect(screen.getByRole('link', { name: /Resume review for BioBloom original C/ })).toBeVisible()
  fetchMock.mockResolvedValueOnce(Response.json([remote]))
  await act(async () => window.dispatchEvent(new Event('focus')))
  expect(await screen.findByText('Synced to account')).toBeVisible()
})
