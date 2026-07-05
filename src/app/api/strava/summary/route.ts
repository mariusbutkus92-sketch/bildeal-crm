export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { getStravaAccessToken } from '@/lib/strava'

interface StravaActivity {
  name: string
  type: string
  sport_type: string
  distance: number
  moving_time: number
  start_date_local: string
}

export async function GET() {
  const token = await getStravaAccessToken()
  if (!token) return NextResponse.json({ connected: false })

  try {
    const res = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=5', {
      headers: { Authorization: 'Bearer ' + token },
      cache: 'no-store',
    })
    if (!res.ok) return NextResponse.json({ connected: true, error: 'Failed to fetch activities' }, { status: 502 })

    const activities: StravaActivity[] = await res.json()
    const recent = activities.map(a => ({
      name: a.name,
      type: a.sport_type || a.type,
      distanceKm: Math.round((a.distance / 1000) * 10) / 10,
      durationMin: Math.round(a.moving_time / 60),
      date: a.start_date_local,
    }))

    const weekAgo = Date.now() - 7 * 86400000
    const thisWeek = activities.filter(a => new Date(a.start_date_local).getTime() >= weekAgo)
    const weeklyDistanceKm = Math.round(thisWeek.reduce((sum, a) => sum + a.distance, 0) / 100) / 10

    return NextResponse.json({ connected: true, recent, weeklyDistanceKm, weeklyCount: thisWeek.length })
  } catch (e) {
    return NextResponse.json({ connected: true, error: String(e) }, { status: 502 })
  }
}
