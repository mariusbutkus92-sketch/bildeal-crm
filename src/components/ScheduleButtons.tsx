'use client'
import { Calendar, Phone } from 'lucide-react'
import { useState } from 'react'
import { useLang } from '@/contexts/LangContext'

interface Props {
  company: string
  contactName: string | null | undefined
  contactId: string
}

function getNextWeekday(fromDate: Date): Date {
  const d = new Date(fromDate)
  d.setDate(d.getDate() + 1)
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1)
  d.setHours(10, 0, 0, 0)
  return d
}

function getTomorrow10am(): Date {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(10, 0, 0, 0)
  return d
}

function toLocalInputValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes())
}

type PickerMode = 'followup' | 'meeting' | null

export default function ScheduleButtons({ company, contactName, contactId }: Props) {
  const { lang } = useLang()
  const dk = lang === 'da'
  const [statusUpdating, setStatusUpdating] = useState(false)
  const [error, setError] = useState('')
  const [confirmMsg, setConfirmMsg] = useState('')
  const [picker, setPicker] = useState<PickerMode>(null)
  const [when, setWhen] = useState('')
  const [booking, setBooking] = useState(false)

  function openPicker(mode: PickerMode) {
    setError('')
    setConfirmMsg('')
    const defaultDate = mode === 'followup' ? getTomorrow10am() : getNextWeekday(new Date())
    setWhen(toLocalInputValue(defaultDate))
    setPicker(mode)
  }

  async function confirmBooking() {
    if (!when || !picker) return
    setBooking(true)
    setError('')
    const start = new Date(when)
    const isMeeting = picker === 'meeting'
    const res = await fetch('/api/calendar/create-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: (isMeeting ? 'Meeting: ' : 'Follow-up call: ') + company + (isMeeting && contactName ? ' – ' + contactName : ''),
        description: (isMeeting ? 'Meeting with ' : 'Follow-up call with ') + (contactName || company),
        startTime: start.toISOString(),
        durationMinutes: isMeeting ? 60 : 30,
        contactId,
      }),
    })
    const data = await res.json()
    setBooking(false)
    if (data.ok) {
      setConfirmMsg(isMeeting ? (dk ? 'Møde booket!' : 'Meeting scheduled!') : (dk ? 'Opfølgning booket!' : 'Follow-up scheduled!'))
      setPicker(null)
      if (data.eventLink) window.open(data.eventLink, '_blank')

      if (isMeeting && confirm(dk ? 'Opdater status til "Meeting"?' : 'Update status to "Meeting"?')) {
        setStatusUpdating(true)
        await fetch('/api/move-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: contactId, status: 'Meeting' }),
        })
        setStatusUpdating(false)
        window.location.reload()
      }
    } else {
      setError(data.error || 'Failed to create event')
    }
  }

  return (
    <section className="px-5 pt-2 pb-4">
      <p className="mb-2 text-[12px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t3)' }}>
        {dk ? 'Planlæg' : 'Schedule'}
      </p>
      <div className="flex gap-2">
        <button onClick={() => openPicker('followup')}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-[13px] font-semibold"
          style={{
            background: picker === 'followup' ? 'var(--blue)' : 'var(--surface)',
            border: '1px solid ' + (picker === 'followup' ? 'var(--blue)' : 'var(--border)'),
            color: picker === 'followup' ? '#fff' : 'var(--t1)',
          }}>
          <Phone size={14} style={{ color: picker === 'followup' ? '#fff' : 'var(--blue)' }} />
          {dk ? 'Opfølgning' : 'Follow-up Call'}
        </button>
        <button onClick={() => openPicker('meeting')} disabled={statusUpdating}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-[13px] font-semibold"
          style={{
            background: picker === 'meeting' ? '#5856D6' : 'var(--surface)',
            border: '1px solid ' + (picker === 'meeting' ? '#5856D6' : 'var(--border)'),
            color: picker === 'meeting' ? '#fff' : 'var(--t1)',
          }}>
          <Calendar size={14} style={{ color: picker === 'meeting' ? '#fff' : '#5856D6' }} />
          {dk ? 'Møde' : 'Meeting'}
        </button>
      </div>

      {picker && (
        <div className="mt-3 rounded-xl p-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="mb-2 text-[13px] font-semibold" style={{ color: 'var(--t1)' }}>
            {picker === 'meeting' ? (dk ? 'Vælg tidspunkt for møde' : 'Pick meeting time') : (dk ? 'Vælg tidspunkt for opfølgning' : 'Pick follow-up time')}
          </p>
          <input type="datetime-local" value={when} onChange={e => setWhen(e.target.value)}
            onClick={e => (e.currentTarget as HTMLInputElement).showPicker?.()}
            lang="da-DK"
            className="w-full cursor-pointer rounded-lg px-3 py-2 text-[14px]"
            style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--t1)' }} />
          <div className="mt-2 flex gap-2">
            <button onClick={() => setPicker(null)} disabled={booking}
              className="flex-1 rounded-lg py-2 text-[13px] font-semibold"
              style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--t2)' }}>
              {dk ? 'Annuller' : 'Cancel'}
            </button>
            <button onClick={confirmBooking} disabled={booking}
              className="flex-1 rounded-lg py-2 text-[13px] font-semibold text-white"
              style={{ background: 'var(--blue)', opacity: booking ? 0.6 : 1 }}>
              {booking ? '...' : (dk ? 'Book' : 'Book')}
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="mt-2 text-[13px]" style={{ color: 'var(--red)' }}>{error}</p>
      )}
      {confirmMsg && (
        <p className="mt-2 text-[13px]" style={{ color: 'var(--green)' }}>{confirmMsg}</p>
      )}
    </section>
  )
}
