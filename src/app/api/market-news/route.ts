import { NextResponse } from 'next/server'

interface FeedConfig {
  url: string
  name: string
}

const FEEDS: FeedConfig[] = [
  { url: 'https://feeds.dr.dk/nyheder/penge.rss', name: 'DR Erhverv' },
  { url: 'https://www.tv2business.dk/rss', name: 'TV2 Business' },
  { url: 'https://finans.dk/rss/', name: 'Finans.dk' },
  { url: 'https://rss.app/feeds/_x8i0EM8Mf6v7NEYQ.xml', name: 'Byggeri Nyheder' },
]

function parseRssItems(xml: string): { title: string; link: string; pubDate: string }[] {
  const items: { title: string; link: string; pubDate: string }[] = []
  const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g)
  for (const m of itemMatches) {
    const block = m[1]
    const title = block.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/)?.[1]
      ?? block.match(/<title>(.*?)<\/title>/)?.[1] ?? ''
    const link = block.match(/<link>(.*?)<\/link>/)?.[1] ?? ''
    const pubDate = block.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] ?? ''
    if (title && link) {
      items.push({
        title: title.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'),
        link,
        pubDate,
      })
    }
    if (items.length >= 5) break
  }
  return items
}

export async function GET() {
  for (const feed of FEEDS) {
    try {
      const res = await fetch(feed.url, {
        signal: AbortSignal.timeout(8000),
        next: { revalidate: 3600 },
      })
      if (!res.ok) continue
      const xml = await res.text()
      const items = parseRssItems(xml)
      if (items.length > 0) {
        return NextResponse.json({ items, feedName: feed.name })
      }
    } catch {
      continue
    }
  }
  return NextResponse.json({ items: [], feedName: null })
}
