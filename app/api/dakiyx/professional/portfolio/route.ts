import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'

const portfolioSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().max(2000).optional().default(''),
  projectCategoryId: z.string().uuid().optional().nullable().default(null),
  location: z.string().trim().max(150).optional().default(''),
  completionDate: z.string().optional().default(''),
  mediaPaths: z.array(z.string()).max(8).default([]),
  visibility: z.enum(['public', 'private']).default('public'),
})

export async function POST(req: Request) {
  const viewer = await getMarketplaceViewer()
  if (!viewer.user || !viewer.professionalProfileId) {
    return NextResponse.json({ error: 'Professional profile required' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const parsed = portfolioSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid portfolio item' },
      { status: 400 }
    )
  }

  const adminSb = createServiceRoleSupabase()
  const { data, error } = await adminSb
    .from('marketplace_professional_portfolios')
    .insert({
      professional_id: viewer.professionalProfileId,
      title: parsed.data.title,
      description: parsed.data.description || null,
      project_category_id: parsed.data.projectCategoryId || null,
      location: parsed.data.location || null,
      completion_date: parsed.data.completionDate || null,
      media_paths: parsed.data.mediaPaths,
      visibility: parsed.data.visibility,
    })
    .select('*')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, item: data }, { status: 201 })
}

export async function DELETE(req: Request) {
  const viewer = await getMarketplaceViewer()
  if (!viewer.user || !viewer.professionalProfileId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const id = new URL(req.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  const adminSb = createServiceRoleSupabase()
  const { error } = await adminSb
    .from('marketplace_professional_portfolios')
    .delete()
    .eq('id', id)
    .eq('professional_id', viewer.professionalProfileId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
