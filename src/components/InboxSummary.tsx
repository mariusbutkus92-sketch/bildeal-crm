'use client'
import { useEffect, useState } from 'react'
import { Mail, ExternalLink, Trash2 } from 'lucide-react'
import { useLang } from '@/contexts/LangContext'

function openGmailApp(e: React.MouseEvent) {
  const ua = navigator.userAgent
  const webUrl = 'https://mail.google.com/mail/u/0/#inbox'

  if (/Android/i.test(ua)) {
    e.preventDefault()
    // Single #Intent; fragment only — no extra "#inbox" before it, that's invalid syntax
    window.location.href = 'intent://mail.google.com/mail/u/0/#Intent;scheme=https;package=com.google.android.gm;S.browser_fallback_url=' + encodeURIComponent(webUrl) + ';end'
  } else if (/iPhone|iPad|iPod/i.test(ua)) {
    e.preventDefault()
    const start = Date.now()
    window.location.href = 'googlegmail://'
    setTimeout(() => {
      // Only fall back to web if the app didn't take over (page still visible after ~1s)
      if (Date.now() - start < 1500 && document.visibilityState === 'visible') {
        window.location.href = webUrl
      }
    }, 1200)
  }
}

interface OldestUnreplied {
  subject: string
  sender: string
  date: string
}

export default function InboxSummary() {
  const { lang } = useLang()
  const dk = lang === 'da'
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)
  const [oldestUnreplied, setOldestUnreplied] = useState<OldestUnreplied | null>(null)
  const [promoCount, setPromoCount] = useState(0)

  useEffect(() => {
    fetch('/api/gmail/summary')
      .then(res => res.json())
      .then(data => {
        setConnected(data.connected !== false)
        setUnreadCount(data.unreadCount || 0)
        setOldestUnreplied(data.oldestUnreplied || null)
        setPromoCount(data.promoCount || 0)
      })
      .catch(() => setConnected(false))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section className="px-5 pt-4">
      <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide" style={{ color: 'var(--t3)' }}>
        {dk ? 'Indbakke' : 'Inbox'}
      </p>
      <div className="rounded-2xl px-4 py-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        {loading ? (
          <p className="text-[13px]" style={{ color: 'var(--t3)' }}>{dk ? 'Indlæser...' : 'Loading...'}</p>
        ) : !connected ? (
          <p className="text-[13px]" style={{ color: 'var(--t3)' }}>
            {dk ? 'Forbind Google under ' : 'Connect Google in '}
            <a href="/settings" className="font-semibold" style={{ color: 'var(--blue)' }}>{dk ? 'Indstillinger' : 'Settings'}</a>
            {dk ? ' for at se din indbakke' : ' to see your inbox'}
          </p>
        ) : (
          <div>
            <div className="flex gap-3">
              <div className="flex-1 rounded-xl p-3" style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
                <div className="mb-1 flex h-7 w-7 items-center justify-center rounded-full" style={{ background: '#007AFF18' }}>
                  <Mail size={14} style={{ color: 'var(--blue)' }} />
                </div>
                <p className="text-[20px] font-bold leading-none" style={{ color: 'var(--t1)' }}>{unreadCount}</p>
                <p className="mt-1 text-[11px]" style={{ color: 'var(--t3)' }}>{dk ? 'ulæste' : 'unread'}</p>
              </div>
              <div className="flex-1 rounded-xl p-3" style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
                <div className="mb-1 flex h-7 w-7 items-center justify-center rounded-full" style={{ background: '#8E8E9318' }}>
                  <Trash2 size={14} style={{ color: 'var(--t3)' }} />
                </div>
                <p className="text-[20px] font-bold leading-none" style={{ color: 'var(--t1)' }}>{promoCount}</p>
                <p className="mt-1 text-[11px]" style={{ color: 'var(--t3)' }}>{dk ? 'kampagner' : 'promotions'}</p>
              </div>
            </div>

            {oldestUnreplied && (
              <p className="mt-3 text-[13px] leading-snug" style={{ color: 'var(--t2)' }}>
                {dk ? 'Ældste: ' : 'Oldest: '}<span className="font-medium" style={{ color: 'var(--t1)' }}>{oldestUnreplied.subject}</span>{dk ? ' fra ' : ' from '}{oldestUnreplied.sender}
              </p>
            )}

            <a href="https://mail.google.com/mail/u/0/#inbox" onClick={openGmailApp}
              className="mt-3 flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: 'var(--blue)' }}>
              <ExternalLink size={13} />{dk ? 'Åbn Gmail' : 'Open Gmail'}
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
