export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  const { data } = await supabase
    .from('crm_contacts')
    .select('id, company, contact_name, status, ai_score, source, created_at')
    .order('company')

  if (!data) return NextResponse.json({ groups: [] })

  // Group by normalized company name
  const groups: Record<string, typeof data> = {}
  for (const c of data) {
    const key = c.company.toLowerCase().trim().replace(/\s+(a\/s|aps|as|i\/s|ivs|k\/s|mbh|gmbh|ab|ltd|inc|llc|bv|srl|sa|nv)$/i, '').replace(/[^a-z0-9æøå]/g, ' ').replace(/\s+/g, ' ').trim()
    if (!groups[key]) groups[key] = []
    groups[key].push(c)
  }

  const duplicateGroups = Object.values(groups).filter(g => g.length > 1)
  return NextResponse.json({ groups: duplicateGroups, count: duplicateGroups.reduce((s, g) => s + g.length - 1, 0) })
}
