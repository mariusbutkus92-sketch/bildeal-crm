export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
export async function GET() {
  const keys = Object.keys(process.env).filter(k => k.includes('DATABASE') || k.includes('POSTGRES') || k.includes('SUPABASE') || k.includes('PG') || k.includes('DB'))
  return NextResponse.json({ keys })
}