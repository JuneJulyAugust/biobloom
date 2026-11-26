export type StudyShortcut =
  | { kind: 'choice'; index: number }
  | { kind: 'submit' }
  | { kind: 'previous' }
  | { kind: 'next' }

export type ShortcutKeyEvent = {
  key: string
  altKey: boolean
  ctrlKey: boolean
  metaKey: boolean
  target: EventTarget | null
}

const textEntrySelector = 'input:not([type="radio"]):not([type="checkbox"]), textarea, select, [contenteditable="true"]'

// Keys keep their native meaning on the controls that own them: Enter activates buttons and links,
// and arrow keys move between radio buttons.
export function studyShortcutForKey(event: ShortcutKeyEvent, choiceLabels: string[]): StudyShortcut | null {
  if (event.altKey || event.ctrlKey || event.metaKey) return null
  const target = event.target instanceof Element ? event.target : null
  if (target?.closest(textEntrySelector)) return null

  if (event.key === 'Enter') return target?.closest('button, a, summary') ? null : { kind: 'submit' }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    if (target?.closest('input')) return null
    return { kind: event.key === 'ArrowLeft' ? 'previous' : 'next' }
  }

  const index = choiceLabels.findIndex((label) => label.toLowerCase() === event.key.toLowerCase())
  return index === -1 ? null : { kind: 'choice', index }
}
