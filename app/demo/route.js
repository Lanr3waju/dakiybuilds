import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

function getOrigin(request) {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
  const proto = request.headers.get('x-forwarded-proto') || 'https'
  return host ? `${proto}://${host}` : new URL(request.url).origin
}

export async function GET(request) {
  const search = request.nextUrl?.search || ''
  return NextResponse.redirect(new URL(`/auth/demo${search}`, getOrigin(request)))
}

export async function POST(request) {
  return GET(request)
}
