'use client'

import { useState } from 'react'
import { Mail, Check, Pencil } from 'lucide-react'

export default function EmailEditor({ id, email }: { id: string; email?: string | null }) {
  const [editing, setEditing] = useState(!email)
  const [value, setValue] = useState(email || '')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  async function save() {
    if (!value.trim() || !value.includes('@')) return
    setSaving(true)
    try {
      await fetch(`/api/contacts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: value.trim() }),
      })
      setSaved(true)
      setEditing(false)
    } catch { /* best effort */ }
    finally { setSaving(false) }
  }

  return (
    <div className="flex items-center gap-2 px-4 py-3 rounded-2xl"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <Mail size={15} style={{ color: 'var(--blue)', flexShrink: 0 }} />
      {editing ? (
        <>
          <input
            type="email"
            value={value}
            onChange={e => { setValue(e.target.value); setSaved(false) }}
            placeholder="email@firma.dk"
            autoFocus
            className="flex-1 bg-transparent text-[14px] outline-none"
            style={{ color: 'var(--t1)' }}
            onKeyDown={e => e.key === 'Enter' && save()}
          />
          <button onClick={save} disabled={saving}
            className="rounded-xl px-3 py-1.5 text-[12px] font-semibold text-white"
            style={{ background: 'var(--blue)', cursor: 'pointer' }}>
            {saving ? '...' : 'Gem'}
          </button>
        </>
      ) : (
        <>
          <span className="flex-1 text-[14px]" style={{ color: saved ? 'var(--green)' : 'var(--t1)' }}>
            {saved && <Check size={13} className="inline mr-1" />}{value}
          </span>
          <button onClick={() => setEditing(true)}
            className="rounded-xl p-1.5"
            style={{ background: 'var(--border)', color: 'var(--t3)' }}>
            <Pencil size={13} />
          </button>
        </>
      )}
    </div>
  )
}
