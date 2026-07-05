export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  const sql = `
    CREATE TABLE IF NOT EXISTS public.crm_projects (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company text NOT NULL,
      project_name text NOT NULL,
      location text,
      start_date date,
      workers_needed integer,
      status text NOT NULL DEFAULT 'pitching',
      contact_id uuid REFERENCES public.crm_contacts(id) ON DELETE SET NULL,
      notes text,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  `
  const { error } = await supabase.rpc('exec_sql', { sql })
  if (error) {
    // Try direct query as fallback
    return NextResponse.json({ tried: true, error: error.message })
  }
  return NextResponse.json({ ok: true })
}