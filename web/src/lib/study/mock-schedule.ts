import type { semifinals } from '@/content/mocks/semifinals'

export const springLightScheduleUrl = 'https://docs.google.com/document/d/18_5zJEWLf2NPDZbNBxXZY0UDKekpB_oMMRT5OS4Iplc'

// Numeric IDs preserve previously saved Open attempts and bookmarks.
export type OriginalId = `original-${'a' | 'b' | 'c' | 'd'}`
export type MockId = `${number}` | keyof typeof semifinals | OriginalId

export function isOriginal(id: MockId): id is OriginalId {
  return id.startsWith('original-')
}

export type MockAssignment = {
  id: MockId
  date: string
  classDate?: string
  practiceNote?: string
}

// The detailed class table (with paper links) gives December dates. The
// overview mistakenly says November, including a nonexistent November 31.
export const mockSchedule: MockAssignment[] = [
  { date: '2026-12-26', id: '2025', classDate: '2026-12-27' },
  { date: '2026-12-26', id: '2019', classDate: '2026-12-27' },
  { date: '2026-12-27', id: '2024', classDate: '2026-12-28' },
  { date: '2026-12-27', id: '2018', classDate: '2026-12-28' },
  { date: '2026-12-28', id: 'semi-2023', classDate: '2026-12-29' },
  { date: '2026-12-29', id: 'semi-2022', classDate: '2026-12-30' },
  { date: '2026-12-30', id: 'semi-2020', classDate: '2026-12-31' },
  { date: '2027-01-03', id: 'original-a' },
  { date: '2027-01-06', id: '2023', classDate: '2027-01-09' },
  { date: '2027-01-08', id: '2021', classDate: '2027-01-09' },
  { date: '2027-01-10', id: 'original-b' },
  { date: '2027-01-13', id: '2022', classDate: '2027-01-16' },
  { date: '2027-01-15', id: '2020', classDate: '2027-01-16' },
  { date: '2027-01-17', id: '2026', practiceNote: 'Independent weekend mock' },
  { date: '2027-01-18', id: 'original-c', practiceNote: 'Monday practice' },
  { date: '2027-01-21', id: 'semi-2025', classDate: '2027-01-23' },
  { date: '2027-01-24', id: 'original-d' },
  { date: '2027-01-27', id: 'semi-2024', classDate: '2027-01-30' },
  { date: '2027-01-29', id: 'semi-2021', classDate: '2027-01-31' },
]

export function springLightClassTime(classDate: string) {
  return classDate.startsWith('2026-12') ? '10 AM–12:30 PM Pacific' : '12:30–3 PM Pacific'
}

export function mockTitle(id: MockId) {
  if (id.startsWith('semi-')) return `${id.slice(5)} Semifinal`
  if (isOriginal(id)) return `BioBloom original ${id.slice(-1).toUpperCase()}`
  return `${id} USABO Open`
}

export function mockHref(id: string | null) {
  if (!id) return '/?study=mock'
  const field = /^\d{4}$/.test(id) ? 'year' : 'paper'
  return `/?study=mock&${field}=${encodeURIComponent(id)}`
}
