export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null)
    const id: unknown = body?.id
    if (typeof id !== 'string' || !id) return NextResponse.json({ ok: false, error: 'missing id' }, { status: 400 })
    if ((id as string).startsWith('mock-')) return NextResponse.json({ ok: true, mock: true })
    const subject: string = body?.subject || 'Initial outreach sent'
    const { error } = await supabase.from('crm_contacts').update({ status: 'Contacted', contacted_at: new Date().toISOString() }).eq('id', id as string)
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 502 })
    await supabase.from('contact_events').insert({ contact_id: id, event_type: 'email_sent', note: subject })
    return NextResponse.json({ ok: true })
  } catch { return NextResponse.json({ ok: false }, { status: 500 }) }
}