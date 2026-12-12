export const springLightScheduleUrl = 'http://springlighteducation.com/courses/biology/usabo-test-prep/'

// Numeric IDs preserve previously saved Open attempts and bookmarks.
export type OriginalId = `original-${'a' | 'b' | 'c' | 'd' | 'e'}`
export type MockId = `${number}` | `semi-${number}` | OriginalId

export function isOriginal(id: MockId): id is OriginalId {
  return id.startsWith('original-')
}

export type MockAssignment = {
  id: MockId
  date: string
  classDate?: string
  practiceNote?: string
}

// Dates are local calendar days. The January 16 class uses 2026 in place of
// the second 2020 Open printed on the SpringLight course page.
export const mockSchedule: MockAssignment[] = [
  { date: '2026-12-26', id: '2025', classDate: '2026-12-27' },
  { date: '2026-12-26', id: '2019', classDate: '2026-12-27' },
  { date: '2026-12-27', id: '2024', classDate: '2026-12-28' },
  { date: '2026-12-27', id: '2020', classDate: '2026-12-28' },
  { date: '2026-12-28', id: 'semi-2023', classDate: '2026-12-29' },
  { date: '2026-12-29', id: 'semi-2022', classDate: '2026-12-30' },
  { date: '2026-12-30', id: 'semi-2020', classDate: '2026-12-31' },
  { date: '2027-01-03', id: 'original-a' },
  { date: '2027-01-06', id: '2021', classDate: '2027-01-09' },
  { date: '2027-01-08', id: '2023', classDate: '2027-01-09' },
  { date: '2027-01-10', id: 'original-b' },
  { date: '2027-01-13', id: '2022', classDate: '2027-01-16' },
  { date: '2027-01-15', id: '2026', classDate: '2027-01-16' },
  { date: '2027-01-17', id: 'original-c' },
  { date: '2027-01-21', id: 'semi-2025', classDate: '2027-01-23' },
  { date: '2027-01-24', id: 'original-d' },
  { date: '2027-01-27', id: 'semi-2024', classDate: '2027-01-30' },
  { date: '2027-01-29', id: 'semi-2021', classDate: '2027-01-31' },
  { date: '2027-01-31', id: 'original-e', practiceNote: 'Sunday morning before the 12:30 p.m. Pacific class' },
]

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
