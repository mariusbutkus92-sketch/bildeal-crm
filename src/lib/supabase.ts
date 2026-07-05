import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key',
  { auth: { persistSession: false } }
)


export type AiDraft = {
  subject: string
  body: string
}

export type PriorityContact = {
  id: string
  company: string
  contact_name: string | null
  contact_role: string | null
  ai_score: number
  ai_reasons: string[]
  workers_available: number
  // Present on the detail view (and in mock data); optional on list rows.
  email?: string | null
  phone?: string | null
  status?: string | null
  cvr_number?: string | null
  ai_draft?: AiDraft | null
  // Follow-up tracking timestamps (present after the contacted_at/fu*_sent_at migration).
  contacted_at?: string | null
  fu1_sent_at?: string | null
  fu2_sent_at?: string | null
  fu3_sent_at?: string | null
}

// Mock data used as a graceful fallback when the AI columns / test rows are not
// yet present (e.g. the migration in supabase/migration.sql has not been run).
export const MOCK_CONTACTS: PriorityContact[] = [
  {
    id: 'mock-1',
    company: 'MT Højgaard',
    contact_name: 'Lars Jensen',
    contact_role: 'Projektchef',
    ai_score: 94,
    ai_reasons: [
      'Stort betonprojekt i Ørestad med akut behov for støbere',
      'Åbnede de sidste 3 mails inden for 1 time',
      'Tidligere positiv dialog om mandskabsudleje',
    ],
    workers_available: 12,
    email: 'lars.jensen@mthojgaard.dk',
    phone: '+45 20 11 22 33',
    status: 'Lead',
    cvr_number: '12562233',
    ai_draft: {
      subject: 'Mandskab til Ørestad-projektet',
      body: 'Hej Lars. Jeg så at I er i gang med et større betonprojekt i Ørestad. Vi har 12 erfarne støbere klar med det samme. Skal vi tage en hurtig snak om behovet denne uge?',
    },
  },
  {
    id: 'mock-2',
    company: 'Aarsleff',
    contact_name: 'Mette Holm',
    contact_role: 'Indkøbsansvarlig',
    ai_score: 87,
    ai_reasons: [
      'Vundet ny rammeaftale og skalerer mandskab op',
      'Tidligere positiv dialog om jernbindere',
      'Sæson matcher vores tilgængelige profiler',
    ],
    workers_available: 8,
    email: 'mette.holm@aarsleff.com',
    phone: '+45 30 44 55 66',
    status: 'Lead',
    cvr_number: '24257797',
    ai_draft: {
      subject: 'Jernbindere til ny rammeaftale',
      body: 'Hej Mette. Tillykke med rammeaftalen. Vi har 8 jernbindere og betonfolk klar nu. Giver det mening at vi sender en kort oversigt over profilerne?',
    },
  },
  {
    id: 'mock-3',
    company: 'NCC Danmark',
    contact_name: 'Jacob Pedersen',
    contact_role: 'Entrepriseleder',
    ai_score: 71,
    ai_reasons: [
      'Sæsonbetonet behov for murere',
      'Mellemstor pipeline-værdi',
      'Har svaret tidligere men ikke booket møde',
    ],
    workers_available: 5,
    email: 'jacob.pedersen@ncc.dk',
    phone: '+45 40 77 88 99',
    status: 'Lead',
    cvr_number: '69894011',
    ai_draft: {
      subject: 'Murere klar til efteråret',
      body: 'Hej Jacob. Jeg følger op på vores tidligere dialog. Vi har 5 murere ledige fra næste uge. Passer det med jeres kommende opgaver?',
    },
  },
  {
    id: 'mock-4',
    company: 'Nordstern',
    contact_name: 'Anna Sørensen',
    contact_role: 'HR-chef',
    ai_score: 68,
    ai_reasons: [
      'Genengagement efter 60 dage uden kontakt',
      'Mindre, men varmt lead',
      'Tidligere interesse i tømrere',
    ],
    workers_available: 4,
    email: 'anna.sorensen@nordstern.dk',
    phone: '+45 50 12 34 56',
    status: 'Lead',
    cvr_number: '30808460',
    ai_draft: {
      subject: 'Tømrere til kommende opgaver',
      body: 'Hej Anna. Det er et stykke tid siden vi talte sammen. Vi har 4 tømrere klar nu. Er der noget aktuelt hos jer hvor vi kan hjælpe?',
    },
  },
]

function normalizeReasons(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String)
  if (typeof raw === 'string' && raw.trim()) return [raw]
  return []
}

function normalizeDraft(raw: unknown): AiDraft | null {
  if (raw && typeof raw === 'object' && 'body' in (raw as Record<string, unknown>)) {
    const d = raw as Record<string, unknown>
    return { subject: String(d.subject ?? ''), body: String(d.body ?? '') }
  }
  return null
}

/**
 * Fetch a single contact by id for the detail view. Mock ids (mock-*) resolve
 * from MOCK_CONTACTS so the detail page works before the migration is run.
 * Returns null when not found.
 */
export async function getContactById(
  id: string,
): Promise<PriorityContact | null> {
  if (id.startsWith('mock-')) {
    return MOCK_CONTACTS.find((c) => c.id === id) ?? null
  }
  try {
    const { data, error } = await supabase
      .from('crm_contacts')
      .select(
        'id, company, contact_name, contact_role, role, email, phone, status, cvr_number, ai_score, ai_reasons, ai_draft, workers_available, contacted_at, fu1_sent_at, fu2_sent_at, fu3_sent_at',
      )
      .eq('id', id)
      .maybeSingle()

    if (error || !data) return null
    const r = data as Record<string, unknown>
    return {
      id: String(r.id),
      company: (r.company as string) ?? 'Ukendt firma',
      contact_name: (r.contact_name as string) ?? null,
      contact_role: (r.contact_role as string) ?? (r.role as string) ?? null,
      ai_score: Number(r.ai_score) || 0,
      ai_reasons: normalizeReasons(r.ai_reasons),
      workers_available: Number(r.workers_available) || 0,
      email: (r.email as string) ?? null,
      phone: (r.phone as string) ?? null,
      status: (r.status as string) ?? null,
      cvr_number: (r.cvr_number as string) ?? null,
      ai_draft: normalizeDraft(r.ai_draft),
      contacted_at: (r.contacted_at as string | null) ?? null,
      fu1_sent_at: (r.fu1_sent_at as string | null) ?? null,
      fu2_sent_at: (r.fu2_sent_at as string | null) ?? null,
      fu3_sent_at: (r.fu3_sent_at as string | null) ?? null,
    }
  } catch {
    return null
  }
}

/**
 * Top 4 contacts ordered by ai_score DESC. Falls back to mock data if the AI
 * columns don't exist yet or no scored rows are present, so the UI always renders.
 */
export async function getTopContacts(): Promise<{
  contacts: PriorityContact[]
  usingMock: boolean
}> {
  try {
    const { data, error } = await supabase
      .from('crm_contacts')
      .select(
        'id, company, contact_name, contact_role, ai_score, ai_reasons, workers_available, contacted_at, fu1_sent_at, fu2_sent_at, fu3_sent_at',
      )
      .not('ai_score', 'is', null)
      .order('ai_score', { ascending: false })
      .limit(50)

    if (error || !data || data.length === 0) {
      return { contacts: MOCK_CONTACTS, usingMock: true }
    }

    const contacts: PriorityContact[] = data.map((r: Record<string, unknown>) => ({
      id: String(r.id),
      company: (r.company as string) ?? 'Ukendt firma',
      contact_name: (r.contact_name as string) ?? null,
      contact_role: (r.contact_role as string) ?? null,
      ai_score: Number(r.ai_score) || 0,
      ai_reasons: Array.isArray(r.ai_reasons)
        ? (r.ai_reasons as string[])
        : typeof r.ai_reasons === 'string'
          ? [r.ai_reasons]
          : [],
      workers_available: Number(r.workers_available) || 0,
      contacted_at: r.contacted_at as string | null ?? null,
      fu1_sent_at: r.fu1_sent_at as string | null ?? null,
      fu2_sent_at: r.fu2_sent_at as string | null ?? null,
      fu3_sent_at: r.fu3_sent_at as string | null ?? null,
    }))

    return { contacts, usingMock: false }
  } catch {
    return { contacts: MOCK_CONTACTS, usingMock: true }
  }
}
