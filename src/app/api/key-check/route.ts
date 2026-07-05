export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
export async function GET() {
  return NextResponse.json({
    hasAnthropic: !!process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY.length > 10,
    hasOpenAI: !!process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.length > 10,
    hasSupabaseSvc: !!process.env.SUPABASE_SERVICE_KEY && process.env.SUPABASE_SERVICE_KEY.length > 10
  })
}