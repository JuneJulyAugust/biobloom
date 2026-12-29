import type { semifinals } from '@/content/mocks/semifinals'

export const springLightScheduleUrl = 'https://docs.google.com/document/d/18_5zJEWLf2NPDZbNBxXZY0UDKekpB_oMMRT5OS4Iplc'

// Numeric IDs preserve previously saved Open attempts and bookmarks.
export type OriginalId = `original-${'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j' | 'k' | 'l' | 'm' | 'n' | 'o'}`
export type MockId = `${number}` | keyof typeof semifinals | OriginalId | 'dec-retest'

export function isOriginal(id: MockId): id is OriginalId {
  return id.startsWith('original-')
}

export type MockAssignment = {
  id: MockId
  date: string
  classDate?: string
}

// The detailed class table (with paper links) gives December dates. The
// overview mistakenly says November, including a nonexistent November 31.
export const mockSchedule: MockAssignment[] = [
  { date: '2026-12-26', id: '2025', classDate: '2026-12-27' },
  { date: '2026-12-26', id: '2019', classDate: '2026-12-27' },
  { date: '2026-12-27', id: '2024', classDate: '2026-12-28' },
  { date: '2026-12-27', id: '2018', classDate: '2026-12-28' },
  { date: '2026-12-28', id: 'semi-2023', classDate: '2026-12-29' },
  { date: '2026-12-29', id: 'dec-retest' },
  { date: '2026-12-30', id: 'original-d' },
  { date: '2026-12-31', id: 'original-e' },
  { date: '2027-01-01', id: 'original-f' },
  { date: '2027-01-02', id: 'original-g' },
  { date: '2027-01-03', id: '2026' },
  { date: '2027-01-06', id: '2023', classDate: '2027-01-09' },
  { date: '2027-01-08', id: '2021', classDate: '2027-01-09' },
  { date: '2027-01-10', id: 'original-b' },
  { date: '2027-01-11', id: 'original-h' },
  { date: '2027-01-13', id: '2022', classDate: '2027-01-16' },
  { date: '2027-01-15', id: '2020', classDate: '2027-01-16' },
  { date: '2027-01-17', id: 'original-a' },
  { date: '2027-01-19', id: 'original-i' },
  { date: '2027-01-21', id: 'original-j' },
  { date: '2027-01-23', id: 'original-k' },
  { date: '2027-01-24', id: 'original-c' },
  { date: '2027-01-26', id: 'original-l' },
  { date: '2027-01-28', id: 'original-m' },
  { date: '2027-01-30', id: 'original-n' },
  { date: '2027-01-31', id: 'original-o' },
]

// Keep saved records and old direct links usable without scheduling these exams.
export const archivedSemifinals = ['semi-2020', 'semi-2021', 'semi-2022', 'semi-2024', 'semi-2025'] as const
export const mockCatalog: MockAssignment[] = [
  ...mockSchedule,
  ...archivedSemifinals.map(id => ({ id, date: '' })),
]

export function practiceLabel(id: MockId) {
  return id === 'dec-retest' ? 'Timed retest' : 'Independent mock'
}

export function springLightClassTime(classDate: string) {
  return classDate.startsWith('2026-12') ? '10 AM–12:30 PM Pacific' : '12:30–3 PM Pacific'
}

export function mockTitle(id: MockId) {
  if (id === 'dec-retest') return 'Open retest · December papers'
  if (id.startsWith('semi-')) return `${id.slice(5)} Semifinal`
  if (isOriginal(id)) return `BioBloom original ${id.slice(-1).toUpperCase()}`
  return `${id} USABO Open`
}

export function mockHref(id: string | null) {
  if (!id) return '/?study=mock'
  const field = /^\d{4}$/.test(id) ? 'year' : 'paper'
  return `/?study=mock&${field}=${encodeURIComponent(id)}`
}
