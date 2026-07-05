export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST() {
  const leads = [
    { company: 'Christiansen Byg A/S', contact_name: 'Thomas Christiansen', contact_role: 'Projektleder', email: 'tc@christiansenbyg.dk', phone: '+45 20 11 22 33', status: 'Lead', source: 'Cold', business_stream: 'Totalentreprenør', workers_available: 8, ai_score: 78 },
    { company: 'Møller & Andersen Tømrere', contact_name: 'Henrik Møller', contact_role: 'Direktør', email: 'hm@mollerandersen.dk', phone: '+45 31 44 55 66', status: 'Lead', source: 'Cold', business_stream: 'Fagentreprenør', workers_available: 12, ai_score: 82 },
    { company: 'Jessen Entreprise ApS', contact_name: 'Lars Jessen', contact_role: 'Indkøbschef', email: 'lj@jessenentreprise.dk', phone: '+45 42 77 88 99', status: 'Contacted', source: 'Cold', business_stream: 'Totalentreprenør', workers_available: 20, ai_score: 71 },
    { company: 'Nordic Construction Group', contact_name: 'Mads Lindberg', contact_role: 'CEO', email: 'ml@nordiccg.dk', phone: '+45 53 00 11 22', status: 'Contacted', source: 'RT', rt_member: true, business_stream: 'Totalentreprenør', workers_available: 35, ai_score: 88 },
    { company: 'Sørensen & Co Byggeservice', contact_name: 'Peter Sørensen', contact_role: 'Formand', email: 'ps@soerensen-byg.dk', status: 'FU1 Sent', source: 'Cold', business_stream: 'Fagentreprenør', workers_available: 6, ai_score: 65 },
    { company: 'Jacobsen Totalentreprise', contact_name: 'Niels Jacobsen', contact_role: 'Driftsleder', email: 'nj@jacobsen-te.dk', phone: '+45 61 33 44 55', status: 'FU1 Sent', source: 'Cold', business_stream: 'Totalentreprenør', workers_available: 18, ai_score: 74 },
    { company: 'Hansen Renovering ApS', contact_name: 'Bo Hansen', contact_role: 'Indehaver', email: 'bh@hansenrenovering.dk', phone: '+45 72 66 77 88', status: 'FU2 Sent', source: 'Cold', business_stream: 'Fagentreprenør', workers_available: 10, ai_score: 69 },
    { company: 'Vestergaard Byg', contact_name: 'Søren Vestergaard', contact_role: 'Projektchef', email: 'sv@vestergaardbyg.dk', phone: '+45 81 99 00 11', status: 'FU2 Sent', source: 'RT', rt_member: true, business_stream: 'Totalentreprenør', workers_available: 25, ai_score: 91 },
    { company: 'Johansen Tømrer & Snedker', contact_name: 'Finn Johansen', contact_role: 'Ejer', email: 'fj@johansen-ts.dk', status: 'FU3 Sent', source: 'Cold', business_stream: 'Fagentreprenør', workers_available: 5, ai_score: 58 },
    { company: 'Eriksen Gruppen A/S', contact_name: 'Kasper Eriksen', contact_role: 'Byggeleder', email: 'ke@eriksengruppen.dk', phone: '+45 93 22 33 44', status: 'Replied', source: 'Cold', business_stream: 'Totalentreprenør', workers_available: 40, ai_score: 85 },
  ]
  const { error } = await supabase.from('crm_contacts').insert(leads)
  if (error) return NextResponse.json({ ok: false, error: error.message })
  return NextResponse.json({ ok: true, inserted: leads.length })
}