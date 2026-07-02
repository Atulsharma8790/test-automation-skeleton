'use client'
import { useState } from 'react'
import JSZip from 'jszip'
import {
  Download, RefreshCw, Copy, Check, ChevronDown, ChevronRight,
  FileCode, Folder, GitBranch, GitFork, Terminal, Pencil, X, PackageOpen,
} from 'lucide-react'
import type { SkeletonOutput, SkeletonInput, SkeletonFile, FolderNode } from '@/lib/types'
import GitPushModal from './GitPushModal'

interface Props { output: SkeletonOutput; input: SkeletonInput; onReset: () => void }

const CAT_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  config:  { bg: 'rgba(59,130,246,0.12)',  text: '#60A5FA', label: '⚙ Config' },
  test:    { bg: 'rgba(99,102,241,0.12)',   text: '#93C5FD', label: '🧪 Test' },
  helper:  { bg: 'rgba(139,92,246,0.12)',   text: '#A78BFA', label: '🔧 Helper' },
  fixture: { bg: 'rgba(245,158,11,0.12)',   text: '#FCD34D', label: '📦 Fixture' },
  ci:      { bg: 'rgba(249,115,22,0.12)',   text: '#FDBA74', label: '🔄 CI' },
  docs:    { bg: 'rgba(100,116,139,0.12)',  text: '#94A3B8', label: '📄 Docs' },
}

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)' }}>
      <button className="w-full flex items-center justify-between px-5 py-3 border-b"
        style={{ borderColor: open ? 'var(--border-default)' : 'transparent', background: 'var(--bg-elevated)' }}
        onClick={() => setOpen(o => !o)}>
        <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{title}</h3>
        {open ? <ChevronDown size={14} style={{ color: 'var(--text-dimmer)' }} /> : <ChevronRight size={14} style={{ color: 'var(--text-dimmer)' }} />}
      </button>
      {open && <div className="p-5">{children}</div>}
    </div>
  )
}

function CopyBtn({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  function copy() { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  return (
    <button onClick={copy} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium shrink-0"
      style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-default)' }}>
      {copied ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> {label}</>}
    </button>
  )
}

function TreeNode({ node, depth = 0 }: { node: FolderNode; depth?: number }) {
  const [open, setOpen] = useState(depth < 2)
  return (
    <div style={{ marginLeft: depth * 16 }}>
      <div className="flex items-center gap-1.5 py-0.5 cursor-pointer" onClick={() => node.type === 'folder' && setOpen(o => !o)}>
        {node.type === 'folder'
          ? <><Folder size={13} style={{ color: 'var(--accent-blue)' }} />
              <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{node.name}/</span>
              {node.children && (open ? <ChevronDown size={11} style={{ color: 'var(--text-dimmer)' }} /> : <ChevronRight size={11} style={{ color: 'var(--text-dimmer)' }} />)}</>
          : <><FileCode size={12} style={{ color: 'var(--text-dimmer)' }} />
              <span className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>{node.name}</span></>
        }
        {node.description && <span className="text-[10px] ml-1 hidden sm:inline" style={{ color: 'var(--text-dimmer)' }}>— {node.description}</span>}
      </div>
      {node.type === 'folder' && open && node.children?.map((c, i) => <TreeNode key={i} node={c} depth={depth + 1} />)}
    </div>
  )
}

function FileCard({ file, editMode, onChange }: { file: SkeletonFile; editMode: boolean; onChange: (content: string) => void }) {
  const [open, setOpen] = useState(false)
  const s = CAT_STYLE[file.category] ?? CAT_STYLE.test
  return (
    <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border-default)' }}>
      <div className="flex items-center gap-2 px-4 py-2.5 cursor-pointer" style={{ background: 'var(--bg-elevated)' }} onClick={() => setOpen(o => !o)}>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0" style={{ background: s.bg, color: s.text }}>{s.label}</span>
        <code className="text-xs font-mono flex-1 truncate" style={{ color: 'var(--text-primary)' }}>{file.path}</code>
        <div className="flex items-center gap-2 shrink-0" onClick={e => e.stopPropagation()}>
          {editMode && <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold" style={{ background: 'rgba(99,102,241,0.15)', color: '#A5B4FC' }}>✏ editable</span>}
          <CopyBtn text={file.content} />
          {open ? <ChevronDown size={13} style={{ color: 'var(--text-dimmer)' }} /> : <ChevronRight size={13} style={{ color: 'var(--text-dimmer)' }} />}
        </div>
      </div>
      {open && (
        editMode
          ? <textarea
              value={file.content}
              onChange={e => onChange(e.target.value)}
              rows={Math.min(Math.max(file.content.split('\n').length + 2, 10), 40)}
              className="w-full code-block rounded-none border-t-0 rounded-b-xl resize-y outline-none"
              style={{ borderTop: '1px solid var(--border-default)' }}
              spellCheck={false}
            />
          : <pre className="code-block rounded-none border-t-0 rounded-b-xl">{file.content}</pre>
      )}
    </div>
  )
}

function buildShellScript(files: SkeletonFile[], projectName: string): string {
  const slug = projectName.toLowerCase().replace(/\s+/g, '-')
  const lines = [
    `#!/usr/bin/env bash`,
    `# Generated by Test Automation Skeleton AI`,
    `# Run: bash bootstrap.sh`,
    ``,
    `set -e`,
    `ROOT="${slug}"`,
    `mkdir -p "$ROOT"`,
    `cd "$ROOT"`,
    ``,
  ]
  for (const file of files) {
    const dir = file.path.includes('/') ? file.path.split('/').slice(0, -1).join('/') : ''
    if (dir) lines.push(`mkdir -p "${dir}"`)
    lines.push(`cat > "${file.path}" << 'SKELETON_EOF'`)
    lines.push(file.content)
    lines.push(`SKELETON_EOF`)
    lines.push(``)
  }
  lines.push(`echo "✅ Skeleton created in $ROOT/"`)
  return lines.join('\n')
}

async function downloadZip(files: SkeletonFile[], projectName: string) {
  const zip = new JSZip()
  const slug = projectName.toLowerCase().replace(/\s+/g, '-')
  for (const file of files) {
    zip.file(file.path, file.content)
  }
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = `${slug}-skeleton.zip`; a.click(); URL.revokeObjectURL(url)
}

function exportMarkdown(output: SkeletonOutput, input: SkeletonInput): string {
  return [
    `# ${input.projectName} — Test Automation Framework`,
    `> Generated by Test Automation Skeleton AI`,
    ``, `## Overview`, output.overview,
    ``, `## Setup`, ...output.setupCommands.map(c => `\`\`\`bash\n${c}\n\`\`\``),
    ``, `## Run Commands`, ...Object.entries(output.runCommands).map(([k, v]) => `### ${k}\n\`\`\`bash\n${v}\n\`\`\``),
    ``, `## Best Practices`, ...output.bestPractices.map(b => `- ${b}`),
    ``, `## Next Steps`, ...output.nextSteps.map(n => `- [ ] ${n}`),
    ``, `---`, `## Generated Files`,
    ...output.files.flatMap(f => [``, `### ${f.path}`, '```', f.content, '```']),
  ].join('\n')
}

export default function SkeletonReport({ output, input, onReset }: Props) {
  const [files, setFiles] = useState<SkeletonFile[]>(output.files)
  const [editMode, setEditMode] = useState(false)
  const [gitModal, setGitModal] = useState<'github' | 'gitlab' | null>(null)

  function updateFile(idx: number, content: string) {
    setFiles(prev => prev.map((f, i) => i === idx ? { ...f, content } : f))
  }

  function handleExportMd() {
    const blob = new Blob([exportMarkdown({ ...output, files }, input)], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob); const a = document.createElement('a')
    a.href = url; a.download = `${input.projectName.toLowerCase().replace(/\s+/g, '-')}-skeleton.md`; a.click(); URL.revokeObjectURL(url)
  }

  const byCategory = files.reduce<Record<string, { file: SkeletonFile; idx: number }[]>>((acc, f, idx) => {
    acc[f.category] = [...(acc[f.category] ?? []), { file: f, idx }]; return acc
  }, {})

  return (
    <div className="space-y-4">
      {/* Summary banner */}
      <div className="rounded-2xl p-5" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)' }}>
        <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
          <div>
            <h1 className="text-xl font-black mb-1" style={{ color: 'var(--text-primary)' }}>🧪 {input.projectName} — Framework Skeleton</h1>
            <div className="flex items-center gap-3 flex-wrap text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span>🛠 {input.testTool}</span>
              <span>📝 {input.language}</span>
              <span>🔄 {input.ciTool}</span>
              <span>📁 {files.length} files</span>
              {editMode && <span className="font-semibold px-2 py-0.5 rounded" style={{ background: 'rgba(99,102,241,0.15)', color: '#A5B4FC' }}>✏ Edit mode on</span>}
            </div>
          </div>
          <button onClick={onReset} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white shrink-0" style={{ background: 'var(--accent-grad)' }}>
            <RefreshCw size={14} /> New Skeleton
          </button>
        </div>

        {/* ── Action bar ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {/* ZIP */}
          <button onClick={() => downloadZip(files, input.projectName)}
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white col-span-2 sm:col-span-1"
            style={{ background: 'linear-gradient(135deg,#3B82F6,#6366F1)' }}>
            <PackageOpen size={16} /> Download ZIP
          </button>

          {/* GitHub */}
          <button onClick={() => setGitModal('github')}
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'linear-gradient(135deg,#24292E,#40444b)' }}>
            <GitBranch size={16} /> Push to GitHub
          </button>

          {/* GitLab */}
          <button onClick={() => setGitModal('gitlab')}
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'linear-gradient(135deg,#E24329,#FC6D26)' }}>
            <GitFork size={16} /> Push to GitLab
          </button>

          {/* Shell bootstrap */}
          <CopyBtn text={buildShellScript(files, input.projectName)} label="Copy Shell Script" />

          {/* Edit mode toggle */}
          <button onClick={() => setEditMode(m => !m)}
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold"
            style={editMode
              ? { background: 'rgba(99,102,241,0.2)', color: '#A5B4FC', border: '1px solid rgba(99,102,241,0.4)' }
              : { background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-default)' }}>
            {editMode ? <><X size={14} /> Exit Edit Mode</> : <><Pencil size={14} /> Edit Files</>}
          </button>

          {/* Export Markdown */}
          <button onClick={handleExportMd}
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold"
            style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-default)' }}>
            <Download size={14} /> Export .md
          </button>
        </div>

        {editMode && (
          <p className="text-xs mt-3 px-3 py-2 rounded-lg" style={{ background: 'rgba(99,102,241,0.08)', color: '#A5B4FC' }}>
            ✏ <strong>Edit mode</strong> — expand any file below and edit its content directly. Changes are reflected in ZIP, GitHub push, and shell script exports.
          </p>
        )}
      </div>

      {/* Overview */}
      <Section title="🎯 Framework Overview">
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{output.overview}</p>
      </Section>

      {/* Folder tree */}
      <Section title="📁 Folder Structure">
        <div className="space-y-0.5">
          {output.folderTree.map((node, i) => <TreeNode key={i} node={node} />)}
        </div>
      </Section>

      {/* Setup + Run */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Section title="⚡ Setup Commands">
          <div className="space-y-2">
            {output.setupCommands.map((cmd, i) => (
              <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg" style={{ background: 'var(--bg-elevated)' }}>
                <Terminal size={12} style={{ color: 'var(--text-dimmer)', flexShrink: 0 }} />
                <pre className="text-xs font-mono flex-1 truncate" style={{ color: '#93C5FD' }}>{cmd}</pre>
                <CopyBtn text={cmd} />
              </div>
            ))}
          </div>
        </Section>
        <Section title="▶️ Run Commands">
          <div className="space-y-2">
            {Object.entries(output.runCommands).map(([label, cmd], i) => (
              <div key={i} className="p-2.5 rounded-lg" style={{ background: 'var(--bg-elevated)' }}>
                <p className="text-[10px] font-semibold mb-1" style={{ color: 'var(--text-dimmer)' }}>{label}</p>
                <div className="flex items-center gap-2">
                  <pre className="text-xs font-mono flex-1 truncate" style={{ color: '#93C5FD' }}>{cmd}</pre>
                  <CopyBtn text={cmd} />
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* Generated Files by category */}
      {(['ci', 'config', 'test', 'helper', 'fixture', 'docs'] as const).map(cat => {
        const entries = byCategory[cat]
        if (!entries?.length) return null
        const s = CAT_STYLE[cat]
        return (
          <Section key={cat} title={`${s.label} Files (${entries.length})`}>
            <div className="space-y-2">
              {entries.map(({ file, idx }) => (
                <FileCard key={idx} file={file} editMode={editMode} onChange={content => updateFile(idx, content)} />
              ))}
            </div>
          </Section>
        )
      })}

      {/* Best practices + Next steps */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Section title="✅ Best Practices">
          <ul className="space-y-1.5">
            {output.bestPractices.map((b, i) => (
              <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                <span style={{ color: 'var(--accent-blue)' }} className="shrink-0">✓</span>{b}
              </li>
            ))}
          </ul>
        </Section>
        <Section title="🚀 Next Steps">
          <ul className="space-y-1.5">
            {output.nextSteps.map((n, i) => (
              <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                <span style={{ color: 'var(--accent-indigo)' }} className="shrink-0">→</span>{n}
              </li>
            ))}
          </ul>
        </Section>
      </div>

      {/* Git modal */}
      {gitModal && (
        <GitPushModal
          files={files}
          projectName={input.projectName}
          provider={gitModal}
          onClose={() => setGitModal(null)}
        />
      )}
    </div>
  )
}
