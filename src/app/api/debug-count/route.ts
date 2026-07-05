export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  const { data, error } = await supabase
    .from('crm_contacts')
    .select('id, company, status')
  return NextResponse.json({
    count: data?.length,
    error: error?.message,
    statuses: data?.reduce((acc: Record<string,number>, c: {status:string|null}) => {
      const s = c.status ?? 'null'
      acc[s] = (acc[s] || 0) + 1
      return acc
    }, {}),
    sample: data?.slice(0, 3).map((c: {company:string}) => c.company)
  })
}
