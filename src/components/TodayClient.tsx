'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Search, Bell, ChevronRight } from 'lucide-react'
import { useLang } from '@/contexts/LangContext'

interface Contact {
  id: string
  company: string
  contact_name?: string | null
  contact_role?: string | null
  status?: string | null
  ai_score?: number | null
  contacted_at?: string | null
  fu1_sent_at?: string | null
  fu2_sent_at?: string | null
  fu3_sent_at?: string | null
}

function daysPast(dateStr: string): number {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000)
}

function getFuDue(c: Contact): { stage: string; days: number } | null {
  if (c.status === 'Contacted' && c.contacted_at && daysPast(c.contacted_at) >= 5)
    return { stage: 'Follow Up 1', days: daysPast(c.contacted_at) - 5 }
  if (c.status === 'FU1 Sent' && c.fu1_sent_at && daysPast(c.fu1_sent_at) >= 10)
    return { stage: 'Follow Up 2', days: daysPast(c.fu1_sent_at) - 10 }
  if (c.status === 'FU2 Sent' && c.fu2_sent_at && daysPast(c.fu2_sent_at) >= 20)
    return { stage: 'Follow Up 3', days: daysPast(c.fu2_sent_at) - 20 }
  return null
}

function ScoreBadge({ score }: { score?: number | null }) {
  if (!score) return null
  const color = score >= 70 ? '#34C759' : score >= 40 ? '#FF9500' : '#8E8E93'
  return (
    <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
      style={{ background: color + '20', color }}>
      {score}%
    </span>
  )
}

function StatusDot({ status }: { status?: string | null }) {
  const colors: Record<string, string> = {
    Lead: '#8E8E93', Contacted: '#007AFF', 'FU1 Sent': '#FF9500',
    'FU2 Sent': '#FF6B00', 'FU3 Sent': '#FF3B30', Replied: '#34C759',
  }
  const c = colors[status ?? 'Lead'] ?? '#8E8E93'
  return <span className="h-2 w-2 rounded-full flex-none" style={{ background: c }} />
}

export default function TodayClient({ contacts, allContacts, newTodayCount }: { contacts: Contact[]; allContacts?: Contact[]; newTodayCount?: number }) {
  const [query, setQuery] = useState('')
  const { lang } = useLang()
  const dk = lang === 'da'

  const dueFUs = useMemo(() =>
    contacts
      .map(c => ({ c, fu: getFuDue(c) }))
      .filter(x => x.fu !== null)
      .sort((a, b) => (b.fu!.days - a.fu!.days))
  , [contacts])

  const searchBase = allContacts ?? contacts
  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return contacts
    return searchBase.filter(c =>
      c.company.toLowerCase().includes(q) ||
      (c.contact_name ?? '').toLowerCase().includes(q)
    )
  }, [contacts, searchBase, query])

  return (
    <div>
      {dueFUs.length > 0 && query === '' && (
        <div className="px-4 pb-2 pt-1">
          <div className="flex items-center gap-2 mb-2">
            <Bell size={14} color="#FF9500" />
            <span className="text-[12px] font-semibold uppercase tracking-wide" style={{ color: '#FF9500' }}>
              {dueFUs.length} follow-up{dueFUs.length > 1 ? 's' : ''} {dk ? 'forfalder i dag' : 'due today'}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {dueFUs.map(({ c, fu }) => (
              <Link key={c.id} href={'/contact/' + c.id}
                className="flex items-center justify-between rounded-2xl px-4 py-3"
                style={{ background: '#FF950012', border: '1px solid #FF950030' }}>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[14px] font-semibold truncate" style={{ color: 'var(--t1)' }}>{c.company}</span>
                  {c.contact_name && <span className="text-[12px]" style={{ color: 'var(--t2)' }}>{c.contact_name}</span>}
                </div>
                <div className="flex items-center gap-2 flex-none ml-2">
                  <span className="text-[12px] font-semibold" style={{ color: '#FF9500' }}>{fu!.stage}</span>
                  <ChevronRight size={14} color="#FF9500" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="px-4 pb-3 pt-2">
        <div className="flex items-center gap-2 rounded-xl px-3.5"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', height: 40 }}>
          <Search size={16} style={{ color: 'var(--t3)', flexShrink: 0 }} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={dk ? 'Søg firmaer, kontakter...' : 'Search companies, contacts...'}
            className="w-full bg-transparent text-[15px] outline-none"
            style={{ color: 'var(--t1)' }}
          />
          {query && (
            <button onClick={() => setQuery('')} style={{ color: 'var(--t3)', flexShrink: 0, fontSize: 18, lineHeight: 1 }}>×</button>
          )}
        </div>
      </div>

      {!query && (
        <div className="px-4 pb-1">
          <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--t3)' }}>
            {(newTodayCount ?? 0) > 0
              ? (dk ? 'Nye leads i dag (' + newTodayCount + ')' : 'New leads today (' + newTodayCount + ')')
              : (dk ? 'Top leads' : 'Top leads')}
          </p>
        </div>
      )}
      <div className="px-4 pb-4 flex flex-col gap-3">
        {filtered.length === 0 && (
          <p className="py-8 text-center text-[14px]" style={{ color: 'var(--t3)' }}>
            {dk ? 'Ingen resultater for "' + query + '"' : 'No results for "' + query + '"'}
          </p>
        )}
        {filtered.map((c, i) => {
          const fu = getFuDue(c)
          return (
            <Link key={c.id} href={'/contact/' + c.id}
              className="flex items-center justify-between rounded-2xl px-4 py-3.5"
              style={{ background: 'var(--surface)', border: fu ? '1px solid #FF950040' : '1px solid var(--border)' }}>
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-[13px] font-medium w-5 text-center flex-none" style={{ color: 'var(--t3)' }}>{i + 1}</span>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <StatusDot status={c.status} />
                    <span className="text-[15px] font-semibold truncate" style={{ color: 'var(--t1)' }}>{c.company}</span>
                  </div>
                  {c.contact_name && <span className="text-[12px] truncate" style={{ color: 'var(--t2)' }}>{c.contact_name}{c.contact_role ? ' · ' + c.contact_role : ''}</span>}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-none ml-2">
                {fu && <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ background: '#FF950020', color: '#FF9500' }}>{fu.stage}</span>}
                <ScoreBadge score={c.ai_score} />
                <ChevronRight size={14} color="var(--t3)" />
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
