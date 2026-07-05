export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const code = url.searchParams.get('code')
  const origin = url.origin

  if (!code) return NextResponse.redirect(origin + '/settings?google=error')

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID || '',
        client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
        redirect_uri: origin + '/api/auth/google/callback',
        grant_type: 'authorization_code',
      }),
    })
    const tokens = await tokenRes.json()
    if (!tokenRes.ok || !tokens.access_token || !tokens.refresh_token) {
      return NextResponse.redirect(origin + '/settings?google=error')
    }

    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000).toISOString()
    const { error } = await supabase.from('google_auth_tokens').upsert({
      id: 1,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_at: expiresAt,
      connected_at: new Date().toISOString(),
    })
    if (error) return NextResponse.redirect(origin + '/settings?google=error')

    return NextResponse.redirect(origin + '/settings?google=connected')
  } catch {
    return NextResponse.redirect(origin + '/settings?google=error')
  }
}
