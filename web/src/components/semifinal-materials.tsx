import { useState } from 'react'

import { reviewDateLabel } from '@/lib/review/december-inputs'
import type { PlannedPaper } from '@/lib/study/mock-plan'

function safeLink(value: unknown) {
  if (typeof value !== 'string' || !URL.canParse(value)) return ''
  const url = new URL(value)
  return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''
}

function readLinks(storageKey: string) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey) ?? '{}')
    return { questions: safeLink(saved?.questions), key: safeLink(saved?.key) }
  } catch {
    return { questions: '', key: '' }
  }
}

export function SemifinalMaterials({ paper, studentId, onOpen }: {
  paper: PlannedPaper
  studentId: string
  onOpen?: (id: string) => void
}) {
  const storageKey = `biobloom.semifinalLinks.v1.${studentId}.${paper.id}`
  const [links, setLinks] = useState(() => readLinks(storageKey))
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const complete = links.questions && links.key
  const status = complete ? 'Self-check' : links.questions ? 'Missing key' : links.key ? 'Missing paper' : 'Missing paper & key'
  if (onOpen) return (
    <>
      <span className="prepBadge" data-tone={complete ? 'neutral' : 'amber'}>{status}</span>
      <button type="button" className="secondaryAction" onClick={() => onOpen(paper.id)} aria-label={`Materials for ${paper.title}`}>
        {links.questions || links.key ? 'View links' : 'Add links'}
      </button>
    </>
  )

  return (
    <section className="prepSurface mockMaterials">
      <h2>{paper.title}</h2>
      <p>Practice on {reviewDateLabel(paper.date)} · Class on {reviewDateLabel(paper.classDate!)}</p>
      <strong>{status}</strong>
      <p>BioBloom has no verified paper and key for this year. Save links to your class copies here and check your answers by hand. Links stay in this browser for this student.</p>
      <div className="prepPagination">
        {links.questions && <a className="primaryAction" href={links.questions} target="_blank" rel="noreferrer">Open questions</a>}
        {links.key && <a className="secondaryAction" href={links.key} target="_blank" rel="noreferrer">Review answer key</a>}
      </div>
      <form onSubmit={event => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        const questions = safeLink(data.get('questions'))
        const key = safeLink(data.get('key'))
        setSaved(false)
        if ((!questions && data.get('questions')) || (!key && data.get('key'))) {
          setError('Use HTTPS links without a username or password.')
          return
        }
        try {
          window.localStorage.setItem(storageKey, JSON.stringify({ questions, key }))
          setError('')
          setLinks({ questions, key })
          setSaved(true)
        } catch {
          setError('Could not save these links. Check browser storage and try again.')
        }
      }} onChange={() => setSaved(false)}>
        <label>Question paper<input name="questions" type="url" defaultValue={links.questions} placeholder="https://…" /></label>
        <label>Answer key<input name="key" type="url" defaultValue={links.key} placeholder="https://…" /></label>
        <button type="submit" className="secondaryAction">Save links</button>
        {saved && <span role="status">Saved in this browser.</span>}
        {error && <span role="alert">{error}</span>}
      </form>
      {paper.id === 'semi-2021' && <p>Unverified previews may require sign-in. Check that the full paper and numbering match before using the <a href="https://www.studocu.com/en-us/document/jackson-reed-high-school/ap-biology/2021-usabo-semifinal-exam/100714851" target="_blank" rel="noreferrer">question preview</a> and <a href="https://www.scribd.com/document/1022245721/2021-USABO-SF-Exam-Key" target="_blank" rel="noreferrer">answer preview</a>.</p>}
    </section>
  )
}
