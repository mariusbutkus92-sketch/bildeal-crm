export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const VALID_TOKEN = process.env.DEPLOY_TOKEN ?? ''

// Called by reply_checker.py to sync Gmail state back to Supabase.
// POST { token, email, status }
// status: 'Contacted' | 'Replied' | 'FU1 Sent' | 'FU2 Sent' | 'FU3 Sent'
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null)
    const { token, email, status } = body ?? {}

    if (token !== VALID_TOKEN) {
      return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 })
    }
    if (!email || !status) {
      return NextResponse.json({ ok: false, error: 'missing email or status' }, { status: 400 })
    }

    const validStatuses = ['Lead', 'Contacted', 'FU1 Sent', 'FU2 Sent', 'FU3 Sent', 'Replied']
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ ok: false, error: 'invalid status' }, { status: 400 })
    }

    const updates: Record<string, string> = { status }
    const now = new Date().toISOString()
    if (status === 'Contacted') updates.contacted_at = now
    if (status === 'FU1 Sent') updates.fu1_sent_at = now
    if (status === 'FU2 Sent') updates.fu2_sent_at = now
    if (status === 'FU3 Sent') updates.fu3_sent_at = now

    const { data, error } = await supabase
      .from('crm_contacts')
      .update(updates)
      .ilike('email', email)
      .select('id, company, status')

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
    }
    if (!data || data.length === 0) {
      return NextResponse.json({ ok: false, error: 'no contact found for ' + email }, { status: 404 })
    }

    return NextResponse.json({ ok: true, updated: data })
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 })
  }
}