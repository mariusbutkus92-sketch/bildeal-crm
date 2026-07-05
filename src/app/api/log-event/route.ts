export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: Request) {
  try {
    const { contact_id, event_type, note } = await req.json()
    if (!contact_id || !event_type) return NextResponse.json({ ok: false }, { status: 400 })
    const { error } = await supabase.from('contact_events').insert({ contact_id, event_type, note: note ?? null })
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  } catch { return NextResponse.json({ ok: false }, { status: 500 }) }
}