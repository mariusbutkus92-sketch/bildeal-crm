'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bot, FolderKanban, GitBranch, Sun, Settings } from 'lucide-react'
import { useLang } from '@/contexts/LangContext'

export default function BottomNav() {
  const pathname = usePathname()
  const { lang } = useLang()
  const dk = lang === 'da'

  const TABS = [
    { href: '/', label: dk ? 'I dag' : 'Today', icon: Sun },
    { href: '/pipeline', label: 'Pipeline', icon: GitBranch },
    { href: '/assistant', label: dk ? 'Assistent' : 'Assistant', icon: Bot },
    { href: '/settings', label: dk ? 'Indstillinger' : 'Settings', icon: Settings },
  ]

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' || pathname.startsWith('/contact') : pathname.startsWith(href)

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-30 flex items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)] pt-2 md:hidden"
        style={{
          background: 'rgba(255,255,255,0.85)',
          backdropFilter: 'saturate(180%) blur(20px)',
          WebkitBackdropFilter: 'saturate(180%) blur(20px)',
          borderTop: '1px solid var(--border)',
        }}
      >
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href)
          return (
            <Link key={href} href={href}
              className="flex flex-1 flex-col items-center gap-0.5 py-1.5"
              style={{ color: active ? 'var(--blue)' : 'var(--t3)' }}
            >
              <Icon size={22} strokeWidth={active ? 2.5 : 1.8} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          )
        })}
      </nav>

      <nav
        className="fixed bottom-0 left-0 top-0 z-30 hidden w-[220px] flex-col px-3 py-6 md:flex"
        style={{ background: 'var(--bg)', borderRight: '1px solid var(--border)' }}
      >
        <div className="mb-6 px-3">
          <span className="text-[18px] font-bold tracking-tight" style={{ color: 'var(--t1)' }}>Bil Deal</span>
          <span className="ml-1 text-[18px] font-bold" style={{ color: 'var(--blue)' }}>CRM</span>
        </div>
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href)
          return (
            <Link key={href} href={href}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition-colors"
              style={{
                background: active ? 'var(--blue)12' : 'transparent',
                color: active ? 'var(--blue)' : 'var(--t2)',
              }}
            >
              <Icon size={18} />
              {label}
            </Link>
          )
        })}
      </nav>
    </>
  )
}
