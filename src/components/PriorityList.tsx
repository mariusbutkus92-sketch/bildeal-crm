export const dynamic = 'force-dynamic'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { PriorityContact } from '@/lib/supabase'

function ContactRow({ c, rank }: { c: PriorityContact; rank: number }) {
  const reason = c.ai_reasons[0] ?? 'Høj prioritet baseret på AI-score'
  const confidence = Math.max(0, Math.min(100, Math.round(c.ai_score)))
  return (
    <Link
      href={`/contact/${c.id}`}
      className="flex items-start gap-3 rounded-[var(--radius)] p-4 transition active:scale-[0.99]"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
    >
      <div
        className="mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full text-[13px] font-bold"
        style={{ background: 'var(--bg)', color: 'var(--t2)' }}
      >
        {rank}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[16px] font-semibold" style={{ color: 'var(--t1)' }}>
            {c.company}
          </p>
          <span className="flex-none text-[14px] font-bold" style={{ color: 'var(--blue)' }}>
            {confidence}%
          </span>
        </div>

        {(c.contact_name || c.contact_role) && (
          <p className="mt-0.5 text-[12px]" style={{ color: 'var(--t3)' }}>
            {[c.contact_name, c.contact_role].filter(Boolean).join(' · ')}
          </p>
        )}

        <p className="mt-1.5 text-[13px] leading-snug" style={{ color: 'var(--t2)' }}>
          {reason}
        </p>

        <div className="mt-2.5 flex items-center gap-2">
          <div className="confidence-track flex-1">
            <div className="confidence-fill" style={{ width: `${confidence}%` }} />
          </div>
          <ChevronRight size={16} style={{ color: 'var(--t3)' }} />
        </div>
      </div>
    </Link>
  )
}

export default function PriorityList({
  contacts,
}: {
  contacts: PriorityContact[]
}) {
  return (
    <section className="px-5 pt-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[18px] font-bold" style={{ color: 'var(--t1)' }}>
          Prioriteret i dag
        </h2>
        <span className="text-[13px] font-medium" style={{ color: 'var(--t3)' }}>
          Top {contacts.length}
        </span>
      </div>
      <div className="flex flex-col gap-2.5">
        {contacts.map((c, i) => (
          <ContactRow key={c.id} c={c} rank={i + 1} />
        ))}
      </div>
    </section>
  )
}
