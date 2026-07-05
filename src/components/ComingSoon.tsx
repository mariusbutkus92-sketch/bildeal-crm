import BottomNav from '@/components/BottomNav'

export default function ComingSoon({
  title,
  description,
  icon,
}: {
  title: string
  description: string
  icon: React.ReactNode
}) {
  return (
    <div className="app-shell">
      <header
        className="sticky top-0 z-20 px-5 pt-4 pb-3"
        style={{
          background: 'rgba(245,245,247,0.8)',
          backdropFilter: 'saturate(180%) blur(20px)',
          WebkitBackdropFilter: 'saturate(180%) blur(20px)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <h1 className="text-[26px] font-bold" style={{ color: 'var(--t1)' }}>
          {title}
        </h1>
      </header>

      <div className="flex flex-col items-center justify-center px-8 text-center" style={{ minHeight: '60vh' }}>
        <div
          className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--blue)' }}
        >
          {icon}
        </div>
        <p className="text-[17px] font-semibold" style={{ color: 'var(--t1)' }}>
          Kommer snart
        </p>
        <p className="mt-1.5 text-[14px] leading-snug" style={{ color: 'var(--t3)' }}>
          {description}
        </p>
      </div>

      <BottomNav />
    </div>
  )
}
