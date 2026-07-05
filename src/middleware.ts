import { NextRequest, NextResponse } from 'next/server'

const COOKIE_NAME = 'crm_auth'

async function sha256(text: string): Promise<string> {
  const data = new TextEncoder().encode(text)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
}

export async function middleware(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith('/login') || req.nextUrl.pathname.startsWith('/api/login')) {
    return NextResponse.next()
  }

  const expected = process.env.DASHBOARD_PASSWORD
  if (!expected) return NextResponse.next()

  const cookie = req.cookies.get(COOKIE_NAME)?.value
  const expectedHash = await sha256(expected)
  if (cookie === expectedHash) {
    return NextResponse.next()
  }

  const loginUrl = new URL('/login', req.url)
  loginUrl.searchParams.set('from', req.nextUrl.pathname)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
