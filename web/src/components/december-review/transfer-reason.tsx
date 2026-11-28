import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { buildTransferHandoff, labeledChoice, type TransferReflection } from '@/lib/review/transfer-tutor'

import type { ReviewCorpus } from '@/lib/review/content-schema'
import { indexTransferSets, transferReasonPrompt } from '@/lib/review/transfer-ladder'

export const TransferCurriculum = createContext<ReturnType<typeof indexTransferSets> | null>(null)
type Notes = Record<string, TransferReflection>
const TransferNotes = createContext<{ notes: Notes; remember: (entry: TransferReflection) => void }>({ notes: {}, remember: () => {} })
export const useTransferNotes = () => useContext(TransferNotes)
const entryKey = (setId: string, questionNumber: number) => setId + '#' + questionNumber

function readNotes(storageKey: string): Notes {
  const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return Object.fromEntries(Object.entries(value).filter(([key, item]) =>
    item && typeof item.setId === 'string' && Number.isInteger(item.questionNumber) && key === entryKey(item.setId, item.questionNumber) &&
    ['prompt', 'choice', 'reasoning', 'note'].every((field) => typeof item[field] === 'string')))
}

export function TransferNotebook({ studentId, date, corpus, children }: { studentId: string; date: string; corpus?: ReviewCorpus | null; children: ReactNode }) {
  const sets = useMemo(() => corpus ? indexTransferSets(corpus) : null, [corpus])
  const storageKey = 'biobloom.transferNotes.v1.' + encodeURIComponent(studentId) + '.' + date
  const [notes, setNotes] = useState<Notes>(() => {
    if (typeof window === 'undefined') return {}
    try { return readNotes(storageKey) } catch { return {} }
  })
  const [storageUnavailable, setStorageUnavailable] = useState(false)
  function remember(entry: TransferReflection) {
    const key = entryKey(entry.setId, entry.questionNumber)
    try {
      const next = { ...readNotes(storageKey), [key]: entry }
      localStorage.setItem(storageKey, JSON.stringify(next))
      setNotes(next)
    } catch {
      setStorageUnavailable(true)
      setNotes((previous) => ({ ...previous, [key]: entry }))
    }
  }
  return <TransferCurriculum.Provider value={sets}><TransferNotes.Provider value={{ notes, remember }}>
    {storageUnavailable && <p className="decemberNotice">Reasoning notes are available for this visit. Browser storage is unavailable.</p>}
    {children}
  </TransferNotes.Provider></TransferCurriculum.Provider>
}

export function TransferReason({ setId, questionNumber, prompt, choices, picked, onContinue }: {
  setId?: string; questionNumber: number; prompt: string; choices: string[]; picked: number
  onContinue: (reason: string) => void
}) {
  const [note, setNote] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [])
  const { remember } = useTransferNotes()
  const reasonPrompt = transferReasonPrompt(useContext(TransferCurriculum)?.get(setId ?? ''), questionNumber)
  const choice = labeledChoice(picked, choices[picked])
  function finish(reasoning: string) {
    if (setId) remember({ setId, questionNumber, prompt, choice, reasoning, note: note.trim() })
    onContinue(reasoning)
  }
  return <section className="decemberTransferReason" aria-label="Your reasoning">
    <h5 ref={heading} tabIndex={-1}>Why did you choose {String.fromCharCode(65 + picked)}?</h5>
    <p>{choice}</p>
    <p>{reasonPrompt}</p>
    <label>A clue or thought in your own words <span>(optional)</span>
      <input maxLength={400} value={note} placeholder="The clue I used was…" onChange={(e) => setNote(e.target.value)} />
    </label>
    <div className="reviewActions">
      {['I used a clue', 'I ruled out another choice', 'I guessed'].map((reason) => <button type="button" className="secondaryAction compact" key={reason} onClick={() => finish(reason)}>{reason}</button>)}
      <button type="button" className="prepTextButton" onClick={() => finish('No reason selected')}>Continue without a reason</button>
    </div>
  </section>
}

export function TransferTutorLink({ setId, questionNumber, prompt, choices, firstPick }: {
  setId: string; questionNumber: number; prompt: string; choices: string[]; firstPick?: number
}) {
  const { notes } = useTransferNotes()
  const reasonPrompt = transferReasonPrompt(useContext(TransferCurriculum)?.get(setId), questionNumber)
  const [copied, setCopied] = useState<'idle' | 'copied' | 'manual'>('idle')
  const saved = notes[entryKey(setId, questionNumber)]
  const reflection = firstPick === undefined ? undefined : saved?.prompt === prompt && saved.choice === labeledChoice(firstPick, choices[firstPick]) ? saved :
    { setId, questionNumber, prompt, choice: labeledChoice(firstPick, choices[firstPick]), reasoning: 'No reason selected', note: '' }
  const packet = buildTransferHandoff(setId, questionNumber, prompt, choices, reflection, reasonPrompt)
  return <div className="decemberTransferChat">
    <button type="button" className="prepTextButton" onClick={async () => {
      try { await navigator.clipboard.writeText(packet); setCopied('copied') } catch { setCopied('manual') }
    }}>Copy question for ChatGPT</button>
    {copied !== 'idle' && <>
      <span role="status">{copied === 'copied' ? 'Copied. Paste it into your chat.' : 'Select and copy the question below.'}</span>
      {copied === 'manual' && <textarea readOnly aria-label="Question for ChatGPT" value={packet} onFocus={e => e.currentTarget.select()} />}
      <a href="https://chatgpt.com/" target="_blank" rel="noreferrer">Open ChatGPT</a>
    </>}
  </div>
}
