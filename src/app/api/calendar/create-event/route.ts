export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { getGoogleAccessToken } from '@/lib/google'
import { supabase } from '@/lib/supabase'

export async function POST(req: Request) {
  try {
    const { title, description, startTime, durationMinutes, contactId } = await req.json()
    if (!title || !startTime || !durationMinutes) {
      return NextResponse.json({ ok: false, error: 'missing title, startTime, or durationMinutes' }, { status: 400 })
    }

    const accessToken = await getGoogleAccessToken()
    if (!accessToken) {
      return NextResponse.json({ ok: false, error: 'Google Calendar not connected. Connect in Settings first.' }, { status: 400 })
    }

    const endTime = new Date(new Date(startTime).getTime() + durationMinutes * 60000).toISOString()

    const eventRes = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + accessToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        summary: title,
        description,
        start: { dateTime: startTime, timeZone: 'Europe/Copenhagen' },
        end: { dateTime: endTime, timeZone: 'Europe/Copenhagen' },
      }),
    })
    const event = await eventRes.json()
    if (!eventRes.ok) {
      return NextResponse.json({ ok: false, error: event.error?.message || 'Failed to create calendar event' }, { status: 502 })
    }

    if (contactId) {
      await supabase.from('contact_events').insert({
        contact_id: contactId,
        event_type: 'meeting_scheduled',
        note: 'Meeting scheduled: ' + title,
      })
    }

    return NextResponse.json({ ok: true, eventLink: event.htmlLink })
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 })
  }
}
