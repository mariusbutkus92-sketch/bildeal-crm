export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null)
    const { id, contact_name, contact_role, email, phone, notes } = body ?? {}
    if (!id) return NextResponse.json({ ok: false, error: 'missing id' }, { status: 400 })

    const updates: Record<string, string | null> = {}
    if (contact_name !== undefined) updates.contact_name = contact_name || null
    if (contact_role !== undefined) updates.contact_role = contact_role || null
    if (email !== undefined) updates.email = email || null
    if (phone !== undefined) updates.phone = phone || null
    if (notes !== undefined) updates.notes = notes || null

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ ok: false, error: 'nothing to update' }, { status: 400 })
    }

    // Try with notes first, fall back without if column missing
    let error: { message: string } | null = null
    const { error: e1 } = await supabase.from('crm_contacts').update(updates).eq('id', id)
    if (e1 && e1.message.includes('notes')) {
      delete updates.notes
      const { error: e2 } = await supabase.from('crm_contacts').update(updates).eq('id', id)
      error = e2
    } else {
      error = e1
    }

    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 })
  }
}