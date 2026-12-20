import { useState } from 'react'

import type { SemifinalSource } from '@/content/mocks/semifinals'
import type { MockQuestion } from '@/lib/study/open-mock'

export function SemifinalMaterials({ source, questions }: { source: SemifinalSource; questions: MockQuestion[] }) {
  const points = questions.reduce((total, question) => total + (question.points ?? 1), 0)
  return (
    <section className="mockMaterials" aria-label="Semifinal materials">
      <strong>{source.key ? `Timed answer sheet · ${points} points` : 'Timed answer sheet · Self-check only'}</strong>
      <div className="prepPagination">
        {source.papers.map((url, index) => (
          <a className="secondaryAction compact" key={url} href={url} target="_blank" rel="noreferrer">
            {source.papers.length > 1 ? `Open file ${index + 1}` : 'Open question paper'}
          </a>
        ))}
      </div>
      <p>Open the paper before starting. Keep it beside this window and record your answers here.</p>
      {source.key
        ? <p>The key appears after submission. {source.written
            ? 'The score covers the answer sheet only. Select-all questions require an exact match. Groups of true/false statements earn partial credit.'
            : 'On select-all items, one mismatch earns 70% and two earn 20%. Blanks score zero.'}</p>
        : <p>The class schedule lists no published key. Your answers will be saved for comparison with the instructor’s key. Use 21b for the unnumbered question on page 8. True/false starts at question 60.</p>}
      {source.written && <p><strong>On paper</strong> · {source.written}. Leave time for this section within the timer.</p>}
    </section>
  )
}

export function QuestionPaperLink({ source, sheet }: { source: SemifinalSource; sheet: NonNullable<MockQuestion['sheet']> }) {
  const url = source.papers[sheet.part - 1]!
  const isPdf = url.endsWith('.pdf')
  return (
    <div className="prepPagination">
      <a className="prepTextButton" href={isPdf ? url + '#page=' + sheet.page : url} target="_blank" rel="noreferrer">
        {isPdf ? `Open ${source.papers.length > 1 ? 'file ' + sheet.part : 'paper'} at page ${sheet.page}` : 'Open question paper in Acrobat'}
      </a>
      {sheet.continuation && <a className="prepTextButton" href={source.papers[1]} target="_blank" rel="noreferrer">Continue in file 2</a>}
    </div>
  )
}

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

// Keep any class links saved before published papers were added.
export function SemifinalKey({ source, studentId, paperId }: {
  source: SemifinalSource; studentId: string; paperId: string
}) {
  const storageKey = `biobloom.semifinalLinks.v1.${studentId}.${paperId}`
  const [links, setLinks] = useState(() => readLinks(storageKey))
  const [error, setError] = useState('')
  return (
    <section className="mockMaterials" aria-label="Check the paper">
      <div className="prepPagination">
        {source.key && <a href={source.key} target="_blank" rel="noreferrer">View class answer key</a>}
        {links.questions && <a href={links.questions} target="_blank" rel="noreferrer">Your saved paper</a>}
        {links.key && <a href={links.key} target="_blank" rel="noreferrer">Your saved key</a>}
      </div>
      {source.written && <p>{source.written}. {source.writtenKey ?? 'Check written work with your instructor.'}</p>}
      {!source.key && <form onSubmit={event => {
        event.preventDefault()
        const value = new FormData(event.currentTarget).get('key')
        const key = safeLink(value)
        if (value && !key) {
          setError('Use an HTTPS link without a username or password.')
          return
        }
        try {
          const next = { ...links, key }
          window.localStorage.setItem(storageKey, JSON.stringify(next))
          setError('')
          setLinks(next)
        } catch {
          setError('Could not save the key. Check browser storage and try again.')
        }
      }}>
        <label>Instructor’s key (optional link, saved in this browser)
          <input name="key" type="url" defaultValue={links.key} placeholder="https://…" />
        </label>
        <button type="submit" className="secondaryAction compact">Save key link</button>
        {error && <span role="alert">{error}</span>}
      </form>}
    </section>
  )
}
