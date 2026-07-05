'use client'
import Link from 'next/link'
import { useLang } from '@/contexts/LangContext'
import { Sparkles, PhoneOutgoing, Send, MessageCircle } from 'lucide-react'

interface Contact {
  status: string | null
  contacted_at: string | null
  fu1_sent_at: string | null
  fu2_sent_at: string | null
  fu3_sent_at: string | null
  created_at: string | null
}

function withinLastWeek(iso: string | null): boolean {
  if (!iso) return false
  return Date.now() - new Date(iso).getTime() <= 7 * 86400000
}

function StatCard({ icon, value, label, color, filter }: { icon: React.ReactNode; value: number; label: string; color: string; filter: string }) {
  return (
    <Link href={'/pipeline?filter=' + filter} className="flex-1 rounded-xl p-3" style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
      <div className="mb-1.5 flex h-7 w-7 items-center justify-center rounded-full" style={{ background: color + '18' }}>
        {icon}
      </div>
      <p className="text-[20px] font-bold leading-none" style={{ color: 'var(--t1)' }}>{value}</p>
      <p className="mt-1 text-[11px] leading-tight" style={{ color: 'var(--t3)' }}>{label}</p>
    </Link>
  )
}

export default function WeeklySummary({ contacts }: { contacts: Contact[] }) {
  const { lang } = useLang()
  const dk = lang === 'da'

  const newLeads = contacts.filter(c => withinLastWeek(c.created_at)).length
  const reachedOut = contacts.filter(c => withinLastWeek(c.contacted_at)).length
  const followUpsSent = contacts.filter(c =>
    withinLastWeek(c.fu1_sent_at) || withinLastWeek(c.fu2_sent_at) || withinLastWeek(c.fu3_sent_at)
  ).length
  const repliedRecently = contacts.filter(c =>
    c.status === 'Replied' && (withinLastWeek(c.contacted_at) || withinLastWeek(c.fu1_sent_at) || withinLastWeek(c.fu2_sent_at) || withinLastWeek(c.fu3_sent_at))
  ).length

  return (
    <section className="px-5 pt-4">
      <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide" style={{ color: 'var(--t3)' }}>
        {dk ? 'Denne uge' : 'This Week'}
      </p>
      <div className="rounded-2xl p-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatCard icon={<Sparkles size={14} style={{ color: '#FF9500' }} />} value={newLeads} label={dk ? 'nye leads' : 'new leads'} color="#FF9500" filter="new-week" />
          <StatCard icon={<PhoneOutgoing size={14} style={{ color: 'var(--blue)' }} />} value={reachedOut} label={dk ? 'kontaktet' : 'reached out'} color="var(--blue)" filter="contacted-week" />
          <StatCard icon={<Send size={14} style={{ color: '#5856D6' }} />} value={followUpsSent} label={dk ? 'opfølgninger' : 'follow-ups'} color="#5856D6" filter="followups-sent-week" />
          <StatCard icon={<MessageCircle size={14} style={{ color: 'var(--green)' }} />} value={repliedRecently} label={dk ? 'svaret' : 'replied'} color="var(--green)" filter="replied-week" />
        </div>
      </div>
    </section>
  )
}
