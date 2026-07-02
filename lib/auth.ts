export function verifyPasscode(req: Request): boolean {
  const code = req.headers.get('x-access-code')
  return code === process.env.ACCESS_PASSCODE
}

export function unauthorizedResponse() {
  return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } })
}
