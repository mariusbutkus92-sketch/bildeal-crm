export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: Request) {
  try {
    const { keepId, deleteIds } = await req.json()
    if (!keepId || !deleteIds?.length) return NextResponse.json({ error: 'missing params' }, { status: 400 })
    for (const id of deleteIds) {
      await supabase.from('crm_contacts').delete().eq('id', id)
    }
    return NextResponse.json({ ok: true, deleted: deleteIds.length })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
