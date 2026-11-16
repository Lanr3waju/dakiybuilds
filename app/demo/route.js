import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request) {
  return NextResponse.redirect(new URL('/auth/demo', request.url))
}

export async function POST(request) {
  return GET(request)
}

