export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null)
    const { company, contact_name, contact_role, email, phone, source, rt_member, cvr } = body ?? {}
    if (!company) return NextResponse.json({ ok: false, error: 'company required' }, { status: 400 })

    const { data, error } = await supabase
      .from('crm_contacts')
      .insert({
        company,
        contact_name: contact_name || null,
        contact_role: contact_role || null,
        email: email || null,
        phone: phone || null,
        source: source || null,
        rt_member: rt_member ?? false,
        cvr_number: cvr || null,
        status: 'Lead',
        ai_score: 0,
        ai_reasons: [],
      })
      .select('id, company, contact_name, contact_role, status, ai_score, rt_member, source')
      .single()

    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true, contact: data })
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 })
  }
}
