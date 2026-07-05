export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: Request) {
  try {
    const { message } = await req.json()
    if (!message) return NextResponse.json({ ok: false, error: 'missing message' }, { status: 400 })
    const { data: contacts } = await supabase.from('crm_contacts').select('company, contact_name, status').order('created_at', { ascending: false }).limit(50)
    const statusCounts: Record<string, number> = {}
    for (const c of contacts || []) { const s = c.status || 'Lead'; statusCounts[s] = (statusCounts[s] || 0) + 1 }
    const contactList = (contacts || []).map((c: any) => c.company + ' - ' + (c.status || 'Lead')).slice(0, 20).join(', ')
    const system = 'You are the AI assistant for Bil Deal ApS CRM. Pipeline: ' + JSON.stringify(statusCounts) + '. Recent contacts: ' + contactList + '. Be concise and practical.'
    const apiRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY || '', 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: 'claude-sonnet-5', max_tokens: 1024, system, messages: [{ role: 'user', content: message }] })
    })
    const data = await apiRes.json()
    const text = data.content?.[0]?.text || data.error?.message || 'No response'
    return NextResponse.json({ ok: true, text })
  } catch (e) { return NextResponse.json({ ok: false, error: String(e) }, { status: 500 }) }
}