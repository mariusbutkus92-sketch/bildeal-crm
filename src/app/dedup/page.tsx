import DedupClient from '@/components/DedupClient'
import BottomNav from '@/components/BottomNav'
import BackButton from '@/components/BackButton'

export const dynamic = 'force-dynamic'

export default function DedupPage() {
  return (
    <div className="flex flex-col min-h-screen md:pl-[220px]" style={{ background: 'var(--bg)' }}>
      <div className="flex items-center gap-2 px-4 pb-3 pt-12 md:pt-6">
        <BackButton fallback="/settings" />
        <div>
          <h1 className="text-[22px] font-bold" style={{ color: 'var(--t1)' }}>Remove Duplicates</h1>
          <p className="text-[13px]" style={{ color: 'var(--t3)' }}>Select which contact to keep — duplicates are deleted</p>
        </div>
      </div>
      <DedupClient />
      <BottomNav />
    </div>
  )
}
