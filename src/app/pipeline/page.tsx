import { unstable_noStore as noStore } from 'next/cache'
import { supabase } from '@/lib/supabase'
import PipelineClient from '@/components/PipelineClient'

export const dynamic = 'force-dynamic'

export default async function PipelinePage() {
  noStore()
  const { data } = await supabase
    .from('crm_contacts')
    .select('id, company, contact_name, contact_role, status, ai_score, rt_member, source, contacted_at, fu1_sent_at, fu2_sent_at, fu3_sent_at, created_at')
    .order('ai_score', { ascending: false })

  return <PipelineClient contacts={data ?? []} />
}
