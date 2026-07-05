export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const code = url.searchParams.get('code')
  const origin = url.origin

  if (!code) return NextResponse.redirect(origin + '/settings?strava=error')

  try {
    const tokenRes = await fetch('https://www.strava.com/api/v3/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.STRAVA_CLIENT_ID || '',
        client_secret: process.env.STRAVA_CLIENT_SECRET || '',
        grant_type: 'authorization_code',
      }),
    })
    const tokens = await tokenRes.json()
    if (!tokenRes.ok || !tokens.access_token || !tokens.refresh_token) {
      return NextResponse.redirect(origin + '/settings?strava=error')
    }

    const expiresAt = new Date(tokens.expires_at * 1000).toISOString()
    const { error } = await supabase.from('strava_auth_tokens').upsert({
      id: 1,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_at: expiresAt,
      connected_at: new Date().toISOString(),
    })
    if (error) return NextResponse.redirect(origin + '/settings?strava=error')

    return NextResponse.redirect(origin + '/settings?strava=connected')
  } catch {
    return NextResponse.redirect(origin + '/settings?strava=error')
  }
}
