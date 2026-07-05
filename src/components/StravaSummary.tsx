'use client'
import { useEffect, useState } from 'react'
import { Bike, ChevronDown } from 'lucide-react'

interface Activity {
  name: string
  type: string
  distanceKm: number
  durationMin: number
  date: string
}

interface Data {
  connected: boolean
  recent?: Activity[]
  weeklyDistanceKm?: number
  weeklyCount?: number
}

const TYPE_ICON: Record<string, string> = {
  Ride: '🚴', VirtualRide: '🚴', GravelRide: '🚴', MountainBikeRide: '🚵',
  Run: '🏃', TrailRun: '🏃',
  Padel: '🎾', Tennis: '🎾',
  Motorcycle: '🏍️', MotorcycleRide: '🏍️',
  Swim: '🏊', Walk: '🚶', Hike: '🥾',
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

export default function StravaSummary() {
  const [data, setData] = useState<Data | null>(null)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    fetch('/api/strava/summary')
      .then(res => res.json())
      .then(setData)
      .catch(() => setData({ connected: false }))
  }, [])

  if (!data) return null

  if (!data.connected) {
    return (
      <div className="mx-4 mt-3 rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <span className="text-[13px]" style={{ color: 'var(--t3)' }}>
          Connect Strava in Settings to see your activity
        </span>
      </div>
    )
  }

  const recent = data.recent || []

  return (
    <div className="mx-4 mt-3 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4">
        <div className="mb-2 flex items-center gap-2">
          <Bike size={15} style={{ color: '#FC4C02' }} />
          <span className="text-[13px] font-semibold" style={{ color: 'var(--t1)' }}>Strava</span>
        </div>
        <div className="flex gap-4">
          <div>
            <p className="text-[22px] font-bold" style={{ color: 'var(--t1)' }}>{data.weeklyDistanceKm ?? 0} km</p>
            <p className="text-[11px]" style={{ color: 'var(--t3)' }}>This week</p>
          </div>
          <div>
            <p className="text-[22px] font-bold" style={{ color: 'var(--t1)' }}>{data.weeklyCount ?? 0}</p>
            <p className="text-[11px]" style={{ color: 'var(--t3)' }}>Activities</p>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-center gap-1">
          <span className="text-[11px]" style={{ color: 'var(--t3)' }}>{expanded ? 'Less' : 'Recent activities'}</span>
          <ChevronDown size={13} style={{ color: 'var(--t3)', transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
        </div>
      </button>

      {expanded && (
        <div className="border-t px-4 pb-3 pt-2" style={{ borderColor: 'var(--border)' }}>
          {recent.length === 0 ? (
            <p className="py-2 text-[13px]" style={{ color: 'var(--t3)' }}>No recent activities</p>
          ) : (
            recent.map((a, i) => (
              <div key={i} className="flex items-center gap-2 py-1.5">
                <span className="text-[15px]">{TYPE_ICON[a.type] ?? '🏅'}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium" style={{ color: 'var(--t1)' }}>{a.name}</p>
                  <p className="text-[11px]" style={{ color: 'var(--t3)' }}>{formatDate(a.date)} · {a.distanceKm} km · {a.durationMin} min</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
