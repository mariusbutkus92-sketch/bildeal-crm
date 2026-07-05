'use client'
import { useState, useEffect, useCallback } from 'react'
import { Plus, MapPin, Users, Calendar, X, ChevronDown } from 'lucide-react'
import BottomNav from '@/components/BottomNav'

interface Project {
  id: string
  company: string
  project_name: string
  location: string | null
  start_date: string | null
  workers_needed: number | null
  status: string
  notes: string | null
  created_at: string
}

const STATUSES = [
  { key: 'all', label: 'All' },
  { key: 'pitching', label: 'Pitching' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'ongoing', label: 'Ongoing' },
  { key: 'done', label: 'Done' },
]

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  pitching:  { bg: '#007AFF22', color: '#007AFF' },
  confirmed: { bg: '#FF950022', color: '#FF9500' },
  ongoing:   { bg: '#34C75922', color: '#34C759' },
  done:      { bg: '#8E8E9322', color: '#8E8E93' },
}

function formatDate(d: string | null) {
  if (!d) return null
  return new Date(d).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
}

export default function ProjectsClient() {
  const [projects, setProjects] = useState<Project[]>([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ company: '', project_name: '', location: '', start_date: '', workers_needed: '', status: 'pitching', notes: '' })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch('/api/projects')
      const j = await r.json()
      if (j.ok) setProjects(j.data)
      else setError(j.error)
    } catch { setError('Failed to load') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  async function createProject() {
    if (!form.company || !form.project_name) return
    setSaving(true)
    try {
      const r = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, workers_needed: form.workers_needed ? Number(form.workers_needed) : null })
      })
      const j = await r.json()
      if (j.ok) { setProjects(ps => [j.data, ...ps]); setShowNew(false); setForm({ company: '', project_name: '', location: '', start_date: '', workers_needed: '', status: 'pitching', notes: '' }) }
    } finally { setSaving(false) }
  }

  async function updateStatus(id: string, status: string) {
    setProjects(ps => ps.map(p => p.id === id ? { ...p, status } : p))
    await fetch('/api/projects', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
  }

  const filtered = filter === 'all' ? projects : projects.filter(p => p.status === filter)
  const counts = { pitching: projects.filter(p=>p.status==='pitching').length, confirmed: projects.filter(p=>p.status==='confirmed').length, ongoing: projects.filter(p=>p.status==='ongoing').length, done: projects.filter(p=>p.status==='done').length }

  const inputCls = "w-full rounded-xl px-3 py-2.5 text-[14px] outline-none"
  const inputSty = { background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--t1)' }

  return (
    <div className="flex flex-col min-h-screen md:pl-[220px]" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-14 pb-4">
        <h1 className="text-[28px] font-bold" style={{ color: 'var(--t1)' }}>Projects</h1>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-1.5 rounded-full px-4 py-2 text-[14px] font-semibold text-white" style={{ background: 'var(--blue)' }}>
          <Plus size={16} /><span>New</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2 px-5 mb-4">
        {[['Pitching', counts.pitching, '#007AFF'], ['Confirmed', counts.confirmed, '#FF9500'], ['Ongoing', counts.ongoing, '#34C759'], ['Done', counts.done, '#8E8E93']].map(([label, count, color]) => (
          <div key={label as string} className="rounded-xl p-3 text-center" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <p className="text-[20px] font-bold" style={{ color: color as string }}>{count as number}</p>
            <p className="text-[11px]" style={{ color: 'var(--t3)' }}>{label as string}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 px-5 mb-4 overflow-x-auto">
        {STATUSES.map(s => (
          <button key={s.key} onClick={() => setFilter(s.key)}
            className="shrink-0 rounded-full px-3 py-1.5 text-[13px] font-medium"
            style={{ background: filter === s.key ? 'var(--blue)' : 'var(--surface)', color: filter === s.key ? 'white' : 'var(--t2)', border: '1px solid var(--border)' }}>
            {s.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="px-5 pb-28 flex flex-col gap-3">
        {loading && <p className="text-center py-8" style={{ color: 'var(--t3)' }}>Loading...</p>}
        {error && <div className="rounded-xl p-4 text-center" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}><p style={{ color: 'var(--red)' }}>Table not set up yet.</p><p className="text-[13px] mt-1" style={{ color: 'var(--t3)' }}>Run the SQL in Supabase dashboard to create crm_projects.</p></div>}
        {!loading && !error && filtered.length === 0 && <div className="rounded-xl p-8 text-center" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}><p style={{ color: 'var(--t3)' }}>No projects yet. Tap + to add one.</p></div>}
        {filtered.map(p => {
          const sc = STATUS_COLORS[p.status] || STATUS_COLORS.pitching
          return (
            <div key={p.id} className="rounded-2xl px-4 py-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-[16px] truncate" style={{ color: 'var(--t1)' }}>{p.company}</p>
                  <p className="text-[14px] mt-0.5 truncate" style={{ color: 'var(--t2)' }}>{p.project_name}</p>
                </div>
                <select value={p.status} onChange={e => updateStatus(p.id, e.target.value)}
                  className="shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold cursor-pointer"
                  style={{ background: sc.bg, color: sc.color, border: 'none', outline: 'none' }}>
                  <option value="pitching">Pitching</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div className="flex flex-wrap gap-3 mt-3">
                {p.location && <span className="flex items-center gap-1 text-[12px]" style={{ color: 'var(--t3)' }}><MapPin size={11}/>{p.location}</span>}
                {p.workers_needed && <span className="flex items-center gap-1 text-[12px]" style={{ color: 'var(--t3)' }}><Users size={11}/>{p.workers_needed} workers</span>}
                {p.start_date && <span className="flex items-center gap-1 text-[12px]" style={{ color: 'var(--t3)' }}><Calendar size={11}/>{formatDate(p.start_date)}</span>}
              </div>
              {p.notes && <p className="mt-2 text-[13px] leading-relaxed" style={{ color: 'var(--t3)' }}>{p.notes}</p>}
            </div>
          )
        })}
      </div>

      {/* New project modal */}
      {showNew && (
        <div className="fixed inset-0 z-50 flex items-end" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={e => { if (e.target === e.currentTarget) setShowNew(false) }}>
          <div className="w-full rounded-t-3xl px-5 pt-5 pb-10 flex flex-col gap-3" style={{ background: 'var(--bg)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="flex items-center justify-between mb-1">
              <p className="text-[18px] font-bold" style={{ color: 'var(--t1)' }}>New Project</p>
              <button onClick={() => setShowNew(false)}><X size={20} style={{ color: 'var(--t3)' }}/></button>
            </div>
            <input className={inputCls} style={inputSty} placeholder="Company *" value={form.company} onChange={e => setForm(f=>({...f,company:e.target.value}))}/>
            <input className={inputCls} style={inputSty} placeholder="Project name *" value={form.project_name} onChange={e => setForm(f=>({...f,project_name:e.target.value}))}/>
            <input className={inputCls} style={inputSty} placeholder="Location" value={form.location} onChange={e => setForm(f=>({...f,location:e.target.value}))}/>
            <div className="flex gap-2">
              <input type="date" className={inputCls} style={inputSty} value={form.start_date} onChange={e => setForm(f=>({...f,start_date:e.target.value}))}/>
              <input type="number" className={inputCls} style={inputSty} placeholder="Workers" value={form.workers_needed} onChange={e => setForm(f=>({...f,workers_needed:e.target.value}))}/>
            </div>
            <select className={inputCls} style={inputSty} value={form.status} onChange={e => setForm(f=>({...f,status:e.target.value}))}>
              <option value="pitching">Pitching</option>
              <option value="confirmed">Confirmed</option>
              <option value="ongoing">Ongoing</option>
              <option value="done">Done</option>
            </select>
            <textarea className={inputCls} style={{...inputSty, resize:'none'}} rows={3} placeholder="Notes (optional)" value={form.notes} onChange={e => setForm(f=>({...f,notes:e.target.value}))}/>
            <button onClick={createProject} disabled={saving || !form.company || !form.project_name}
              className="w-full py-3 rounded-2xl text-[15px] font-semibold text-white"
              style={{ background: saving ? 'var(--border)' : 'var(--blue)' }}>
              {saving ? 'Saving...' : 'Add Project'}
            </button>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  )
}