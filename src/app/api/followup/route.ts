export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const STAGE_MAP = {
  fu1: { status: 'FU1 Sent', col: 'fu1_sent_at', label: 'Follow-up 1 sent' },
  fu2: { status: 'FU2 Sent', col: 'fu2_sent_at', label: 'Follow-up 2 sent' },
  fu3: { status: 'FU3 Sent', col: 'fu3_sent_at', label: 'Follow-up 3 sent' },
} as const

export async function POST(req: Request) {
  try {
    const { id, stage, subject } = await req.json()
    if (!id || !stage || !(stage in STAGE_MAP)) return NextResponse.json({ ok: false, error: 'invalid params' }, { status: 400 })
    if (id.startsWith('mock-')) return NextResponse.json({ ok: true, mock: true })
    const { status, col, label } = STAGE_MAP[stage as keyof typeof STAGE_MAP]
    const now = new Date().toISOString()
    const { error } = await supabase.from('crm_contacts').update({ status, [col]: now }).eq('id', id)
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 502 })
    await supabase.from('contact_events').insert({ contact_id: id, event_type: 'email_sent', note: subject || label })
    return NextResponse.json({ ok: true })
  } catch { return NextResponse.json({ ok: false }, { status: 500 }) }
}