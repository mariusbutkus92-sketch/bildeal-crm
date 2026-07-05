'use client'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type Lang = 'da' | 'en'

interface LangCtx { lang: Lang; setLang: (l: Lang) => void }
const LangContext = createContext<LangCtx>({ lang: 'da', setLang: () => {} })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('da')
  useEffect(() => {
    const saved = localStorage.getItem('lang') as Lang
    if (saved === 'en' || saved === 'da') setLangState(saved)
  }, [])
  function setLang(l: Lang) {
    setLangState(l)
    localStorage.setItem('lang', l)
  }
  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>
}

export function useLang() {
  return useContext(LangContext)
}