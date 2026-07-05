interface FilterableContact {
  status: string | null
  ai_score: number | null
  contacted_at: string | null
  fu1_sent_at: string | null
  fu2_sent_at: string | null
  fu3_sent_at: string | null
  created_at: string | null
}

function daysPast(d: string): number {
  return Math.floor((Date.now() - new Date(d).getTime()) / 86400000)
}

export type PipelineFilterKey = 'new' | 'emails-due' | 'followups-due' | 'replied' | 'meetings'
  | 'new-week' | 'contacted-week' | 'followups-sent-week' | 'replied-week'

function withinLastWeek(iso: string | null): boolean {
  if (!iso) return false
  return Date.now() - new Date(iso).getTime() <= 7 * 86400000
}

export function applyPipelineFilter<T extends FilterableContact>(contacts: T[], filterKey: PipelineFilterKey): T[] {
  switch (filterKey) {
    case 'new': {
      const todayStart = new Date()
      todayStart.setHours(0, 0, 0, 0)
      const newToday = contacts.filter(c => c.created_at && new Date(c.created_at) >= todayStart)
      return newToday.length > 0 ? newToday : contacts.filter(c => (c.status ?? 'Lead') === 'Lead')
    }
    case 'emails-due':
      return contacts.filter(c => (c.status ?? 'Lead') === 'Lead' && (c.ai_score ?? 0) >= 50 && !c.contacted_at)
    case 'followups-due':
      return contacts.filter(c => {
        if (c.status === 'Contacted' && c.contacted_at && daysPast(c.contacted_at) >= 5) return true
        if (c.status === 'FU1 Sent' && c.fu1_sent_at && daysPast(c.fu1_sent_at) >= 10) return true
        if (c.status === 'FU2 Sent' && c.fu2_sent_at && daysPast(c.fu2_sent_at) >= 20) return true
        return false
      })
    case 'replied':
      return contacts.filter(c => c.status === 'Replied')
    case 'meetings':
      return contacts.filter(c => c.status === 'Meeting')
    case 'new-week':
      return contacts.filter(c => withinLastWeek(c.created_at))
    case 'contacted-week':
      return contacts.filter(c => withinLastWeek(c.contacted_at))
    case 'followups-sent-week':
      return contacts.filter(c => withinLastWeek(c.fu1_sent_at) || withinLastWeek(c.fu2_sent_at) || withinLastWeek(c.fu3_sent_at))
    case 'replied-week':
      return contacts.filter(c => c.status === 'Replied' && (withinLastWeek(c.contacted_at) || withinLastWeek(c.fu1_sent_at) || withinLastWeek(c.fu2_sent_at) || withinLastWeek(c.fu3_sent_at)))
  }
}

export function computePipelineCounts<T extends FilterableContact>(contacts: T[]): {
  newFound: number; emailsToSend: number; followUpsDue: number; replied: number; meetings: number
} {
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const newToday = contacts.filter(c => c.created_at && new Date(c.created_at) >= todayStart)
  return {
    newFound: newToday.length > 0 ? newToday.length : contacts.filter(c => (c.status ?? 'Lead') === 'Lead').length,
    emailsToSend: applyPipelineFilter(contacts, 'emails-due').length,
    followUpsDue: applyPipelineFilter(contacts, 'followups-due').length,
    replied: applyPipelineFilter(contacts, 'replied').length,
    meetings: applyPipelineFilter(contacts, 'meetings').length,
  }
}
