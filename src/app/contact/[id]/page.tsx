
import { unstable_noStore as noStore } from 'next/cache'
import { notFound } from 'next/navigation'
import { Building2, ChevronLeft, Mail, Phone } from 'lucide-react'
import BackButton from '@/components/BackButton'
import BottomNav from '@/components/BottomNav'
import ContactActions from '@/components/ContactActions'
import EditContactForm from '@/components/EditContactForm'
import { getContactById } from '@/lib/supabase'
import { supabase } from '@/lib/supabase'
import ActivityLog from '@/components/ActivityLog'
import ArchiveDeleteButtons from '@/components/ArchiveDeleteButtons'
import PriorityBadge from '@/components/PriorityBadge'
import ScheduleButtons from '@/components/ScheduleButtons'

export const dynamic = 'force-dynamic'

export default async function ContactDetailPage({
  params,
}: {
  params: { id: string }
}) {
  noStore()
  const c = await getContactById(params.id)
  if (!c) notFound()

  const { data: events } = await supabase
    .from('contact_events')
    .select('id, event_type, note, created_at')
    .eq('contact_id', c.id)
    .order('created_at', { ascending: false })
    .limit(20)

  const subtitle = [c.contact_name, c.contact_role].filter(Boolean).join(' · ')

  return (
    <div className="app-shell">
      <header
        className="sticky top-0 z-20 flex items-center gap-2 px-3 pt-4 pb-3"
        style={{
          background: 'rgba(245,245,247,0.8)',
          backdropFilter: 'saturate(180%) blur(20px)',
          WebkitBackdropFilter: 'saturate(180%) blur(20px)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <BackButton fallback="/pipeline" />
        <span className="text-[17px] font-semibold" style={{ color: 'var(--t1)' }}>
          Contact
        </span>
      </header>

      <section className="px-5 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[24px] font-bold leading-tight" style={{ color: 'var(--t1)' }}>
              {c.company}
            </h1>
            {subtitle && (
              <p className="mt-1 text-[14px]" style={{ color: 'var(--t2)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <PriorityBadge score={c.ai_score} />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {c.status && <Chip icon={<Building2 size={14} />} text={c.status} />}
          {c.cvr_number && <Chip icon={<Building2 size={14} />} text={`CVR ${c.cvr_number}`} />}
          {c.email && <Chip icon={<Mail size={14} />} text={c.email} />}
          {c.phone && <Chip icon={<Phone size={14} />} text={c.phone} />}
        </div>
      </section>

      <ContactActions
        id={c.id}
        email={c.email}
        phone={c.phone ?? undefined}
        source={c.source ?? undefined}
        rtMember={c.rt_member ?? undefined}
        contactName={c.contact_name ?? undefined}
        status={c.status ?? undefined}
        company={c.company}
      />

      <ScheduleButtons
        company={c.company}
        contactName={c.contact_name ?? undefined}
        contactId={c.id}
      />

      <section className="px-5 pt-4">
        <EditContactForm
          id={c.id}
          contactName={c.contact_name}
          contactRole={c.contact_role}
          email={c.email ?? undefined}
          phone={c.phone ?? undefined}
        />
      </section>

      <ActivityLog events={events ?? []} />
      <ArchiveDeleteButtons id={c.id} />
      <BottomNav />
    </div>
  )
}

function Chip({ icon, text, href }: { icon: React.ReactNode; text: string; href?: string }) {
  const cls = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium"
  const sty = { background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--t2)' }
  if (href) return <a href={href} className={cls} style={sty}>{icon}{text}</a>
  return <span className={cls} style={sty}>{icon}{text}</span>
}