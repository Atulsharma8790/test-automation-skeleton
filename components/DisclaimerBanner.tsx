'use client'
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
export default function DisclaimerBanner() {
  const [visible, setVisible] = useState(false)
  useEffect(() => { if (!sessionStorage.getItem('skeleton_disclaimer_dismissed')) setVisible(true) }, [])
  if (!visible) return null
  return (
    <div className="w-full flex items-center justify-between gap-4 px-4 py-2.5" style={{ background: 'rgba(99,102,241,0.1)', borderBottom: '1px solid rgba(99,102,241,0.2)', color: '#A5B4FC' }}>
      <p className="flex-1 text-center text-xs"><strong>AI-generated scaffolds</strong> are a starting point — review generated files, update environment variables, and validate CI config before committing to your repository.</p>
      <button onClick={() => { sessionStorage.setItem('skeleton_disclaimer_dismissed', '1'); setVisible(false) }} className="shrink-0 opacity-70 hover:opacity-100"><X size={14} /></button>
    </div>
  )
}
