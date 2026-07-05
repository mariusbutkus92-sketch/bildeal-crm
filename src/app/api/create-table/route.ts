export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.SUPABASE_SERVICE_KEY!
  const sql = `CREATE TABLE IF NOT EXISTS public.crm_projects (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company text NOT NULL, project_name text NOT NULL, location text, start_date date, workers_needed integer, status text NOT NULL DEFAULT 'pitching', contact_id uuid REFERENCES public.crm_contacts(id) ON DELETE SET NULL, notes text, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());`
  // Try the pg endpoint
  const r = await fetch(url + '/rest/v1/rpc/query', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json', 'apikey': key },
    body: JSON.stringify({ query: sql })
  })
  const txt = await r.text()
  // Also try pg/query
  const r2 = await fetch(url.replace('supabase.co', 'supabase.co') + '/pg/query', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: sql })
  })
  const txt2 = await r2.text()
  return NextResponse.json({ rpc: txt.slice(0,200), pg: txt2.slice(0,200) })
}