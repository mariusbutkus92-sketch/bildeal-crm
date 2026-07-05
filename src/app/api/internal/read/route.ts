export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { readFile } from 'fs/promises'

const TOKEN = process.env.DEPLOY_TOKEN
const ALLOWED = ['/root/marius-crm-dashboard/src/', '/root/marius-assistant/']

export async function POST(req: Request) {
  try {
    const { token, path: filePath } = await req.json()
    if (!TOKEN || token !== TOKEN)
      return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 })
    if (!ALLOWED.some(r => filePath.startsWith(r)))
      return NextResponse.json({ ok: false, error: 'path not allowed' }, { status: 403 })
    const raw = await readFile(filePath, 'utf-8')
    const encoded = Buffer.from(raw).toString('base64')
    return NextResponse.json({ ok: true, encoded }, { headers: { 'Access-Control-Allow-Origin': '*' } })
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500, headers: { 'Access-Control-Allow-Origin': '*' } })
  }
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } })
}