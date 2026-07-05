export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await req.json().catch(() => null)
    if (!id || !body?.email) {
      return NextResponse.json({ ok: false, error: 'missing id or email' }, { status: 400 })
    }
    const { error } = await supabase
      .from('crm_contacts')
      .update({ email: body.email })
      .eq('id', id)
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 502 })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false, error: 'bad request' }, { status: 400 })
  }
}
