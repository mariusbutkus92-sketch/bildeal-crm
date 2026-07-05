export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { dirname, resolve } from 'path'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

// Token is read from the environment (set DEPLOY_TOKEN in .env) so it is never
// committed to the public repo. If it is not configured, every request is rejected
// (note: a bare `!== undefined` check would let an unset token match a missing one).
const TOKEN = process.env.DEPLOY_TOKEN

// Lock CORS to the dashboard origin instead of '*'. Override with DEPLOY_ALLOWED_ORIGIN.
const ALLOWED_ORIGIN =
  process.env.DEPLOY_ALLOWED_ORIGIN || 'https://marius-crm-dashboard-gray.vercel.app'

const ALLOWED = ['/root/marius-crm-dashboard/src/', '/root/marius-assistant/', '/root/marius-crm-dashboard/scripts/']

const corsHeaders = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders })
}

export async function POST(req: Request) {
  try {
    const { token, path: filePath, content, restart } = await req.json()

    if (!TOKEN)
      return NextResponse.json(
        { ok: false, error: 'deploy token not configured' },
        { status: 503, headers: corsHeaders },
      )
    if (token !== TOKEN)
      return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401, headers: corsHeaders })
    if (typeof filePath !== 'string')
      return NextResponse.json({ ok: false, error: 'invalid path' }, { status: 400, headers: corsHeaders })

    // Resolve to an absolute path first so "../" segments cannot escape the allowed dirs.
    const resolved = resolve(filePath)
    if (!ALLOWED.some(r => resolved.startsWith(r)))
      return NextResponse.json({ ok: false, error: 'path not allowed' }, { status: 403, headers: corsHeaders })

    await mkdir(dirname(resolved), { recursive: true })
    await writeFile(resolved, content, 'utf-8')
    if (restart) await execAsync('pm2 restart next-dev').catch(() => {})
    return NextResponse.json({ ok: true, path: resolved }, { headers: corsHeaders })
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: String(e) },
      { status: 500, headers: corsHeaders },
    )
  }
}
