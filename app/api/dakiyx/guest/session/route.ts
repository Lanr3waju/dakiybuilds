import { NextResponse } from 'next/server'
import crypto from 'node:crypto'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const rawToken = (url.searchParams.get('token') || '').trim()

  if (!rawToken || rawToken.length < 32) {
    return NextResponse.redirect(new URL('/client?error=invalid_token', req.url))
  }

  const hash = crypto.createHash('sha256').update(rawToken).digest('hex')
  const adminSb = createServiceRoleSupabase()
  const { data: tok } = await adminSb
    .from('marketplace_guest_access_tokens')
    .select('id, guest_identity_id, expires_at, revoked_at')
    .eq('token_hash', hash)
    .is('revoked_at', null)
    .maybeSingle()

  if (!tok || new Date(tok.expires_at).getTime() <= Date.now()) {
    return NextResponse.redirect(new URL('/client?error=expired_token', req.url))
  }

  const res = NextResponse.redirect(new URL('/client', req.url))
  res.cookies.set('dakiyx_guest_token', rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 60,
  })
  return res
}
