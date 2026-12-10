import { NextResponse } from 'next/server'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  const viewer = await getMarketplaceViewer()
  return NextResponse.json({
    authenticated: Boolean(viewer.user),
    account: viewer.account,
    adminRole: viewer.adminRole,
    adminPermissions: viewer.adminPermissions,
    professionalComplete: viewer.professionalComplete,
  })
}
