'use client'

import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type AdminPanelProps = {
  chapterCount: number
}

export function AdminPanel({ chapterCount }: AdminPanelProps) {
  const router = useRouter()
  const [status, setStatus] = useState<'idle' | 'clearing' | 'cleared' | 'failed'>('idle')

  async function clearDatabase() {
    setStatus('clearing')

    try {
      const response = await fetch('/api/admin/reset', { method: 'POST' })
      if (!response.ok) throw new Error(await response.text())
      setStatus('cleared')
      router.refresh()
    } catch {
      setStatus('failed')
    }
  }

  return (
    <section className="adminPanel" aria-labelledby="admin-title">
      <div>
        <p className="eyebrow">Admin workspace</p>
        <h2 id="admin-title">Local Database Controls</h2>
        <p>
          Clear imported questions and study attempts when you want to test the local
          app from a blank database.
        </p>
      </div>

      <div className="adminSummary">
        <span>Imported chapters</span>
        <strong>{chapterCount}</strong>
      </div>

      <button
        className="dangerAction"
        disabled={status === 'clearing'}
        onClick={clearDatabase}
        type="button"
      >
        <Trash2 aria-hidden="true" size={16} />
        {status === 'clearing' ? 'Clearing...' : 'Clear local database'}
      </button>

      {status === 'cleared' ? (
        <p className="successText">Local database tables cleared. Run `npm run db:import` to reload content.</p>
      ) : null}
      {status === 'failed' ? (
        <p className="errorText">Could not clear the local database. Check the dev server environment.</p>
      ) : null}
    </section>
  )
}
