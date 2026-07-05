'use client'
import { useState, useEffect } from 'react'
import { Newspaper, ExternalLink, RefreshCw } from 'lucide-react'

interface NewsItem {
  title: string
  link: string
  pubDate: string
}

export default function MarketNews() {
  const [items, setItems] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [feedName, setFeedName] = useState<string | null>(null)

  async function load() {
    setLoading(true); setError(false)
    try {
      const r = await fetch('/api/market-news')
      const data = await r.json()
      setItems(data.items ?? [])
      setFeedName(data.feedName ?? null)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  if (loading) {
    return (
      <div className="px-4 pb-3">
        <div className="rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2 mb-3">
            <Newspaper size={14} style={{ color: 'var(--blue)' }} />
            <span className="text-[12px] font-bold uppercase tracking-wider" style={{ color: 'var(--t3)' }}>Market news</span>
          </div>
          <div className="flex flex-col gap-2">
            {[1,2,3].map(i => (
              <div key={i} className="h-4 rounded-lg animate-pulse" style={{ background: 'var(--border)', width: i === 1 ? '90%' : i === 2 ? '75%' : '60%' }} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error || items.length === 0) {
    return (
      <div className="px-4 pb-3">
        <div className="rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2 mb-3">
            <Newspaper size={14} style={{ color: 'var(--blue)' }} />
            <span className="text-[12px] font-bold uppercase tracking-wider" style={{ color: 'var(--t3)' }}>Market news</span>
          </div>
          <p className="text-[13px]" style={{ color: 'var(--t2)' }}>
            Tjek{' '}
            <a href="https://byggeri.dk" target="_blank" rel="noopener noreferrer"
              className="underline" style={{ color: 'var(--blue)' }}>
              byggeri.dk
            </a>
            {' '}for seneste nyheder
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 pb-3">
      <div className="rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Newspaper size={14} style={{ color: 'var(--blue)' }} />
            <span className="text-[12px] font-bold uppercase tracking-wider" style={{ color: 'var(--t3)' }}>{feedName || 'Market news'}</span>
          </div>
          <button onClick={load}><RefreshCw size={13} style={{ color: 'var(--t3)' }} /></button>
        </div>
        <div className="flex flex-col gap-0">
          {items.map((item, i) => (
            <a key={i} href={item.link} target="_blank" rel="noopener noreferrer"
              className="flex items-start gap-2 py-2.5 group"
              style={{ borderBottom: i < items.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <span className="text-[12px] font-bold mt-0.5 flex-none w-4" style={{ color: 'var(--t3)' }}>{i+1}</span>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium leading-snug" style={{ color: 'var(--t1)' }}>{item.title}</p>
              </div>
              <ExternalLink size={11} style={{ color: 'var(--t3)', flexShrink: 0, marginTop: 3 }} />
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
