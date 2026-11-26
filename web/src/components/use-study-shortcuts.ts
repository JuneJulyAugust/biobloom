import { useEffect, useRef } from 'react'

import { studyShortcutForKey, type StudyShortcut } from '@/lib/study/study-shortcuts'

export function useStudyShortcuts(choiceLabels: string[], onShortcut: (shortcut: StudyShortcut) => void) {
  const latest = useRef({ choiceLabels, onShortcut })
  useEffect(() => {
    latest.current = { choiceLabels, onShortcut }
  })

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const shortcut = studyShortcutForKey(event, latest.current.choiceLabels)
      if (!shortcut) return
      event.preventDefault()
      latest.current.onShortcut(shortcut)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}
