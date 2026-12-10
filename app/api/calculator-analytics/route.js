import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json(
    { error: 'DakiyCalculator analytics has been retired. Marketplace analytics is available inside /admin/analytics.' },
    { status: 410 }
  )
}
