import { NextResponse } from 'next/server'
import { getMarketplaceViewer, hasPermission, recordAuditLog } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'

export async function POST(req: Request) {
  const viewer = await getMarketplaceViewer()
  if (!viewer.user || !viewer.adminRole || !hasPermission(viewer, 'settings.manage')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const key = String(body.settingKey || '').trim()
  const value = body.settingValue

  if (!key || typeof value !== 'object' || value === null) {
    return NextResponse.json({ error: 'Invalid setting payload' }, { status: 400 })
  }

  const adminSb = createServiceRoleSupabase()
  const { data: prev } = await adminSb
    .from('marketplace_platform_settings')
    .select('setting_value')
    .eq('setting_key', key)
    .maybeSingle()

  const { data: updated, error } = await adminSb
    .from('marketplace_platform_settings')
    .upsert(
      {
        setting_key: key,
        setting_value: value,
        updated_by: viewer.user.id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'setting_key' }
    )
    .select('*')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await recordAuditLog({
    actorId: viewer.user.id,
    actorRole: viewer.adminRole,
    action: 'settings.updated',
    entityType: 'marketplace_platform_settings',
    entityId: updated.id,
    previousState: prev?.setting_value || null,
    newState: value,
    reason: `Updated ${key}`,
  })

  return NextResponse.json({ ok: true, setting: updated })
}
