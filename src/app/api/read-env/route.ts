export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import fs from 'fs'
export async function GET() {
  try {
    const f = fs.readFileSync('/root/marius-crm-dashboard/.env.local','utf8')
    const keys = f.split('\n').map(l=>l.split('=')[0]).filter(Boolean)
    const hasPg = f.includes('DATABASE') || f.includes('PG') || f.includes('POSTGRES') || f.includes('DIRECT')
    return NextResponse.json({ keys, hasPg })
  } catch(e) { return NextResponse.json({ error: String(e) }) }
}