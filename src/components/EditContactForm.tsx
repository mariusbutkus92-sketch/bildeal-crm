'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, ChevronUp, Check } from 'lucide-react'
import { useLang } from '@/contexts/LangContext'

interface Props {
  id: string; contactName?: string | null; contactRole?: string | null
  email?: string | null; phone?: string | null; notes?: string | null
}

export default function EditContactForm({ id, contactName, contactRole, email, phone, notes }: Props) {
  const router = useRouter()
  const { lang } = useLang()
  const dk = lang === 'da'
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({ contact_name: contactName ?? '', contact_role: contactRole ?? '', email: email ?? '', phone: phone ?? '', notes: notes ?? '' })

  function set(field: string, value: string) { setForm(f => ({ ...f, [field]: value })); setSaved(false) }

  async function save() {
    setSaving(true)
    try {
      await fetch('/api/update-contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...form }) })
      setSaved(true); router.refresh()
    } finally { setSaving(false) }
  }

  const field = (labelDk: string, labelEn: string, key: string, phDk: string, phEn: string, type = 'text') => (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--t3)' }}>{dk ? labelDk : labelEn}</label>
      {key === 'notes' ? (
        <textarea rows={3} value={form[key as keyof typeof form]} onChange={e => set(key, e.target.value)}
          placeholder={dk ? phDk : phEn} className="rounded-xl px-3 py-2.5 text-[15px] outline-none resize-none"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--t1)' }} />
      ) : (
        <input type={type} value={form[key as keyof typeof form]} onChange={e => set(key, e.target.value)}
          placeholder={dk ? phDk : phEn} className="rounded-xl px-3 py-2.5 text-[15px] outline-none"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--t1)' }} />
      )}
    </div>
  )

  return (
    <div className="mx-4 mb-3 rounded-2xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
      <button onClick={() => setOpen(o => !o)} className="flex w-full items-center justify-between px-4 py-3" style={{ background: 'var(--surface)' }}>
        <span className="text-[14px] font-semibold" style={{ color: 'var(--t1)' }}>{dk ? 'Rediger kontaktinfo' : 'Edit contact info'}</span>
        {open ? <ChevronUp size={16} color="var(--t3)" /> : <ChevronDown size={16} color="var(--t3)" />}
      </button>
      {open && (
        <div className="flex flex-col gap-3 px-4 pb-4 pt-3" style={{ background: 'var(--bg)', borderTop: '1px solid var(--border)' }}>
          {field('Navn', 'Name', 'contact_name', 'Fornavn Efternavn', 'First Last')}
          {field('Stilling', 'Role', 'contact_role', 'Projektleder, indkøber...', 'Project manager, buyer...')}
          {field('Email', 'Email', 'email', 'navn@firma.dk', 'name@company.dk', 'email')}
          {field('Telefon', 'Phone', 'phone', '+45 XX XX XX XX', '+45 XX XX XX XX', 'tel')}
          {field('Noter', 'Notes', 'notes', 'Kontekst, aftaler, observationer...', 'Context, agreements, observations...')}
          <button onClick={save} disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl py-3 text-[15px] font-semibold text-white mt-1"
            style={{ background: saved ? 'var(--green)' : 'var(--blue)', transition: 'background 0.2s' }}>
            {saved ? <><Check size={16} />{dk ? 'Gemt' : 'Saved'}</> : saving ? (dk ? 'Gemmer...' : 'Saving...') : (dk ? 'Gem ændringer' : 'Save changes')}
          </button>
        </div>
      )}
    </div>
  )
}