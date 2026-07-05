export default function Header({ dateLabel }: { dateLabel: string }) {
  return (
    <header
      className="sticky top-0 z-20 flex items-center justify-between px-5 pt-4 pb-3"
      style={{
        background: 'rgba(245,245,247,0.8)',
        backdropFilter: 'saturate(180%) blur(20px)',
        WebkitBackdropFilter: 'saturate(180%) blur(20px)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div>
        <p
          className="text-[11px] font-medium uppercase tracking-wide"
          style={{ color: 'var(--t3)' }}
        >
          {dateLabel}
        </p>
        <h1
          className="text-[26px] font-bold leading-tight"
          style={{ color: 'var(--t1)' }}
        >
          Bil Deal
        </h1>
      </div>
      <div
        className="flex h-10 w-10 items-center justify-center rounded-full text-[15px] font-semibold text-white"
        style={{
          background: 'linear-gradient(135deg, var(--blue), var(--blue-dark))',
        }}
        aria-label="Bil Deal"
      >
        BD
      </div>
    </header>
  )
}
