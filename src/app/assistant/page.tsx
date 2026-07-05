'use client'
import { useState, useRef, useEffect } from 'react'
import { Send, Sparkles } from 'lucide-react'
import BottomNav from '@/components/BottomNav'

interface Message { role: 'user' | 'assistant'; text: string }

const SUGGESTIONS = [
  'Who hasn\'t been followed up in over 2 weeks?',
  'How many leads are in the pipeline?',
  'Which contacts are at FU2 or FU3 stage?',
  'What\'s my reply rate so far?',
]

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  async function send(text?: string) {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    setMessages(ms => [...ms, { role: 'user', text: msg }])
    setLoading(true)
    try {
      const r = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg })
      })
      const j = await r.json()
      setMessages(ms => [...ms, { role: 'assistant', text: j.ok ? j.text : 'Error: ' + j.error }])
    } catch { setMessages(ms => [...ms, { role: 'assistant', text: 'Something went wrong.' }]) }
    finally { setLoading(false) }
  }

  return (
    <div className="flex flex-col min-h-screen md:pl-[220px]" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <div className="px-5 pt-14 pb-4">
        <h1 className="text-[28px] font-bold" style={{ color: 'var(--t1)' }}>Assistant</h1>
        <p className="text-[14px] mt-1" style={{ color: 'var(--t3)' }}>Ask anything about your pipeline</p>
      </div>

      {/* Messages */}
      <div className="flex-1 px-5 pb-4 flex flex-col gap-3">
        {messages.length === 0 && (
          <div className="flex flex-col gap-2 mt-2">
            <p className="text-[13px] font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--t3)' }}>Suggestions</p>
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => send(s)}
                className="text-left rounded-2xl px-4 py-3 text-[14px]"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--t2)' }}>
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
            <div className="max-w-[85%] rounded-2xl px-4 py-3 text-[14px] leading-relaxed"
              style={{
                background: m.role === 'user' ? 'var(--blue)' : 'var(--surface)',
                color: m.role === 'user' ? 'white' : 'var(--t1)',
                border: m.role === 'assistant' ? '1px solid var(--border)' : 'none'
              }}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl px-4 py-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div className="flex gap-1">
                {[0,1,2].map(i => <span key={i} className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'var(--t3)', animationDelay: i*0.15+'s' }}/>)}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      {/* Input */}
      <div className="sticky bottom-16 px-5 pb-4">
        <div className="flex gap-2 rounded-2xl px-4 py-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <input
            className="flex-1 bg-transparent text-[14px] outline-none"
            style={{ color: 'var(--t1)' }}
            placeholder="Ask about your pipeline..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          />
          <button onClick={() => send()} disabled={!input.trim() || loading}
            className="rounded-xl px-3 py-1.5"
            style={{ background: input.trim() ? 'var(--blue)' : 'var(--border)' }}>
            <Send size={14} color="white"/>
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}