'use client'
import { useState } from 'react'
import { Sparkles, Loader2 } from 'lucide-react'
import type { SkeletonInput } from '@/lib/types'
import { EXAMPLE_INPUT, TEST_TOOLS, LANGUAGES, CI_TOOLS, FEATURES } from '@/lib/config'

interface Props { onGenerate: (input: SkeletonInput) => void; isLoading: boolean }

const EMPTY: SkeletonInput = {
  projectName: '', appDescription: '', testTool: 'Playwright', language: 'TypeScript',
  framework: '', ciTool: 'GitHub Actions', features: [], additionalContext: '',
}

export default function SkeletonForm({ onGenerate, isLoading }: Props) {
  const [form, setForm] = useState<SkeletonInput>(EMPTY)
  function set<K extends keyof SkeletonInput>(k: K, v: SkeletonInput[K]) { setForm(f => ({ ...f, [k]: v })) }
  function toggleFeature(f: string) {
    setForm(prev => ({ ...prev, features: prev.features.includes(f) ? prev.features.filter(x => x !== f) : [...prev.features, f] }))
  }

  const availableLangs = LANGUAGES[form.testTool] ?? []
  const canSubmit = form.projectName.trim() && form.appDescription.trim() && form.testTool && form.language

  return (
    <div className="rounded-2xl p-6 space-y-5" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)' }}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Project Details</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>Describe your stack — AI generates a complete, runnable test automation framework</p>
        </div>
        <button onClick={() => setForm(EXAMPLE_INPUT)} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium" style={{ background: 'rgba(59,130,246,0.1)', color: '#93C5FD', border: '1px solid rgba(59,130,246,0.25)' }}>
          <Sparkles size={12} /> Load Example
        </button>
      </div>

      {/* Project name + description */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Project Name <span style={{ color: 'var(--accent-blue)' }}>*</span></label>
          <input value={form.projectName} onChange={e => set('projectName', e.target.value)} placeholder="e.g. ShopStream E2E" className="input-themed" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>App Description & Stack <span style={{ color: 'var(--accent-blue)' }}>*</span></label>
          <input value={form.appDescription} onChange={e => set('appDescription', e.target.value)} placeholder="e.g. Next.js frontend + Node.js REST API + PostgreSQL, JWT auth, deployed on AWS…" className="input-themed" />
        </div>
      </div>

      {/* Tool + Language + CI */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Test Tool <span style={{ color: 'var(--accent-blue)' }}>*</span></label>
          <select value={form.testTool} onChange={e => { set('testTool', e.target.value); set('language', LANGUAGES[e.target.value]?.[0] ?? 'TypeScript') }} className="input-themed">
            {TEST_TOOLS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Language <span style={{ color: 'var(--accent-blue)' }}>*</span></label>
          <select value={form.language} onChange={e => set('language', e.target.value)} className="input-themed">
            {availableLangs.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>CI/CD Pipeline</label>
          <select value={form.ciTool} onChange={e => set('ciTool', e.target.value)} className="input-themed">
            {CI_TOOLS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Framework */}
      <div>
        <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>App Framework / Tech Stack Detail</label>
        <input value={form.framework} onChange={e => set('framework', e.target.value)} placeholder="e.g. Next.js 14, Spring Boot 3, Django 4, .NET 8, React + Vite…" className="input-themed" />
      </div>

      {/* Features */}
      <div>
        <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Extra Features to Include</label>
        <div className="flex flex-wrap gap-2">
          {FEATURES.map(f => {
            const active = form.features.includes(f)
            return (
              <button key={f} type="button" onClick={() => toggleFeature(f)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                style={active
                  ? { background: 'rgba(59,130,246,0.15)', color: '#93C5FD', border: '1px solid rgba(59,130,246,0.4)' }
                  : { background: 'var(--bg-elevated)', color: 'var(--text-dimmer)', border: '1px solid var(--border-default)' }}>
                {f}
              </button>
            )
          })}
        </div>
      </div>

      {/* Context */}
      <div>
        <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Additional Context <span style={{ color: 'var(--text-dimmer)' }}>(optional)</span></label>
        <textarea value={form.additionalContext} onChange={e => set('additionalContext', e.target.value)} rows={2}
          placeholder="Multi-environment? Parallel execution? Specific test patterns? Authentication flows? Database seeding?"
          className="input-themed resize-y" />
      </div>

      <button onClick={() => onGenerate(form)} disabled={!canSubmit || isLoading}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white disabled:opacity-40"
        style={{ background: 'var(--accent-grad)' }}>
        {isLoading
          ? <><Loader2 size={16} className="animate-spin" /> Generating Framework…</>
          : <><Sparkles size={16} /> Generate Test Automation Skeleton</>}
      </button>
    </div>
  )
}
