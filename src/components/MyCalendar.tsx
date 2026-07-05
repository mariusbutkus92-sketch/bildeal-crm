'use client'
import { useEffect, useState } from 'react'
import { Calendar, MapPin, Users, ExternalLink, ChevronDown } from 'lucide-react'
import { useLang } from '@/contexts/LangContext'

interface AgendaEvent {
  title: string
  description: string
  location: string
  htmlLink: string
  start: string
  end: string
  attendees: number
  attendeeEmails: string[]
}

function formatTime(iso: string): string {
  if (!iso.includes('T')) return ''
  return new Date(iso).toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' })
}

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

export default function MyCalendar() {
  const { lang } = useLang()
  const dk = lang === 'da'
  const [range, setRange] = useState<'day' | 'week'>('day')
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(true)
  const [events, setEvents] = useState<AgendaEvent[]>([])
  const [expanded, setExpanded] = useState<number | null>(null)

  useEffect(() => {
    setLoading(true)
    fetch('/api/calendar/agenda?range=' + range)
      .then(res => res.json())
      .then(data => {
        setConnected(data.connected !== false)
        setEvents(data.events || [])
      })
      .catch(() => setConnected(false))
      .finally(() => setLoading(false))
  }, [range])

  return (
    <section className="px-5 pt-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[12px] font-semibold uppercase tracking-wide" style={{ color: 'var(--t3)' }}>
          {range === 'day' ? (dk ? 'I dag' : 'My Day') : (dk ? 'Denne uge' : 'My Week')}
        </p>
        <div className="flex gap-1 rounded-full p-0.5" style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
          {(['day', 'week'] as const).map(r => (
            <button key={r} onClick={() => setRange(r)}
              className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
              style={{ background: range === r ? 'var(--blue)' : 'transparent', color: range === r ? '#fff' : 'var(--t3)' }}>
              {r === 'day' ? (dk ? 'Dag' : 'Day') : (dk ? 'Uge' : 'Week')}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-2xl px-4 py-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        {loading ? (
          <p className="text-[13px]" style={{ color: 'var(--t3)' }}>{dk ? 'Indlæser...' : 'Loading...'}</p>
        ) : !connected ? (
          <p className="text-[13px]" style={{ color: 'var(--t3)' }}>
            {dk ? 'Forbind Google Kalender under ' : 'Connect Google Calendar in '}
            <a href="/settings" className="font-semibold" style={{ color: 'var(--blue)' }}>{dk ? 'Indstillinger' : 'Settings'}</a>
          </p>
        ) : events.length === 0 ? (
          <p className="text-[13px]" style={{ color: 'var(--t3)' }}>{range === 'day' ? (dk ? 'Ingen begivenheder i dag' : 'No events today') : (dk ? 'Ingen begivenheder denne uge' : 'No events this week')}</p>
        ) : (
          <div className="flex flex-col gap-1">
            {events.map((ev, i) => (
              <div key={i} className="rounded-xl" style={{ background: expanded === i ? 'var(--bg)' : 'transparent' }}>
                <button onClick={() => setExpanded(expanded === i ? null : i)}
                  className="flex w-full items-center gap-2 px-2 py-2 text-left">
                  <Calendar size={13} style={{ color: 'var(--blue)' }} />
                  <span className="w-11 shrink-0 text-[13px] font-semibold" style={{ color: 'var(--t1)' }}>{formatTime(ev.start)}</span>
                  {range === 'week' && (
                    <span className="shrink-0 text-[11px]" style={{ color: 'var(--t3)' }}>{formatDay(ev.start)}</span>
                  )}
                  <span className="flex-1 truncate text-[13px]" style={{ color: 'var(--t2)' }}>{ev.title}</span>
                  <ChevronDown size={14} style={{ color: 'var(--t3)', transform: expanded === i ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                </button>
                {expanded === i && (
                  <div className="flex flex-col gap-1.5 px-2 pb-3 pl-9">
                    <p className="text-[12px]" style={{ color: 'var(--t3)' }}>
                      {formatTime(ev.start)} – {formatTime(ev.end)}
                    </p>
                    {ev.location && (
                      <div className="flex items-center gap-1.5">
                        <MapPin size={12} style={{ color: 'var(--t3)' }} />
                        <span className="text-[12px]" style={{ color: 'var(--t2)' }}>{ev.location}</span>
                      </div>
                    )}
                    {ev.attendees > 0 && (
                      <div className="flex items-center gap-1.5">
                        <Users size={12} style={{ color: 'var(--t3)' }} />
                        <span className="text-[12px]" style={{ color: 'var(--t2)' }}>{ev.attendees} {dk ? 'deltagere' : 'attendees'}</span>
                      </div>
                    )}
                    {ev.description && (
                      <p className="text-[12px] leading-relaxed" style={{ color: 'var(--t2)' }}>{ev.description}</p>
                    )}
                    {ev.htmlLink && (
                      <a href={ev.htmlLink} target="_blank" rel="noopener noreferrer"
                        className="mt-0.5 flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: 'var(--blue)' }}>
                        <ExternalLink size={12} />{dk ? 'Åbn i kalender' : 'Open in Calendar'}
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
