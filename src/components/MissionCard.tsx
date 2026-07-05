import { Banknote, Clock, Users } from 'lucide-react'

type Props = {
  workerCount: number
  commissionDkk: number
  estMinutes: number
}

function formatDkk(n: number) {
  return new Intl.NumberFormat('da-DK', {
    style: 'currency',
    currency: 'DKK',
    maximumFractionDigits: 0,
  }).format(n)
}

function formatDuration(min: number) {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h} t ${m} min` : `${h} t`
}

function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode
  value: string
  label: string
}) {
  return (
    <div className="flex-1">
      <div className="mb-1 opacity-90">{icon}</div>
      <p className="text-[19px] font-bold leading-tight">{value}</p>
      <p className="text-[12px] font-medium opacity-75">{label}</p>
    </div>
  )
}

export default function MissionCard({
  workerCount,
  commissionDkk,
  estMinutes,
}: Props) {
  return (
    <section className="px-5 pt-4">
      <div
        className="rounded-[var(--radius)] p-5 text-white"
        style={{
          background:
            'linear-gradient(135deg, #2a9bff 0%, var(--blue) 45%, var(--blue-dark) 100%)',
          boxShadow: '0 10px 30px -10px rgba(0,113,227,0.55)',
        }}
      >
        <p className="text-[12px] font-semibold uppercase tracking-wide opacity-80">
          Dagens mission
        </p>
        <p className="mt-1 text-[17px] font-semibold leading-snug">
          {workerCount} arbejdere klar — placér dem i dag
        </p>

        <div className="mt-5 flex items-start gap-3">
          <Stat
            icon={<Users size={20} />}
            value={String(workerCount)}
            label="Arbejdere klar"
          />
          <div className="self-stretch" style={{ width: 1, background: 'rgba(255,255,255,0.25)' }} />
          <Stat
            icon={<Banknote size={20} />}
            value={formatDkk(commissionDkk)}
            label="Kommissionspotentiale"
          />
          <div className="self-stretch" style={{ width: 1, background: 'rgba(255,255,255,0.25)' }} />
          <Stat
            icon={<Clock size={20} />}
            value={formatDuration(estMinutes)}
            label="Estimeret tid"
          />
        </div>
      </div>
    </section>
  )
}
