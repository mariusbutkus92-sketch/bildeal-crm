'use client'

import { Search } from 'lucide-react'
import { useState } from 'react'

export default function SearchBar() {
  const [value, setValue] = useState('')
  return (
    <div className="px-5 pt-3">
      <div
        className="flex items-center gap-2 rounded-xl px-3.5"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          height: 40,
        }}
      >
        <Search size={18} style={{ color: 'var(--t3)' }} />
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Søg firmaer, kontakter…"
          className="w-full bg-transparent text-[15px] outline-none placeholder:opacity-100"
          style={{ color: 'var(--t1)' }}
        />
      </div>
    </div>
  )
}
