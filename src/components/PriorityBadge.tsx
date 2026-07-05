interface PriorityBadgeProps { score: number | null | undefined }

export function getPriority(score: number | null | undefined) {
  if (score == null) return null
  if (score >= 80) return { label: '🔥 Hot', color: '#FF9500', bg: '#FF950020' }
  if (score >= 50) return { label: '⬆ High', color: '#007AFF', bg: '#007AFF20' }
  if (score >= 20) return { label: '→ Normal', color: '#8E8E93', bg: '#8E8E9320' }
  return { label: '↓ Low', color: '#AEAEB2', bg: '#AEAEB220' }
}

export default function PriorityBadge({ score }: PriorityBadgeProps) {
  const p = getPriority(score)
  if (!p) return null
  return (
    <span className="inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-bold"
      style={{ background: p.bg, color: p.color }}>
      {p.label}
    </span>
  )
}
