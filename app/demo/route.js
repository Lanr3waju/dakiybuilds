import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request) {
  const search = request.nextUrl?.search || ''
  return NextResponse.redirect(new URL(`/auth/demo${search}`, request.url))
}

export async function POST(request) {
  return GET(request)
}

