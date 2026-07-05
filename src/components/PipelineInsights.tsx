'use client'
import { useLang } from '@/contexts/LangContext'
import { AlertTriangle } from 'lucide-react'

interface Contact {
  status: string | null
  created_at: string | null
  contacted_at: string | null
  fu1_sent_at: string | null
  fu2_sent_at: string | null
  fu3_sent_at: string | null
}

const STAGES = [
  { key: 'Lead',      label: 'Lead',      color: '#8E8E93' },
  { key: 'Contacted', label: 'Contacted', color: '#007AFF' },
  { key: 'FU1 Sent',  label: 'FU1 Sent',  color: '#FF9500' },
  { key: 'FU2 Sent',  label: 'FU2 Sent',  color: '#FF6B00' },
  { key: 'FU3 Sent',  label: 'FU3 Sent',  color: '#FF3B30' },
  { key: 'Replied',   label: 'Replied',   color: '#34C759' },
  { key: 'Meeting',   label: 'Meeting',   color: '#5856D6' },
  { key: 'Won',       label: 'Won',       color: '#30D158' },
  { key: 'Lost',      label: 'Lost',      color: '#636366' },
]

function daysPast(d: string): number {
  return Math.floor((Date.now() - new Date(d).getTime()) / 86400000)
}

function stageTimestamp(c: Contact): string | null {
  const status = c.status ?? 'Lead'
  if (status === 'Lead') return c.created_at
  if (status === 'Contacted') return c.contacted_at
  if (status === 'FU1 Sent') return c.fu1_sent_at
  if (status === 'FU2 Sent') return c.fu2_sent_at
  if (status === 'FU3 Sent') return c.fu3_sent_at
  return null
}

export default function PipelineInsights({ contacts }: { contacts: Contact[] }) {
  const { lang } = useLang()
  const dk = lang === 'da'

  const active = contacts.filter(c => c.status !== 'Archived')
  const counts = STAGES.map(s => ({
    ...s,
    count: active.filter(c => (c.status ?? 'Lead') === s.key).length,
  }))
  const maxCount = Math.max(...counts.map(s => s.count), 1)

  const stuck = active.filter(c => {
    const ts = stageTimestamp(c)
    return ts && daysPast(ts) >= 14
  }).length

  return (
    <section className="px-5 pt-4 pb-4">
      <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide" style={{ color: 'var(--t3)' }}>
        {dk ? 'Pipeline-indsigt' : 'Pipeline Insights'}
      </p>
      <div className="rounded-2xl px-4 py-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="flex flex-col gap-2">
          {counts.map(s => (
            <div key={s.key} className="flex items-center gap-2">
              <span className="w-[72px] shrink-0 text-[11px] font-medium truncate" style={{ color: 'var(--t3)' }}>{s.label}</span>
              <div className="flex-1 rounded-full" style={{ background: 'var(--bg)', height: 14 }}>
                <div
                  className="rounded-full transition-all"
                  style={{ width: (s.count / maxCount) * 100 + '%', minWidth: s.count > 0 ? 6 : 0, height: 14, background: s.color }}
                />
              </div>
              <span className="w-5 shrink-0 text-right text-[13px] font-bold" style={{ color: 'var(--t1)' }}>{s.count}</span>
            </div>
          ))}
        </div>

        {stuck > 0 && (
          <div className="mt-3 flex items-center gap-2 rounded-xl px-3 py-2" style={{ background: '#FF3B3012' }}>
            <AlertTriangle size={14} style={{ color: 'var(--red)' }} />
            <p className="text-[13px] font-medium" style={{ color: 'var(--red)' }}>
              {stuck} {dk ? 'kontakter fastlåst 14+ dage' : 'contacts stuck 14+ days'}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
