'use client'

import { useState, useCallback, useRef, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import BottomNav from '@/components/BottomNav'
import PriorityBadge from '@/components/PriorityBadge'
import { applyPipelineFilter, PipelineFilterKey } from '@/lib/pipeline-filters'
import { Plus, X, Check, Info, Upload } from 'lucide-react'

const STAGES = [
  { key: 'Lead',      label: 'New Lead',      color: '#8E8E93' },
  { key: 'Contacted', label: 'Contacted',     color: '#007AFF' },
  { key: 'FU1 Sent',  label: 'Follow Up 1',   color: '#FF9500' },
  { key: 'FU2 Sent',  label: 'Follow Up 2',   color: '#FF6B00' },
  { key: 'FU3 Sent',  label: 'Follow Up 3',   color: '#FF3B30' },
  { key: 'Replied',   label: 'Replied',        color: '#34C759' },
  { key: 'Meeting',   label: 'Meeting',        color: '#5856D6' },
  { key: 'Won',       label: 'Won',            color: '#30D158' },
  { key: 'Lost',      label: 'Lost',           color: '#636366' },
]

const FILTERS = [
  { key: 'all',     label: 'All' },
  { key: 'rt',      label: 'Round Table' },
  { key: 'recruit', label: 'Byggefakta' },
  { key: 'cold',    label: 'Cold (FU2+)' },
]

interface Contact {
  id: string
  company: string
  contact_name: string | null
  contact_role: string | null
  status: string | null
  ai_score: number | null
  rt_member: boolean | null
  source: string | null
  contacted_at: string | null
  fu1_sent_at: string | null
  fu2_sent_at: string | null
  fu3_sent_at: string | null
  created_at: string | null
}

interface Props { contacts: Contact[] }

const filterLabels: Record<string, string> = {
  new: 'New Found',
  'emails-due': 'Emails to Send',
  'followups-due': 'Follow-ups Due',
  replied: 'Replied',
  meetings: 'Meetings',
  'new-week': 'New This Week',
  'contacted-week': 'Contacted This Week',
  'followups-sent-week': 'Follow-ups Sent This Week',
  'replied-week': 'Replied This Week',
}

function StatusPicker({ contact, onClose, onMoved }: {
  contact: Contact
  onClose: () => void
  onMoved: (id: string, status: string) => void
}) {
  const [loading, setLoading] = useState(false)
  async function move(status: string) {
    setLoading(true)
    const res = await fetch('/api/move-status', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: contact.id, status }),
    })
    if (res.ok) { onMoved(contact.id, status); onClose() }
    setLoading(false)
  }
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div className="w-full max-w-[480px] rounded-t-3xl p-4 pb-8" style={{ background: 'var(--bg)' }} onClick={e => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[15px] font-semibold" style={{ color: 'var(--t1)' }}>Move: {contact.company}</span>
          <button onClick={onClose}><X size={20} style={{ color: 'var(--t3)' }} /></button>
        </div>
        <div className="flex flex-col gap-2">
          {STAGES.map(s => (
            <button key={s.key} disabled={loading || s.key === (contact.status ?? 'Lead')} onClick={() => move(s.key)}
              className="flex items-center justify-between rounded-2xl px-4 py-3.5"
              style={{
                background: 'var(--surface)',
                border: s.key === (contact.status ?? 'Lead') ? '2px solid ' + s.color : '1px solid var(--border)',
                opacity: s.key === (contact.status ?? 'Lead') ? 0.5 : 1,
              }}>
              <div className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
                <span className="text-[15px] font-medium" style={{ color: 'var(--t1)' }}>{s.label}</span>
              </div>
              {s.key === (contact.status ?? 'Lead') && <Check size={16} style={{ color: s.color }} />}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function NewContactModal({ onClose, onCreated }: {
  onClose: () => void
  onCreated: (c: Contact) => void
}) {
  const [form, setForm] = useState({ company: '', contact_name: '', contact_role: '', email: '', phone: '', source: 'Manual', rt_member: false })
  const [cvr, setCvr] = useState('')
  const [cvrLoading, setCvrLoading] = useState(false)
  const [cvrHint, setCvrHint] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const set = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }))

  async function lookupCvr() {
    if (cvr.replace(/\D/g, '').length !== 8) { setCvrHint('Enter 8-digit CVR'); return }
    setCvrLoading(true); setCvrHint('')
    try {
      const r = await fetch('/api/cvr-lookup?cvr=' + cvr.replace(/\D/g, ''))
      const data = await r.json()
      if (r.ok) {
        setForm(f => ({ ...f, company: data.name || f.company, phone: data.phone || f.phone, email: data.email || f.email }))
        setCvrHint('✓ ' + data.name + (data.employees ? ' · ' + data.employees + ' ansatte' : '') + (data.industry ? ' · ' + data.industry : ''))
      } else { setCvrHint('CVR not found') }
    } catch { setCvrHint('Lookup failed') }
    setCvrLoading(false)
  }

  async function save() {
    if (!form.company.trim()) { setError('Company name is required'); return }
    setSaving(true); setError('')
    try {
      const res = await fetch('/api/create-contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, cvr: cvr.replace(/\D/g, '') || null }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.contact) { onCreated(data.contact); onClose() }
      else { setError(data.error || 'Server error ' + res.status) }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Network error')
    } finally { setSaving(false) }
  }

  const field = (label: string, key: string, placeholder = '') => (
    <div className="flex flex-col gap-1.5">
      <label className="text-[12px] font-semibold uppercase tracking-wide" style={{ color: 'var(--t3)' }}>{label}</label>
      <input className="rounded-xl px-3 py-2.5 text-[15px] outline-none"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--t1)' }}
        value={form[key as keyof typeof form] as string} placeholder={placeholder}
        onChange={e => set(key, e.target.value)} />
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div className="w-full max-w-[480px] rounded-t-3xl p-4 pb-8" style={{ background: 'var(--bg)' }} onClick={e => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <span className="text-[17px] font-bold" style={{ color: 'var(--t1)' }}>New Lead</span>
          <button onClick={onClose}><X size={20} style={{ color: 'var(--t3)' }} /></button>
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold uppercase tracking-wide" style={{ color: 'var(--t3)' }}>CVR (optional)</label>
            <div className="flex gap-2">
              <input className="flex-1 rounded-xl px-3 py-2.5 text-[15px] outline-none"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--t1)' }}
                value={cvr} placeholder="e.g. 24257797"
                onChange={e => setCvr(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && lookupCvr()} />
              <button onClick={lookupCvr} disabled={cvrLoading}
                className="rounded-xl px-3 py-2.5 text-[13px] font-semibold"
                style={{ background: 'var(--blue)', color: '#fff', opacity: cvrLoading ? 0.6 : 1, minWidth: 64 }}>
                {cvrLoading ? '...' : 'Lookup'}
              </button>
            </div>
            {cvrHint && <p className="text-[12px]" style={{ color: cvrHint.startsWith('✓') ? 'var(--green)' : 'var(--red)' }}>{cvrHint}</p>}
          </div>
          {field('Company *', 'company', 'e.g. NCC Danmark')}
          {field('Contact', 'contact_name', 'e.g. Lars Jensen')}
          {field('Role', 'contact_role', 'e.g. Project Manager')}
          {field('Email', 'email', 'lars@company.dk')}
          {field('Phone', 'phone', '+45 ...')}
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold uppercase tracking-wide" style={{ color: 'var(--t3)' }}>Source</label>
            <select className="rounded-xl px-3 py-2.5 text-[15px] outline-none"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--t1)' }}
              value={form.source} onChange={e => set('source', e.target.value)}>
              <option>Manual</option>
              <option>Byggefakta</option>
              <option>Round Table</option>
              <option>LinkedIn</option>
              <option>Referral</option>
            </select>
          </div>
          <label className="flex cursor-pointer items-center gap-2.5">
            <input type="checkbox" checked={form.rt_member} onChange={e => set('rt_member', e.target.checked)} className="h-4 w-4 rounded" />
            <span className="text-[14px]" style={{ color: 'var(--t1)' }}>Round Table member</span>
          </label>
          {error && (
            <p className="rounded-xl px-3 py-2 text-[13px]" style={{ background: '#FF3B3018', color: 'var(--red)' }}>{error}</p>
          )}
          <button onClick={save} disabled={saving}
            className="mt-1 w-full rounded-2xl py-3.5 text-[15px] font-semibold text-white"
            style={{ background: 'var(--blue)', opacity: saving ? 0.6 : 1 }}>
            {saving ? 'Creating...' : 'Create Lead'}
          </button>
        </div>
      </div>
    </div>
  )
}

function PipelineClientInner({ contacts: initial }: Props) {
  const searchParams = useSearchParams()
  const [contacts, setContacts] = useState(() =>
    initial.filter((c, i, a) => a.findIndex(x => x.id === c.id) === i)
  )
  const [picking, setPicking] = useState<Contact | null>(null)
  const [creating, setCreating] = useState(false)
  const [activeFilter, setActiveFilter] = useState('all')
  const [showLegend, setShowLegend] = useState(false)
  const [urlFilter, setUrlFilter] = useState<string | null>(searchParams.get('filter'))

  const [dragId, setDragId] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState<string | null>(null)
  const dragContact = contacts.find(c => c.id === dragId)

  const csvRef = useRef<HTMLInputElement>(null)
  const [importing, setImporting] = useState(false)
  const [importMsg, setImportMsg] = useState('')

  const onMoved = useCallback((id: string, status: string) => {
    setContacts(cs => cs.map(c => c.id === id ? { ...c, status } : c))
  }, [])
  const onCreated = useCallback((c: Contact) => {
    setContacts(cs => [c, ...cs])
  }, [])

  async function handleDrop(stageKey: string) {
    if (!dragId || !dragContact || (dragContact.status ?? 'Lead') === stageKey) {
      setDragOver(null); setDragId(null); return
    }
    onMoved(dragId, stageKey)
    const id = dragId
    setDragOver(null); setDragId(null)
    await fetch('/api/move-status', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: stageKey }),
    })
  }

  async function handleCsvImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true); setImportMsg('')
    const text = await file.text()
    const lines = text.trim().split('\n').filter(Boolean)
    if (lines.length < 2) { setImportMsg('CSV must have a header row and data rows'); setImporting(false); return }

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, '').toLowerCase())
    const colIdx = (aliases: string[]) => headers.findIndex(h => aliases.includes(h))

    const rows = lines.slice(1).map(line => {
      const vals = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''))
      return {
        company: vals[colIdx(['company', 'virksomhed', 'firma', 'name', 'navn'])] || '',
        contact_name: vals[colIdx(['contact', 'contact_name', 'kontakt', 'person'])] || null,
        email: vals[colIdx(['email', 'e-mail', 'mail'])] || null,
        phone: vals[colIdx(['phone', 'telefon', 'tlf', 'mobil'])] || null,
        source: vals[colIdx(['source', 'kilde'])] || 'Manual',
      }
    }).filter(r => r.company)

    if (!rows.length) { setImportMsg('No valid rows — column "company" or "virksomhed" required'); setImporting(false); return }

    let created = 0, skipped = 0
    for (const row of rows) {
      const res = await fetch('/api/create-contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...row, rt_member: false }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.contact) { onCreated(data.contact); created++ }
      else skipped++
    }
    setImportMsg(`✓ Imported ${created}${skipped ? ', ' + skipped + ' skipped' : ''}`)
    setImporting(false)
    e.target.value = ''
  }

  let filtered = contacts.filter(c => {
    if (activeFilter === 'rt') return c.rt_member === true
    if (activeFilter === 'recruit') return c.source === 'Byggefakta'
    if (activeFilter === 'cold') return c.status === 'FU2 Sent' || c.status === 'FU3 Sent'
    return true
  })
  // Exclude Archived from pipeline (rejection fix #5 — consolidated here)
  filtered = filtered.filter(c => c.status !== 'Archived')
  if (urlFilter && ['new', 'emails-due', 'followups-due', 'replied', 'meetings'].includes(urlFilter)) {
    filtered = applyPipelineFilter(filtered, urlFilter as PipelineFilterKey)
  }
  const byStage = STAGES.reduce((acc, s) => {
    acc[s.key] = filtered.filter(c => (c.status ?? 'Lead') === s.key)
    return acc
  }, {} as Record<string, Contact[]>)

  const nonArchived = contacts.filter(c => c.status !== 'Archived')
  const totalActive = nonArchived.filter(c => c.status !== 'Lead').length
  const repliedCount = nonArchived.filter(c => c.status === 'Replied').length

  return (
    <div className="flex h-screen flex-col md:pl-[220px]" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <div className="flex items-end justify-between px-4 pb-3 pt-12 md:pt-6">
        <div>
          <h1 className="text-[28px] font-bold" style={{ color: 'var(--t1)' }}>Pipeline</h1>
          <div className="mt-1 flex gap-4">
            <span className="text-[13px]" style={{ color: 'var(--t3)' }}>{nonArchived.length} contacts</span>
            <span className="text-[13px]" style={{ color: 'var(--t3)' }}>{totalActive} active</span>
            {repliedCount > 0 && <span className="text-[13px] font-semibold" style={{ color: 'var(--green)' }}>{repliedCount} replied</span>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowLegend(v => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <Info size={16} style={{ color: 'var(--t2)' }} />
          </button>
          <input ref={csvRef} type="file" accept=".csv" className="hidden" onChange={handleCsvImport} />
          <button onClick={() => { setImportMsg(''); csvRef.current?.click() }} disabled={importing}
            className="flex h-9 w-9 items-center justify-center rounded-full"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', opacity: importing ? 0.6 : 1 }}
            title="Import CSV">
            <Upload size={15} style={{ color: 'var(--t2)' }} />
          </button>
          <button onClick={() => setCreating(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full"
            style={{ background: 'var(--blue)', boxShadow: '0 2px 8px rgba(0,122,255,0.35)' }}>
            <Plus size={20} color="white" />
          </button>
        </div>
      </div>

      {importMsg && (
        <div className="mx-4 mb-1 rounded-xl px-3 py-2 text-[13px]"
          style={{ background: importMsg.startsWith('✓') ? '#34C75918' : '#FF3B3018', color: importMsg.startsWith('✓') ? 'var(--green)' : 'var(--red)' }}>
          {importMsg}
        </div>
      )}

      {showLegend && (
        <div className="mx-4 mb-2 rounded-2xl p-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t3)' }}>Status colours</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {STAGES.map(s => (
              <div key={s.key} className="flex items-center gap-1.5">
                <span className="h-2 w-2 flex-none rounded-full" style={{ background: s.color }} />
                <span className="text-[12px]" style={{ color: 'var(--t2)' }}>{s.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px]" style={{ color: 'var(--t3)' }}>Drag cards between columns · Upload CSV to bulk import</p>
        </div>
      )}

      {urlFilter && (
        <div className="mx-4 mb-2 flex items-center gap-2">
          <span className="rounded-full px-3 py-1 text-[13px] font-medium"
            style={{ background: 'var(--blue)', color: '#fff' }}>
            Filtered: {filterLabels[urlFilter] ?? urlFilter}
            <button onClick={() => { setUrlFilter(null); window.history.replaceState({}, '', '/pipeline') }}
              className="ml-1.5 text-white/80 hover:text-white">✕</button>
          </span>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto px-4 pb-2" style={{ scrollbarWidth: 'none' }}>
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setActiveFilter(f.key)}
            className="flex-none rounded-full px-3.5 py-1.5 text-[13px] font-medium"
            style={{
              background: activeFilter === f.key ? 'var(--blue)' : 'var(--surface)',
              color: activeFilter === f.key ? '#fff' : 'var(--t2)',
              border: activeFilter === f.key ? 'none' : '1px solid var(--border)',
            }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Kanban board */}
      <div className="flex-1 overflow-y-hidden">
        <div className="flex h-full gap-3 overflow-x-auto px-4 pb-24 md:pb-6"
          style={{ scrollSnapType: 'x mandatory', scrollbarWidth: 'thin' }}>
          {STAGES.map(stage => {
            const isOver = dragOver === stage.key && !!dragContact && (dragContact.status ?? 'Lead') !== stage.key
            return (
              <div key={stage.key}
                className="flex h-full flex-none flex-col rounded-2xl"
                style={{
                  width: 'clamp(260px, 20vw, 310px)',
                  background: isOver ? stage.color + '10' : 'var(--surface)',
                  border: isOver ? '2px solid ' + stage.color : '1px solid var(--border)',
                  scrollSnapAlign: 'start',
                  transition: 'border-color 0.1s, background 0.1s',
                }}
                onDragOver={e => { e.preventDefault(); setDragOver(stage.key) }}
                onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(null) }}
                onDrop={e => { e.preventDefault(); handleDrop(stage.key) }}>

                <div className="flex items-center justify-between px-3 py-3"
                  style={{ borderBottom: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 flex-none rounded-full" style={{ background: stage.color }} />
                    <span className="text-[13px] font-semibold" style={{ color: 'var(--t1)' }}>{stage.label}</span>
                  </div>
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold"
                    style={{ background: stage.color + '22', color: stage.color }}>
                    {byStage[stage.key].length}
                  </span>
                </div>

                <div className="flex flex-col gap-2 overflow-y-auto p-2">
                  {byStage[stage.key].map(c => (
                    <div key={c.id}
                      draggable
                      onDragStart={() => setDragId(c.id)}
                      onDragEnd={() => { setDragId(null); setDragOver(null) }}
                      className="flex flex-col gap-0.5 rounded-xl p-3"
                      style={{
                        background: 'var(--bg)',
                        border: '1px solid var(--border)',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                        cursor: 'grab',
                        opacity: dragId === c.id ? 0.35 : 1,
                        transition: 'opacity 0.1s',
                      }}>
                      <div className="flex items-start justify-between gap-1">
                        <Link href={'/contact/' + c.id} className="min-w-0 flex-1"
                          onClick={e => { if (dragId) e.preventDefault() }}>
                          <p className="truncate text-[14px] font-semibold leading-snug" style={{ color: 'var(--t1)' }}>{c.company}</p>
                          {c.contact_name && (
                            <p className="mt-0.5 truncate text-[12px]" style={{ color: 'var(--t3)' }}>
                              {c.contact_name}{c.contact_role ? ' · ' + c.contact_role : ''}
                            </p>
                          )}
                        </Link>
                        <button onClick={() => setPicking(c)}
                          className="flex-none rounded-lg px-2 py-1 text-[12px] font-medium"
                          style={{ color: 'var(--blue)', border: '1px solid var(--border)' }}>
                          Move
                        </button>
                      </div>
                      {(c.ai_score != null && c.ai_score > 0 || c.rt_member || c.source === 'Byggefakta') && (
                        <div className="mt-1 flex items-center gap-1.5">
                          <PriorityBadge score={c.ai_score} />
                          {c.rt_member && (
                            <span className="inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold"
                              style={{ background: '#FF950020', color: '#FF9500' }}>RT</span>
                          )}
                          {c.source === 'Byggefakta' && (
                            <span className="inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold"
                              style={{ background: '#007AFF20', color: '#007AFF' }}>BF</span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  {byStage[stage.key].length === 0 && (
                    <div className="mx-1 my-4 rounded-xl py-8 text-center"
                      style={{ border: isOver ? '2px dashed ' + stage.color : '2px dashed var(--border)' }}>
                      <p className="text-[12px]" style={{ color: isOver ? stage.color : 'var(--t3)' }}>
                        {isOver ? 'Drop here' : 'Empty'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {picking && <StatusPicker contact={picking} onClose={() => setPicking(null)} onMoved={onMoved} />}
      {creating && <NewContactModal onClose={() => setCreating(false)} onCreated={onCreated} />}
      <BottomNav />
    </div>
  )
}

export default function PipelineClient(props: Props) {
  return (
    <Suspense>
      <PipelineClientInner {...props} />
    </Suspense>
  )
}
