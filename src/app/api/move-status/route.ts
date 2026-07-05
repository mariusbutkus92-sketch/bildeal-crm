export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: Request) {
   try {
     const { id, status } = await req.json().catch(() => ({}))
     if (!id || !status) return NextResponse.json({ ok: false, error: 'missing id or status' }, { status: 400 })

     const validStatuses = ['Lead', 'Contacted', 'FU1 Sent', 'FU2 Sent', 'FU3 Sent', 'Replied', 'Meeting', 'Won', 'Lost']
     if (!validStatuses.includes(status)) return NextResponse.json({ ok: false, error: 'invalid status' }, { status: 400 })

     const updates: Record<string, string> = { status }
     const now = new Date().toISOString()
     if (status === 'Contacted') updates.contacted_at = now
     if (status === 'FU1 Sent') updates.fu1_sent_at = now
     if (status === 'FU2 Sent') updates.fu2_sent_at = now
     if (status === 'FU3 Sent') updates.fu3_sent_at = now

     const { error } = await supabase.from('crm_contacts').update(updates).eq('id', id)
     if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 })

     await supabase.from('contact_events').insert({
       contact_id: id,
       event_type: 'status_change',
       note: 'Moved to ' + status,
     })

     return NextResponse.json({ ok: true })
   } catch (e) {
     return NextResponse.json({ ok: false, error: String(e) }, { status: 500 })
   }
}