'use client'
import { useRouter } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'

export default function BackButton({ fallback = '/' }: { fallback?: string }) {
  const router = useRouter()
  return (
    <button
      onClick={() => {
        if (window.history.length > 1) router.back()
        else router.push(fallback)
      }}
      className="flex h-9 w-9 items-center justify-center rounded-full"
      style={{ color: 'var(--blue)' }}
      aria-label="Back">
      <ChevronLeft size={26} />
    </button>
  )
}
