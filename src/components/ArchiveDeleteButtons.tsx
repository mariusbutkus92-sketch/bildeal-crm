'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Archive, Trash2 } from 'lucide-react'

export default function ArchiveDeleteButtons({ id }: { id: string }) {
  const router = useRouter()
  const [confirm, setConfirm] = useState<'archive' | 'delete' | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function act(action: 'archive' | 'delete') {
    setLoading(true)
    try {
      const res = await fetch('/api/archive-contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action }),
      })
      if (res.ok) {
        router.push('/pipeline')
        router.refresh()
      } else {
        const data = await res.json().catch(() => ({}))
        setError(data.error || 'Action failed')
      }
    } finally {
      setLoading(false)
    }
  }

  if (confirm) {
    return (
      <div className="px-5 pb-4">
        <div className="rounded-2xl p-4" style={{ background: confirm === 'delete' ? '#FF3B3012' : 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-[14px] font-semibold mb-3" style={{ color: 'var(--t1)' }}>
            {confirm === 'delete' ? 'Permanently delete this contact?' : 'Archive this contact?'}
          </p>
          <p className="text-[13px] mb-4" style={{ color: 'var(--t3)' }}>
            {confirm === 'delete'
              ? 'This cannot be undone. All activity history will be lost.'
              : 'Contact will be hidden from pipeline but data is kept.'}
          </p>
          <div className="flex gap-2">
            <button onClick={() => setConfirm(null)} disabled={loading}
              className="flex-1 rounded-xl py-2.5 text-[14px] font-semibold"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--t2)' }}>
              Cancel
            </button>
            <button onClick={() => act(confirm)} disabled={loading}
              className="flex-1 rounded-xl py-2.5 text-[14px] font-semibold text-white"
              style={{ background: confirm === 'delete' ? 'var(--red)' : '#8E8E93', opacity: loading ? 0.6 : 1 }}>
              {loading ? '...' : confirm === 'delete' ? 'Delete' : 'Archive'}
            </button>
          </div>
          {error && (
            <p className="mt-3 text-[13px]" style={{ color: 'var(--red)' }}>{error}</p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-2 px-5 pb-4">
      <button onClick={() => setConfirm('archive')}
        className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[14px] font-medium"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--t2)' }}>
        <Archive size={15} />
        Archive
      </button>
      <button onClick={() => setConfirm('delete')}
        className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[14px] font-medium"
        style={{ background: '#FF3B3010', border: '1px solid #FF3B3030', color: 'var(--red)' }}>
        <Trash2 size={15} />
        Delete
      </button>
    </div>
  )
}
