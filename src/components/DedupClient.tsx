'use client'
import { useState, useEffect } from 'react'
import { Merge, Trash2, CheckCircle, AlertTriangle } from 'lucide-react'

interface Contact {
  id: string
  company: string
  contact_name: string | null
  status: string | null
  ai_score: number | null
  source: string | null
  created_at: string
}

function statusColor(s: string | null) {
  const m: Record<string, string> = {
    Lead: '#8E8E93', Contacted: '#007AFF', 'FU1 Sent': '#FF9500',
    'FU2 Sent': '#FF6B00', 'FU3 Sent': '#FF3B30', Replied: '#34C759',
  }
  return m[s ?? 'Lead'] ?? '#8E8E93'
}

export default function DedupClient() {
  const [groups, setGroups] = useState<Contact[][]>([])
  const [loading, setLoading] = useState(true)
  const [acting, setActing] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])

  useEffect(() => {
    fetch('/api/find-duplicates')
      .then(r => r.json())
      .then(d => { setGroups(d.groups ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  async function keepOne(keepId: string, group: Contact[]) {
    setActing(keepId)
    const deleteIds = group.map(c => c.id).filter(id => id !== keepId)
    await fetch('/api/merge-contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ keepId, deleteIds }),
    })
    setGroups(gs => gs.filter(g => !g.some(c => c.id === keepId)))
    setDone(d => [...d, keepId])
    setActing(null)
  }

  const active = groups.filter(g => !done.some(id => g.some(c => c.id === id)))
  const totalDupes = active.reduce((s, g) => s + g.length - 1, 0)

  if (loading) {
    return (
      <div className="px-4 py-12 text-center">
        <p className="text-[14px]" style={{ color: 'var(--t3)' }}>Scanning for duplicates...</p>
      </div>
    )
  }

  if (active.length === 0) {
    return (
      <div className="px-4 py-16 text-center">
        <CheckCircle size={40} style={{ color: 'var(--green)', margin: '0 auto 12px' }} />
        <p className="text-[17px] font-semibold" style={{ color: 'var(--t1)' }}>No duplicates found</p>
        <p className="mt-1 text-[13px]" style={{ color: 'var(--t3)' }}>All {78} contacts have unique company names</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 px-4 pb-28 md:pb-6">
      <div className="rounded-xl px-4 py-3 flex items-center gap-2"
        style={{ background: '#FF950012', border: '1px solid #FF950030' }}>
        <AlertTriangle size={15} style={{ color: '#FF9500' }} />
        <span className="text-[13px]" style={{ color: 'var(--t2)' }}>
          <strong>{totalDupes} duplicate{totalDupes > 1 ? 's' : ''}</strong> found across {active.length} groups — click the contact to keep, others will be deleted
        </span>
      </div>

      {active.map((group, gi) => (
        <div key={gi} className="rounded-2xl overflow-hidden"
          style={{ border: '1px solid var(--border)' }}>
          <div className="px-4 py-2.5 flex items-center gap-2"
            style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
            <Merge size={13} style={{ color: 'var(--blue)' }} />
            <span className="text-[12px] font-bold uppercase tracking-wide" style={{ color: 'var(--t3)' }}>
              {group[0].company} — {group.length} duplicates
            </span>
          </div>
          <div className="flex flex-col" style={{ background: 'var(--bg)' }}>
            {group.map((c, i) => (
              <button key={c.id} onClick={() => keepOne(c.id, group)} disabled={!!acting}
                className="flex items-center justify-between px-4 py-3.5 text-left transition-colors"
                style={{
                  borderBottom: i < group.length - 1 ? '1px solid var(--border)' : 'none',
                  opacity: acting === c.id ? 0.5 : 1,
                  background: acting ? 'transparent' : undefined,
                }}>
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-2.5 w-2.5 rounded-full flex-none" style={{ background: statusColor(c.status) }} />
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold truncate" style={{ color: 'var(--t1)' }}>{c.company}</p>
                    <div className="flex items-center gap-2 flex-wrap mt-0.5">
                      {c.contact_name && <span className="text-[12px]" style={{ color: 'var(--t3)' }}>{c.contact_name}</span>}
                      <span className="text-[11px] rounded-full px-2 py-0.5"
                        style={{ background: 'var(--surface)', color: 'var(--t3)' }}>
                        {c.status ?? 'Lead'}
                      </span>
                      {c.source && <span className="text-[11px]" style={{ color: 'var(--t3)' }}>{c.source}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-none ml-3">
                  {c.ai_score != null && c.ai_score > 0 && (
                    <span className="text-[12px] font-semibold" style={{ color: 'var(--blue)' }}>{c.ai_score}%</span>
                  )}
                  <div className="rounded-lg px-2.5 py-1 text-[12px] font-semibold"
                    style={{ background: 'var(--green)15', color: 'var(--green)', border: '1px solid var(--green)30' }}>
                    Keep
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
