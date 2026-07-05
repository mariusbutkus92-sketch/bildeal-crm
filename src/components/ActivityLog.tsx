import { Mail, MessageCircle, Edit, ArrowRight } from 'lucide-react'

interface Event {
  id: string
  event_type: string
  note: string | null
  created_at: string
}

const TYPE_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  email_sent:    { label: 'Email sent',    color: '#007AFF', icon: <Mail size={13} /> },
  replied:       { label: 'Replied',       color: '#34C759', icon: <MessageCircle size={13} /> },
  status_change: { label: 'Status change', color: '#FF9500', icon: <ArrowRight size={13} /> },
  note_added:    { label: 'Note added',    color: '#8E8E93', icon: <Edit size={13} /> },
}

function timeAgo(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (diff < 60) return 'Just now'
  if (diff < 3600) return Math.floor(diff / 60) + 'm ago'
  if (diff < 86400) return Math.floor(diff / 3600) + 'h ago'
  if (diff < 604800) return Math.floor(diff / 86400) + 'd ago'
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export default function ActivityLog({ events }: { events: Event[] }) {
  if (events.length === 0) {
    return (
      <div className="mx-4 mb-4 rounded-2xl px-4 py-5 text-center" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <p className="text-[13px]" style={{ color: 'var(--t3)' }}>No activity yet — send the first email to start the log.</p>
      </div>
    )
  }

  return (
    <div className="mx-4 mb-4 rounded-2xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
      <div className="px-4 py-3" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
        <span className="text-[13px] font-semibold" style={{ color: 'var(--t1)' }}>Activity</span>
        <span className="ml-2 text-[12px]" style={{ color: 'var(--t3)' }}>{events.length} events</span>
      </div>
      <div className="flex flex-col" style={{ background: 'var(--bg)' }}>
        {events.map((ev, i) => {
          const cfg = TYPE_CONFIG[ev.event_type] ?? { label: ev.event_type, color: '#8E8E93', icon: <Edit size={13} /> }
          return (
            <div key={ev.id} className="flex items-start gap-3 px-4 py-3"
              style={{ borderBottom: i < events.length - 1 ? '1px solid var(--border)' : undefined }}>
              <div className="flex h-6 w-6 flex-none items-center justify-center rounded-full mt-0.5"
                style={{ background: cfg.color + '20', color: cfg.color }}>
                {cfg.icon}
              </div>
              <div className="flex flex-1 flex-col gap-0.5 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium" style={{ color: 'var(--t1)' }}>{cfg.label}</span>
                  <span className="text-[11px] flex-none" style={{ color: 'var(--t3)' }}>{timeAgo(ev.created_at)}</span>
                </div>
                {ev.note && <span className="text-[12px]" style={{ color: 'var(--t2)' }}>{ev.note}</span>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}