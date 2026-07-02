'use client'
import { createContext, useContext, useEffect, useState } from 'react'
const SESSION_KEY = 'skeleton_access_code'
interface AuthCtx { isUnlocked: boolean; unlock: (code: string) => Promise<{ ok: boolean }>; lock: () => void; getHeaders: () => Record<string, string> }
const Ctx = createContext<AuthCtx>({ isUnlocked: false, unlock: async () => ({ ok: false }), lock: () => {}, getHeaders: () => ({}) })
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [passcode, setPasscode] = useState<string | null>(null)
  useEffect(() => { const s = sessionStorage.getItem(SESSION_KEY); if (s) setPasscode(s) }, [])
  async function unlock(code: string) {
    const res = await fetch('/api/auth/validate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) })
    if (res.ok) { sessionStorage.setItem(SESSION_KEY, code); setPasscode(code); return { ok: true } }
    return { ok: false }
  }
  function lock() { sessionStorage.removeItem(SESSION_KEY); setPasscode(null) }
  const getHeaders = () => (passcode ? { 'x-access-code': passcode } : {}) as Record<string, string>
  return <Ctx.Provider value={{ isUnlocked: !!passcode, unlock, lock, getHeaders }}>{children}</Ctx.Provider>
}
export const useAuth = () => useContext(Ctx)
