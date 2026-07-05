'use client'
import { useEffect, useState } from 'react'
import BottomNav from '@/components/BottomNav'
import { useLang } from '@/contexts/LangContext'

export default function SettingsPage() {
  const { lang, setLang } = useLang()
  const [dark, setDark] = useState(false)
  const [googleStatus, setGoogleStatus] = useState<'loading' | 'connected' | 'disconnected'>('loading')
  const [stravaStatus, setStravaStatus] = useState<'loading' | 'connected' | 'disconnected'>('loading')

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') { setDark(true); document.documentElement.classList.add('dark') }
  }, [])

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('google') === 'connected') {
      setGoogleStatus('connected')
      return
    }
    fetch('/api/calendar/agenda')
      .then(res => res.json())
      .then(data => setGoogleStatus(data.connected ? 'connected' : 'disconnected'))
      .catch(() => setGoogleStatus('disconnected'))
  }, [])

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('strava') === 'connected') {
      setStravaStatus('connected')
      return
    }
    fetch('/api/strava/summary')
      .then(res => res.json())
      .then(data => setStravaStatus(data.connected ? 'connected' : 'disconnected'))
      .catch(() => setStravaStatus('disconnected'))
  }, [])

  function toggleDark() {
    const next = !dark
    setDark(next)
    if (next) { document.documentElement.classList.add('dark'); localStorage.setItem('theme', 'dark') }
    else { document.documentElement.classList.remove('dark'); localStorage.setItem('theme', 'light') }
  }

  return (
    <div className='flex flex-col min-h-screen md:pl-[220px]' style={{ background: 'var(--bg)' }}>
      <div className='px-5 pt-14 pb-4'>
        <h1 className='text-[28px] font-bold' style={{ color: 'var(--t1)' }}>Settings</h1>
      </div>

      <section className='px-5 mb-6'>
        <p className='mb-2 text-[12px] font-semibold uppercase tracking-wide' style={{ color: 'var(--t3)' }}>Profile</p>
        <div className='flex items-center gap-3 rounded-2xl px-4 py-4' style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-full' style={{ background: 'var(--blue)' }}>
            <span className='text-[15px] font-bold text-white'>BD</span>
          </div>
          <div>
            <p className='text-[15px] font-semibold' style={{ color: 'var(--t1)' }}>Bil Deal ApS</p>
            <p className='text-[13px]' style={{ color: 'var(--t3)' }}>Bil Deal ApS · Owner</p>
          </div>
        </div>
      </section>

      <section className='px-5 mb-6'>
        <p className='mb-2 text-[12px] font-semibold uppercase tracking-wide' style={{ color: 'var(--t3)' }}>Appearance</p>
        <div className='rounded-2xl' style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className='flex items-center justify-between px-4 py-4'>
            <div>
              <p className='text-[15px] font-medium' style={{ color: 'var(--t1)' }}>Dark mode</p>
              <p className='text-[13px]' style={{ color: 'var(--t3)' }}>{dark ? 'On' : 'Off'}</p>
            </div>
            <button onClick={toggleDark} className='relative shrink-0'
              style={{ width: 51, height: 31, borderRadius: 16, background: dark ? 'var(--blue)' : 'var(--border)', transition: 'background 0.2s', border: 'none', cursor: 'pointer', padding: 0 }}>
              <span style={{ position: 'absolute', top: 3, left: dark ? 23 : 3, width: 25, height: 25, borderRadius: '50%', background: 'white', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.25)' }} />
            </button>
          </div>
        </div>
      </section>

      <section className='px-5 mb-6'>
        <p className='mb-2 text-[12px] font-semibold uppercase tracking-wide' style={{ color: 'var(--t3)' }}>Language</p>
        <div className='rounded-2xl' style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className='flex items-center justify-between px-4 py-4'>
            <div>
              <p className='text-[15px] font-medium' style={{ color: 'var(--t1)' }}>App language</p>
              <p className='text-[13px]' style={{ color: 'var(--t3)' }}>{lang === 'da' ? 'Danish' : 'English'}</p>
            </div>
            <div className='flex gap-2'>
              {(['da', 'en'] as const).map(l => (
                <button key={l} onClick={() => setLang(l)}
                  className='text-[13px] font-bold px-3 py-1.5 rounded-lg'
                  style={{ background: lang === l ? 'var(--blue)' : 'var(--border)', color: lang === l ? 'white' : 'var(--t2)', border: 'none', cursor: 'pointer' }}>
                  {l === 'da' ? 'DK' : 'EN'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className='px-5 mb-6'>
        <p className='mb-2 text-[12px] font-semibold uppercase tracking-wide' style={{ color: 'var(--t3)' }}>Google Calendar</p>
        <div className='rounded-2xl px-4 py-4' style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          {googleStatus === 'connected' ? (
            <p className='text-[15px] font-medium' style={{ color: 'var(--green)' }}>Connected ✓</p>
          ) : googleStatus === 'disconnected' ? (
            <a href='/api/auth/google' className='text-[15px] font-semibold' style={{ color: 'var(--blue)' }}>Connect Google Calendar</a>
          ) : (
            <p className='text-[13px]' style={{ color: 'var(--t3)' }}>Checking...</p>
          )}
        </div>
      </section>

      <section className='px-5 mb-6'>
        <p className='mb-2 text-[12px] font-semibold uppercase tracking-wide' style={{ color: 'var(--t3)' }}>Strava</p>
        <div className='rounded-2xl px-4 py-4' style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          {stravaStatus === 'connected' ? (
            <p className='text-[15px] font-medium' style={{ color: 'var(--green)' }}>Connected ✓</p>
          ) : stravaStatus === 'disconnected' ? (
            <a href='/api/auth/strava' className='text-[15px] font-semibold' style={{ color: 'var(--blue)' }}>Connect Strava</a>
          ) : (
            <p className='text-[13px]' style={{ color: 'var(--t3)' }}>Checking...</p>
          )}
        </div>
      </section>

      <section className='px-5 mb-6'>
        <p className='mb-2 text-[12px] font-semibold uppercase tracking-wide' style={{ color: 'var(--t3)' }}>About</p>
        <div className='rounded-2xl px-4 py-4' style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className='text-[15px] font-semibold mb-1' style={{ color: 'var(--t1)' }}>Bil Deal CRM</p>
          <p className='text-[13px] leading-relaxed' style={{ color: 'var(--t3)' }}>Built for Bil Deal ApS</p>
        </div>
      </section>

      <BottomNav />
    </div>
  )
}