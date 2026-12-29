import { BookOpen, ClipboardList, ListChecks, Map } from 'lucide-react'
import type { ReactNode } from 'react'

const areas = [
  { id: 'chapters', title: 'Chapters', icon: BookOpen },
  { id: 'review', title: 'December review', icon: ListChecks },
  { id: 'map', title: 'January study map', icon: Map },
  { id: 'mock', title: 'Mock exams', icon: ClipboardList },
] as const

export type StudyArea = typeof areas[number]['id']

export function StudentWorkspaceLayout({ area, onSelect, children }: {
  area: StudyArea
  onSelect: (area: StudyArea) => void
  children: ReactNode
}) {
  return (
    <div className="studentWorkspaceLayout">
      <nav className="studyAreaNav" aria-label="Study sections">
        {areas.map(({ id, title, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={area === id ? 'page' : undefined}
            onClick={() => onSelect(id)}
          >
            <Icon aria-hidden="true" size={19} />
            {title}
          </button>
        ))}
      </nav>
      <section className="studyWorkspace">{children}</section>
    </div>
  )
}
