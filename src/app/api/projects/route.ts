export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  const { data, error } = await supabase
    .from('crm_projects')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, data })
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ ok: false, error: 'invalid body' }, { status: 400 })
  const { data, error } = await supabase
    .from('crm_projects')
    .insert({
      company: body.company,
      project_name: body.project_name,
      location: body.location ?? null,
      start_date: body.start_date ?? null,
      workers_needed: body.workers_needed ?? null,
      status: body.status ?? 'pitching',
      contact_id: body.contact_id ?? null,
      notes: body.notes ?? null,
    })
    .select()
    .single()
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, data })
}

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => null)
  if (!body?.id) return NextResponse.json({ ok: false, error: 'missing id' }, { status: 400 })
  const { id, ...updates } = body
  const { error } = await supabase.from('crm_projects').update(updates).eq('id', id)
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: Request) {
  const { id } = await req.json().catch(() => ({}))
  if (!id) return NextResponse.json({ ok: false, error: 'missing id' }, { status: 400 })
  const { error } = await supabase.from('crm_projects').delete().eq('id', id)
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}