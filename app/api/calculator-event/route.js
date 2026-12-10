import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json(
    { error: 'DakiyCalculator has been retired and replaced by DakiyX at https://dakiybuilds.online.' },
    { status: 410 }
  )
}
