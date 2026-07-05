import { supabase } from '@/lib/supabase'

/**
 * The only place in the codebase that reads or refreshes a Strava OAuth
 * access token. Mirrors src/lib/google.ts.
 */
export async function getStravaAccessToken(): Promise<string | null> {
  const { data } = await supabase
    .from('strava_auth_tokens')
    .select('access_token, refresh_token, expires_at')
    .eq('id', 1)
    .single()

  if (!data) return null

  const expiresAt = new Date(data.expires_at).getTime()
  if (Date.now() < expiresAt - 60_000) {
    return data.access_token
  }

  const res = await fetch('https://www.strava.com/api/v3/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.STRAVA_CLIENT_ID || '',
      client_secret: process.env.STRAVA_CLIENT_SECRET || '',
      refresh_token: data.refresh_token,
      grant_type: 'refresh_token',
    }),
  })
  const tokens = await res.json()
  if (!res.ok || !tokens.access_token) return null

  const newExpiresAt = new Date(tokens.expires_at * 1000).toISOString()
  await supabase
    .from('strava_auth_tokens')
    .update({
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token || data.refresh_token,
      expires_at: newExpiresAt,
    })
    .eq('id', 1)

  return tokens.access_token
}
