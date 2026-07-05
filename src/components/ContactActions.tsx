'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Mail, Phone, Check, Sparkles } from 'lucide-react'
import { useLang } from '@/contexts/LangContext'

interface Props {
  id: string; email: string | null | undefined; phone?: string | null
  source?: string | null; rtMember?: boolean | null
  contactName?: string | null; status?: string | null
  company?: string
}

function getFuSubject(fuNum: number, originalSubject: string): string { return 'FU' + fuNum + ': ' + originalSubject }

export default function ContactActions({ id, email, phone, contactName, status }: Props) {
  const router = useRouter()
  const { lang } = useLang()
  const dk = lang === 'da'
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const [fuMode, setFuMode] = useState<number | null>(null)

  function loadFu(num: number | null) {
    setFuMode(num)
    setSubject(prev => (num === null ? prev.replace(/^FU\d+: /, '') : getFuSubject(num, prev.replace(/^FU\d+: /, ''))))
  }

  function getMailtoUrl() {
    if (!email) return '#'
    return 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
  }

  async function markSent() {
    setSending(true)
    try {
      if (fuMode) {
        await fetch('/api/followup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, stage: 'fu' + fuMode, subject }) })
      } else {
        await fetch('/api/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, subject }) })
      }
      router.refresh()
    } finally { setSending(false) }
  }

  const isFuStatus = status === 'Contacted' || status?.startsWith('FU')
  const nextFu = status === 'Contacted' ? 1 : status === 'FU1 Sent' ? 2 : status === 'FU2 Sent' ? 3 : null

  return (
    <section className="px-5 pt-4 pb-32 md:pb-6">
      {phone && (
        <a href={'tel:' + phone}
           className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[14px] font-semibold text-white"
           style={{ background: 'var(--green)' }}>
          <Phone size={15} />
          {dk ? 'Ring op: ' : 'Call: '}{phone}
        </a>
      )}

      {!email ? (
        <div className="rounded-2xl p-4 text-center" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-[14px]" style={{ color: 'var(--t3)' }}>{dk ? 'Ingen email - tilføj en for at sende emails.' : 'No email address - add one to send emails.'}</p>
        </div>
      ) : (
        <>
          {isFuStatus && (
            <div className="mb-3 flex gap-2">
              <button onClick={() => loadFu(null)} className="rounded-full px-3 py-1.5 text-[13px] font-medium"
                style={{ background: fuMode === null ? 'var(--blue)' : 'var(--surface)', color: fuMode === null ? '#fff' : 'var(--t2)', border: '1px solid var(--border)' }}>
                {dk ? 'Første mail' : 'Initial'}
              </button>
              {[1,2,3].map(n => (
                <button key={n} onClick={() => loadFu(n)} className="rounded-full px-3 py-1.5 text-[13px] font-medium"
                  style={{ background: fuMode === n ? 'var(--blue)' : 'var(--surface)', color: fuMode === n ? '#fff' : 'var(--t2)', border: '1px solid var(--border)', fontWeight: nextFu === n ? 700 : undefined }}>
                  FU{n}{nextFu === n ? ' ★' : ''}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-0 overflow-hidden rounded-2xl" style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}>
            <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
              <Mail size={15} style={{ color: 'var(--blue)' }} />
              <span className="text-[13px] font-semibold" style={{ color: 'var(--t2)' }}>To: {email}</span>
            </div>
            <div style={{ borderBottom: '1px solid var(--border)' }}>
              <input value={subject} onChange={e => setSubject(e.target.value)}
                className="w-full bg-transparent px-4 py-3 text-[14px] font-semibold outline-none"
                style={{ color: 'var(--t1)' }} placeholder={dk ? 'Emne...' : 'Subject...'} />
            </div>
            <textarea value={body} onChange={e => setBody(e.target.value)}
              className="w-full resize-none bg-transparent px-4 py-3 text-[14px] leading-relaxed outline-none"
              style={{ color: 'var(--t1)', minHeight: '400px' }}
              rows={Math.max(18, body.split('\n').length + 2)}
              placeholder={(dk ? 'Skriv din email til ' : 'Write your email to ') + (contactName || (dk ? 'kontakten' : 'the contact')) + '...'} />
            <div className="flex items-center gap-1.5 px-4 pb-2 pt-1">
              <Sparkles size={12} style={{ color: 'var(--t3)' }} />
              <span className="text-[11px]" style={{ color: 'var(--t3)' }}>
                {dk ? 'AI-genererede udkast kan tilføjes — kontakt os for at aktivere' : 'AI-generated drafts available — ask about enabling this'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 px-4 py-3" style={{ borderTop: '1px solid var(--border)' }}>
              <a href={getMailtoUrl()}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[14px] font-semibold text-white"
                style={{ background: 'var(--blue)' }}>
                <Mail size={15} />{dk ? 'Send' : 'Send'}
              </a>
            </div>
            <div className="flex gap-2 px-4 pb-3">
              <button onClick={markSent} disabled={sending}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[13px] font-semibold"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--green)' }}>
                <Check size={14} />{sending ? (dk ? 'Gemmer...' : 'Saving...') : (dk ? 'Markér som sendt' : 'Mark as Sent')}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
