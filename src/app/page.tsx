import BottomNav from '@/components/BottomNav'
import ActionCards from '@/components/ActionCards'
import MyCalendar from '@/components/MyCalendar'
import InboxSummary from '@/components/InboxSummary'
import StravaSummary from '@/components/StravaSummary'
import WeeklySummary from '@/components/WeeklySummary'
import PipelineInsights from '@/components/PipelineInsights'
import { supabase } from '@/lib/supabase'
import { computePipelineCounts } from '@/lib/pipeline-filters'

import { unstable_noStore as noStore } from 'next/cache'
export const dynamic = 'force-dynamic'

function todayLabel() {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long',
  }).format(new Date()).replace(/^\w/, m => m.toUpperCase())
}

export default async function TodayPage() {
  noStore()
  const { data } = await supabase
    .from('crm_contacts')
    .select('id, company, contact_name, contact_role, status, ai_score, contacted_at, fu1_sent_at, fu2_sent_at, fu3_sent_at, created_at')
    .order('ai_score', { ascending: false })

  const contacts = data ?? []

  const { newFound, emailsToSend, followUpsDue, replied, meetings } = computePipelineCounts(contacts)

  return (
    <div className="app-shell">
      <div className="px-4 pb-2 pt-12">
        <p className="text-[13px] font-medium" style={{ color: 'var(--t3)' }}>{todayLabel()}</p>
        <h1 className="text-[28px] font-bold tracking-tight" style={{ color: 'var(--t1)' }}>Today</h1>
      </div>

      <ActionCards newFound={newFound} emailsToSend={emailsToSend} followUpsDue={followUpsDue} replied={replied} meetings={meetings} />
      <StravaSummary />
      <MyCalendar />
      <InboxSummary />
      <WeeklySummary contacts={contacts} />
      <PipelineInsights contacts={contacts} />

      <BottomNav />
    </div>
  )
}
