import { NextResponse } from 'next/server'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'

export async function POST(req: Request) {
  const viewer = await getMarketplaceViewer()
  if (!viewer.user || !viewer.professionalProfileId) {
    return NextResponse.json({ error: 'Professional account required' }, { status: 401 })
  }

  const body = await req.json().catch(() => ({}))
  const projectId = String(body.projectId || '')
  if (!projectId) {
    return NextResponse.json({ error: 'projectId required' }, { status: 400 })
  }

  const adminSb = createServiceRoleSupabase()
  const { data: existing } = await adminSb
    .from('marketplace_saved_projects')
    .select('id')
    .eq('professional_id', viewer.professionalProfileId)
    .eq('project_id', projectId)
    .maybeSingle()

  if (existing) {
    await adminSb.from('marketplace_saved_projects').delete().eq('id', existing.id)
    return NextResponse.json({ saved: false })
  }

  await adminSb.from('marketplace_saved_projects').insert({
    professional_id: viewer.professionalProfileId,
    project_id: projectId,
  })
  return NextResponse.json({ saved: true })
}
