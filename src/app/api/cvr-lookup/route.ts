export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const cvr = searchParams.get('cvr')?.replace(/\D/g, '')

  if (!cvr || cvr.length !== 8) {
    return NextResponse.json({ error: 'CVR must be 8 digits' }, { status: 400 })
  }

  try {
    const r = await fetch(`https://cvrapi.dk/api?search=${cvr}&country=dk`, {
      headers: { 'User-Agent': 'Bil Deal CRM' }
    })

    if (!r.ok) {
      return NextResponse.json({ error: 'CVR not found' }, { status: 404 })
    }

    const data = await r.json()

    if (data.error) {
      return NextResponse.json({ error: data.error }, { status: 404 })
    }

    return NextResponse.json({
      name: data.name ?? '',
      address: [data.address, data.zipcode, data.city].filter(Boolean).join(', '),
      industry: data.industrycode_text ?? '',
      employees: data.employees ?? null,
      phone: data.phone ?? '',
      email: data.email ?? '',
      cvr: data.vat?.toString() ?? cvr,
    })
  } catch (e) {
    return NextResponse.json({ error: 'Lookup failed' }, { status: 500 })
  }
}
