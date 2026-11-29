import { useEffect, useRef, useState } from 'react'

const SOUND_PREFERENCE = 'biobloom.labSound'

const NOTES = {
  place: [420],
  run: [390, 520],
  correct: [523, 660, 784],
  retry: [392, 330],
  complete: [440, 554, 659],
} as const

export type LabSound = keyof typeof NOTES

export function useLabSound() {
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      return localStorage.getItem(SOUND_PREFERENCE) === 'on'
    } catch {
      return false
    }
  })
  const audio = useRef<AudioContext | null>(null)

  useEffect(() => () => {
    const context = audio.current
    audio.current = null
    if (context) void context.close().catch(() => undefined)
  }, [])

  function play(cue: LabSound, active = enabled) {
    if (!active || typeof window.AudioContext !== 'function') return
    try {
      const context = audio.current ??= new window.AudioContext()
      function soundNotes() {
        if (context.state !== 'running') return
        const start = context.currentTime
        for (const [index, frequency] of NOTES[cue].entries()) {
          const time = start + index * 0.075
          const oscillator = context.createOscillator()
          const envelope = context.createGain()
          oscillator.frequency.value = frequency
          envelope.gain.setValueAtTime(0.001, time)
          envelope.gain.exponentialRampToValueAtTime(0.055, time + 0.016)
          envelope.gain.exponentialRampToValueAtTime(0.001, time + 0.14)
          oscillator.connect(envelope).connect(context.destination)
          oscillator.start(time)
          oscillator.stop(time + 0.15)
        }
      }
      if (context.state === 'suspended') void context.resume().then(soundNotes, () => undefined)
      else soundNotes()
    } catch {
      // Lab interactions remain usable if audio is unavailable on this device.
    }
  }

  function toggle() {
    const next = !enabled
    setEnabled(next)
    try { localStorage.setItem(SOUND_PREFERENCE, next ? 'on' : 'off') } catch { /* Session preference still applies. */ }
    if (next) play('place', true)
    else if (audio.current) {
      const context = audio.current
      audio.current = null
      void context.close().catch(() => undefined)
    }
  }

  return { enabled, toggle, play }
}
