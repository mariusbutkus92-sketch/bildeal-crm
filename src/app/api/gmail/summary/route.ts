export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { getGoogleAccessToken } from '@/lib/google'

export async function GET() {
  const token = await getGoogleAccessToken()
  if (!token) return NextResponse.json({ ok: false, connected: false })

  const headers = { Authorization: 'Bearer ' + token }
  const base = 'https://gmail.googleapis.com/gmail/v1/users/me'

  const inboxRes = await fetch(base + '/labels/INBOX', { headers })
  const inbox = await inboxRes.json()
  const unreadCount = inbox.messagesUnread || 0

  const searchRes = await fetch(base + '/messages?' + new URLSearchParams({ q: 'is:inbox is:unread', maxResults: '50' }), { headers })
  const searchData = await searchRes.json()
  let oldestUnreplied = null
  if (searchData.messages?.length) {
    const oldestId = searchData.messages[searchData.messages.length - 1].id
    const msgParams = new URLSearchParams({ format: 'metadata' })
    msgParams.append('metadataHeaders', 'Subject')
    msgParams.append('metadataHeaders', 'From')
    msgParams.append('metadataHeaders', 'Date')
    const msgRes = await fetch(base + '/messages/' + oldestId + '?' + msgParams.toString(), { headers })
    const msg = await msgRes.json()
    const getHeader = (name: string) => msg.payload?.headers?.find((h: { name: string; value: string }) => h.name === name)?.value || ''
    oldestUnreplied = {
      subject: getHeader('Subject'),
      sender: getHeader('From'),
      date: getHeader('Date'),
    }
  }

  const promoRes = await fetch(base + '/labels/CATEGORY_PROMOTIONS', { headers })
  const promo = await promoRes.json()
  const promoCount = promo.messagesUnread || 0

  return NextResponse.json({ ok: true, connected: true, unreadCount, oldestUnreplied, promoCount })
}
