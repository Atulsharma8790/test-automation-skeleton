import { NextResponse } from 'next/server'
export async function POST(req: Request) {
  const { code } = await req.json()
  if (code === process.env.ACCESS_PASSCODE) return NextResponse.json({ ok: true })
  return NextResponse.json({ ok: false }, { status: 401 })
}
