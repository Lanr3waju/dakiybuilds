import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { checkRateLimit } from '@/lib/dakiyx/rateLimit'

const reportSchema = z.object({
  reportedEntityType: z.enum(['professional', 'client', 'project', 'proposal', 'review']),
  reportedEntityId: z.string().uuid(),
  reason: z.enum([
    'suspicious_professional',
    'fraudulent_project',
    'misleading_qualifications',
    'spam',
    'inappropriate_content',
    'harassment',
    'fake_portfolio',
    'other',
  ]),
  description: z.string().trim().min(10).max(2000),
  reporterEmail: z.string().trim().email().optional().or(z.literal('')),
})

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
    const rl = checkRateLimit({ key: `report:${ip}`, limit: 10, windowMs: 60 * 60 * 1000 })
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Too many reports submitted recently.' }, { status: 429 })
    }

    const body = await req.json().catch(() => ({}))
    const parsed = reportSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid report data' },
        { status: 400 }
      )
    }

    const viewer = await getMarketplaceViewer()
    const adminSb = createServiceRoleSupabase()

    const { data: created, error: insertErr } = await adminSb
      .from('marketplace_reports')
      .insert({
        reporter_user_id: viewer.user?.id || null,
        reporter_email: viewer.user?.email || parsed.data.reporterEmail || null,
        reported_entity_type: parsed.data.reportedEntityType,
        reported_entity_id: parsed.data.reportedEntityId,
        reason: parsed.data.reason,
        description: parsed.data.description,
        report_status: 'open',
      })
      .select('id, report_status')
      .single()

    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 500 })
    }

    return NextResponse.json({ ok: true, report: created }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error' },
      { status: 500 }
    )
  }
}
