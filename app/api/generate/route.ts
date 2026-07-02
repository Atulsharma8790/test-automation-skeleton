import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { verifyPasscode, unauthorizedResponse } from '@/lib/auth'
import { buildPrompt } from '@/lib/prompts'
import type { SkeletonInput, SkeletonFile } from '@/lib/types'

const client = new Anthropic()

export async function POST(req: Request) {
  if (!verifyPasscode(req)) return unauthorizedResponse()
  const input: SkeletonInput = await req.json()
  if (!input.projectName || !input.testTool || !input.language) {
    return NextResponse.json({ error: 'Project name, test tool, and language are required' }, { status: 400 })
  }

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 8192,
    messages: [{ role: 'user', content: buildPrompt(input) }],
  })
  const text = message.content[0].type === 'text' ? message.content[0].text : ''

  try {
    // Extract JSON from PART 1 (everything before the first file block)
    const jsonPart = text.split(/\/\/ FILE:/)[0]
    const jsonMatch = jsonPart.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON found')
    const parsed = JSON.parse(jsonMatch[0])

    // Extract files from PART 2
    const files: SkeletonFile[] = []
    const fileRegex = /\/\/ FILE: (.+?)\n```(?:\w+)?\n([\s\S]*?)```/g
    let m: RegExpExecArray | null
    while ((m = fileRegex.exec(text)) !== null) {
      const path = m[1].trim()
      const content = m[2].trim()
      const ext = path.split('.').pop() ?? ''
      const category =
        path.includes('ci') || path.includes('.yml') || path.includes('pipeline') ? 'ci'
        : path.includes('fixture') || path.includes('data/') ? 'fixture'
        : path.includes('helper') || path.includes('util') || path.includes('page') ? 'helper'
        : path.includes('README') || path.includes('.md') ? 'docs'
        : path.includes('config') || ext === 'json' || path.includes('.env') ? 'config'
        : 'test'
      files.push({ path, content, description: '', category })
    }
    parsed.files = files

    return NextResponse.json(parsed)
  } catch (err) {
    console.error('Parse error:', err, '\nRaw:', text.slice(0, 500))
    return NextResponse.json({ error: 'Failed to parse AI response. Please try again.' }, { status: 500 })
  }
}
