import { describe, expect, it } from 'vitest'

import { studyShortcutForKey, type ShortcutKeyEvent } from '@/lib/study/study-shortcuts'

const labels = ['A', 'B', 'C', 'D', 'E']

function keyEvent(key: string, overrides: Partial<ShortcutKeyEvent> = {}): ShortcutKeyEvent {
  return { key, altKey: false, ctrlKey: false, metaKey: false, target: document.body, ...overrides }
}

function element(html: string) {
  const host = document.createElement('div')
  host.innerHTML = html
  return host.firstElementChild!
}

describe('studyShortcutForKey', () => {
  it('maps choice letters case-insensitively to the matching choice index', () => {
    expect(studyShortcutForKey(keyEvent('c'), labels)).toEqual({ kind: 'choice', index: 2 })
    expect(studyShortcutForKey(keyEvent('E'), labels)).toEqual({ kind: 'choice', index: 4 })
    expect(studyShortcutForKey(keyEvent('f'), labels)).toBeNull()
  })

  it('maps Enter to submit and arrows to question movement', () => {
    expect(studyShortcutForKey(keyEvent('Enter'), labels)).toEqual({ kind: 'submit' })
    expect(studyShortcutForKey(keyEvent('ArrowLeft'), labels)).toEqual({ kind: 'previous' })
    expect(studyShortcutForKey(keyEvent('ArrowRight'), labels)).toEqual({ kind: 'next' })
    expect(studyShortcutForKey(keyEvent('Enter', { target: null }), labels)).toEqual({ kind: 'submit' })
  })

  it('leaves browser and assistive shortcuts alone when a modifier is held', () => {
    expect(studyShortcutForKey(keyEvent('a', { metaKey: true }), labels)).toBeNull()
    expect(studyShortcutForKey(keyEvent('a', { ctrlKey: true }), labels)).toBeNull()
    expect(studyShortcutForKey(keyEvent('ArrowLeft', { altKey: true }), labels)).toBeNull()
  })

  it('ignores keys typed into text fields and selects', () => {
    for (const html of ['<input type="search">', '<textarea></textarea>', '<select></select>', '<div contenteditable="true"></div>']) {
      expect(studyShortcutForKey(keyEvent('a', { target: element(html) }), labels)).toBeNull()
    }
  })

  it('keeps native Enter on buttons and links and native arrows on choice inputs', () => {
    expect(studyShortcutForKey(keyEvent('Enter', { target: element('<button>Next</button>') }), labels)).toBeNull()
    expect(studyShortcutForKey(keyEvent('Enter', { target: element('<a href="/">Guide</a>') }), labels)).toBeNull()
    const radio = element('<input type="radio">')
    expect(studyShortcutForKey(keyEvent('ArrowRight', { target: radio }), labels)).toBeNull()
    expect(studyShortcutForKey(keyEvent('Enter', { target: radio }), labels)).toEqual({ kind: 'submit' })
    expect(studyShortcutForKey(keyEvent('b', { target: radio }), labels)).toEqual({ kind: 'choice', index: 1 })
  })
})
