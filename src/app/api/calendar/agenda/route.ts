export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { getGoogleAccessToken } from '@/lib/google'

export async function GET(req: Request) {
  const range = new URL(req.url).searchParams.get('range') || 'day'

  const accessToken = await getGoogleAccessToken()
  if (!accessToken) return NextResponse.json({ ok: false, connected: false })

  const timeMin = new Date()
  timeMin.setHours(0, 0, 0, 0)
  const timeMax = new Date(timeMin)
  if (range === 'week') timeMax.setDate(timeMax.getDate() + 7)
  else timeMax.setHours(23, 59, 59, 999)

  const params = new URLSearchParams({
    timeMin: timeMin.toISOString(),
    timeMax: timeMax.toISOString(),
    singleEvents: 'true',
    orderBy: 'startTime',
  })

  const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?' + params.toString(), {
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  const data = await res.json()
  if (!res.ok) return NextResponse.json({ ok: false, connected: true, error: data.error?.message || 'Failed to fetch events' }, { status: 502 })

  const events = (data.items || []).map((item: { summary?: string; description?: string; location?: string; htmlLink?: string; start?: { dateTime?: string; date?: string }; end?: { dateTime?: string; date?: string }; attendees?: { email?: string }[] }) => ({
    title: item.summary || '(No title)',
    description: item.description || '',
    location: item.location || '',
    htmlLink: item.htmlLink || '',
    start: item.start?.dateTime || item.start?.date,
    end: item.end?.dateTime || item.end?.date,
    attendees: item.attendees?.length || 0,
    attendeeEmails: (item.attendees || []).map(a => a.email).filter(Boolean),
  }))

  return NextResponse.json({ ok: true, connected: true, events })
}
