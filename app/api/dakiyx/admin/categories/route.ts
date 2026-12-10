import { NextResponse } from 'next/server'
import { getMarketplaceViewer, hasPermission, recordAuditLog } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { slugifyText } from '@/lib/dakiyx/format'

export async function POST(req: Request) {
  const viewer = await getMarketplaceViewer()
  if (!viewer.user || !viewer.adminRole || !hasPermission(viewer, 'taxonomy.manage')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const table = body.kind === 'professional'
    ? 'marketplace_professional_categories'
    : 'marketplace_project_categories'
  const action = String(body.action || 'create')
  const adminSb = createServiceRoleSupabase()

  if (action === 'toggle') {
    const id = String(body.id || '')
    const isActive = Boolean(body.isActive)
    const { data, error } = await adminSb
      .from(table)
      .update({ is_active: isActive })
      .eq('id', id)
      .select('*')
      .single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    await recordAuditLog({
      actorId: viewer.user.id,
      actorRole: viewer.adminRole,
      action: 'category.toggled',
      entityType: table,
      entityId: id,
      newState: { is_active: isActive },
    })
    return NextResponse.json({ ok: true, category: data })
  }

  const name = String(body.name || '').trim()
  const description = String(body.description || '').trim()
  if (name.length < 2) {
    return NextResponse.json({ error: 'Category name is required' }, { status: 400 })
  }

  const { data, error } = await adminSb
    .from(table)
    .insert({
      name,
      slug: slugifyText(name),
      description: description || null,
      is_active: true,
    })
    .select('*')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await recordAuditLog({
    actorId: viewer.user.id,
    actorRole: viewer.adminRole,
    action: 'category.created',
    entityType: table,
    entityId: data.id,
    newState: { name },
  })
  return NextResponse.json({ ok: true, category: data }, { status: 201 })
}
