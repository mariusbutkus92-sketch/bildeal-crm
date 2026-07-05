'use client'
import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Lock } from 'lucide-react'

function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit() {
    setLoading(true)
    setError('')
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })
    setLoading(false)
    if (res.ok) {
      router.push(params.get('from') || '/')
      router.refresh()
    } else {
      setError('Wrong password')
    }
  }

  return (
    <div className="w-full max-w-[340px] rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div className="mb-4 flex items-center gap-2">
        <Lock size={18} style={{ color: 'var(--blue)' }} />
        <h1 className="text-[18px] font-bold" style={{ color: 'var(--t1)' }}>Bil Deal CRM</h1>
      </div>
      <input
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && submit()}
        placeholder="Password"
        autoFocus
        className="w-full rounded-xl px-4 py-3 text-[14px] outline-none"
        style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--t1)' }}
      />
      {error && <p className="mt-2 text-[13px]" style={{ color: 'var(--red)' }}>{error}</p>}
      <button onClick={submit} disabled={loading}
        className="mt-3 w-full rounded-xl py-3 text-[14px] font-semibold text-white"
        style={{ background: 'var(--blue)', opacity: loading ? 0.6 : 1 }}>
        {loading ? '...' : 'Enter'}
      </button>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6" style={{ background: 'var(--bg)' }}>
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  )
}
