'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { useLang } from '@/contexts/LangContext'

interface ActionCardsProps {
  newFound: number
  emailsToSend: number
  followUpsDue: number
  replied: number
  meetings: number
}

const MOTIVATIONAL = {
  en: [
    'Kill the day 💪',
    "Let's go make it happen 🚀",
    'New day, new leads — go get them',
    'Time to close some deals today',
    'Show up and win the day',
    'One good call away from a great day',
  ],
  da: [
    'Kør på 💪',
    'Lad os få det gjort 🚀',
    'Ny dag, nye leads — kør derud',
    'Tid til at lukke nogle aftaler i dag',
    'Mød op og vind dagen',
    'Ét godt opkald fra en god dag',
  ],
}

function pickMessage(dk: boolean): string {
  const list = dk ? MOTIVATIONAL.da : MOTIVATIONAL.en
  const dayIndex = Math.floor(Date.now() / 86400000)
  return list[dayIndex % list.length]
}

const WEATHER_ICON: Record<number, string> = {
  0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
  45: '🌫️', 48: '🌫️',
  51: '🌦️', 53: '🌦️', 55: '🌦️',
  61: '🌧️', 63: '🌧️', 65: '🌧️',
  71: '❄️', 73: '❄️', 75: '❄️',
  80: '🌦️', 81: '🌧️', 82: '⛈️',
  95: '⛈️', 96: '⛈️', 99: '⛈️',
}

const CITIES = [
  { name: 'Vilnius', lat: 54.6872, lon: 25.2797 },
  { name: 'Tauragė', lat: 55.25, lon: 22.2833 },
  { name: 'Aarhus', lat: 56.1629, lon: 10.2039 },
]

function Weather() {
  const [readings, setReadings] = useState<{ name: string; temp: number; code: number }[]>([])

  useEffect(() => {
    Promise.all(
      CITIES.map(c =>
        fetch('https://api.open-meteo.com/v1/forecast?latitude=' + c.lat + '&longitude=' + c.lon + '&current=temperature_2m,weather_code&timezone=auto')
          .then(res => res.json())
          .then(data => ({ name: c.name, temp: data.current?.temperature_2m, code: data.current?.weather_code }))
          .catch(() => null)
      )
    ).then(results => setReadings(results.filter(Boolean) as { name: string; temp: number; code: number }[]))
  }, [])

  if (readings.length === 0) return null

  return (
    <div className="flex flex-col items-end gap-0.5">
      {readings.map(r => (
        <span key={r.name} className="text-[12px]" style={{ color: 'var(--t3)' }}>
          {WEATHER_ICON[r.code] ?? '🌡️'} {Math.round(r.temp)}°C · {r.name}
        </span>
      ))}
    </div>
  )
}

export default function ActionCards({ newFound, emailsToSend, followUpsDue, replied, meetings }: ActionCardsProps) {
  const { lang } = useLang()
  const dk = lang === 'da'

  const cards = [
    { icon: '🔥', label: dk ? 'Nye fundet' : 'New Found', count: newFound, filter: 'new', alwaysShow: true },
    { icon: '📧', label: dk ? 'Emails at sende' : 'Emails to Send', count: emailsToSend, filter: 'emails-due', alwaysShow: true },
    { icon: '👀', label: dk ? 'Opfølgninger' : 'Follow-ups Due', count: followUpsDue, filter: 'followups-due', alwaysShow: false },
    { icon: '💬', label: dk ? 'Svaret' : 'Replied', count: replied, filter: 'replied', alwaysShow: false },
    { icon: '📅', label: dk ? 'Møder' : 'Meetings', count: meetings, filter: 'meetings', alwaysShow: false },
  ]

  return (
    <div className="px-4 pb-2">
      <div className="mb-3 flex items-start justify-between">
        <p className="text-[16px] font-semibold" style={{ color: 'var(--t1)' }}>{pickMessage(dk)}</p>
        <Weather />
      </div>
      <div className="flex flex-col gap-2.5">
        {cards.filter(c => c.count > 0 || c.alwaysShow).map(c => (
          <Link key={c.label} href={'/pipeline?filter=' + c.filter}
            className="flex items-center gap-3 rounded-2xl px-4 py-3.5"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <span className="text-[20px]">{c.icon}</span>
            <span className="flex-1 text-[15px] font-medium" style={{ color: 'var(--t1)' }}>{c.label}</span>
            <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full px-2 text-[13px] font-bold text-white"
              style={{ background: 'var(--blue)' }}>
              {c.count}
            </span>
            <ChevronRight size={16} style={{ color: 'var(--t3)' }} />
          </Link>
        ))}
      </div>
    </div>
  )
}
