export const springLightScheduleUrl = 'http://springlighteducation.com/courses/biology/usabo-test-prep/'

// Numeric IDs preserve previously saved Open attempts and bookmarks.
export type MockId = `${number}` | `semi-${number}` | 'original-a' | 'original-b'

export type MockAssignment = {
  id: MockId
  date: string
  classDate?: string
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
  { date: '2027-01-13', id: '2022', classDate: '2027-01-16' },
  { date: '2027-01-15', id: '2026', classDate: '2027-01-16' },
  { date: '2027-01-19', id: 'original-b' },
  { date: '2027-01-21', id: 'semi-2025', classDate: '2027-01-23' },
  { date: '2027-01-27', id: 'semi-2024', classDate: '2027-01-30' },
  { date: '2027-01-29', id: 'semi-2021', classDate: '2027-01-31' },
]

export function mockTitle(id: MockId) {
  if (id.startsWith('semi-')) return `${id.slice(5)} Semifinal`
  if (id.startsWith('original-')) return `BioBloom original ${id.slice(-1).toUpperCase()}`
  return `${id} USABO Open`
}

export function mockHref(id: string | null) {
  if (!id) return '/?study=mock'
  const field = /^\d{4}$/.test(id) ? 'year' : 'paper'
  return `/?study=mock&${field}=${encodeURIComponent(id)}`
}
