'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

interface Opportunity {
  id: string
  company: string
  contact_name?: string
  contact_role?: string
  ai_score: number
  ai_reasons?: string[]
  status?: string
  email?: string
}

interface Props {
  contact: Opportunity
  rank: number
}

function confidenceColor(score: number) {
  if (score >= 85) return 'var(--green)'
  if (score >= 70) return 'var(--blue)'
  return '#FF9500'
}

function primaryAction(contact: Opportunity): string {
  if (!contact.email) return 'Tilføj email'
  if (!contact.ai_reasons?.length) return 'Gennemgå'
  return 'Send email'
}

function whyNow(contact: Opportunity): string {
  if (contact.ai_reasons && contact.ai_reasons.length > 0) {
    return contact.ai_reasons[0]
  }
  return 'AI analyserer...'
}

function whatToDo(contact: Opportunity): string {
  if (!contact.email) return 'Find og tilføj kontakts email-adresse'
  return 'Gennemgå AI-udkast og send email'
}

export default function OpportunityCard({ contact, rank }: Props) {
  const score = Math.round(contact.ai_score)
  const color = confidenceColor(score)
  const action = primaryAction(contact)

  return (
    <Link href={`/contact/${contact.id}`} style={{ textDecoration: 'none' }}>
      <div
        className="mx-4 mb-3 rounded-2xl px-4 py-4"
        style={{
          background: 'var(--card)',
          border: '1px solid var(--border)',
          cursor: 'pointer',
        }}
      >
        {/* Top row: rank + company + score */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="flex h-6 w-6 flex-none items-center justify-center rounded-full text-[11px] font-bold text-white"
              style={{ background: color }}
            >
              {rank}
            </span>
            <div className="min-w-0">
              <p
                className="text-[16px] font-bold leading-tight truncate"
                style={{ color: 'var(--t1)' }}
              >
                {contact.company}
              </p>
              {(contact.contact_name || contact.contact_role) && (
                <p className="text-[12px] mt-0.5 truncate" style={{ color: 'var(--t3)' }}>
                  {[contact.contact_name, contact.contact_role].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
          </div>
          <span
            className="flex-none text-[13px] font-bold"
            style={{ color }}
          >
            {score}%
          </span>
        </div>

        {/* 3 questions */}
        <div className="mt-3 flex flex-col gap-2">
          <Row label="Hvorfor?" value={contact.company} />
          <Row label="Hvorfor nu?" value={whyNow(contact)} />
          <Row label="Hvad gør jeg?" value={whatToDo(contact)} />
        </div>

        {/* Confidence bar */}
        <div
          className="mt-3 h-1 w-full overflow-hidden rounded-full"
          style={{ background: 'var(--border)' }}
        >
          <div
            className="h-full rounded-full"
            style={{ width: `${score}%`, background: color, transition: 'width 0.4s ease' }}
          />
        </div>

        {/* Primary action — one only */}
        <div className="mt-3 flex items-center justify-between">
          <span
            className="rounded-full px-3 py-1.5 text-[12px] font-semibold"
            style={{ background: color + '20', color }}
          >
            {action}
          </span>
          <ChevronRight size={16} style={{ color: 'var(--t3)' }} />
        </div>
      </div>
    </Link>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <span
        className="w-24 flex-none text-[11px] font-semibold uppercase tracking-wide"
        style={{ color: 'var(--t3)' }}
      >
        {label}
      </span>
      <span
        className="text-[13px] leading-snug line-clamp-2"
        style={{ color: 'var(--t2)' }}
      >
        {value}
      </span>
    </div>
  )
}
