import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { dispatchMarketplaceEmail } from '@/lib/dakiyx/email'
import { checkRateLimit } from '@/lib/dakiyx/rateLimit'

const proposalSchema = z.object({
  projectId: z.string().uuid(),
  proposedPrice: z.number().nonnegative(),
  currency: z.string().trim().length(3).toUpperCase(),
  estimatedDuration: z.string().trim().min(2).max(120),
  commencementDate: z.string().optional().default(''),
  methodology: z.string().trim().min(15).max(4000),
  scopeOfWork: z.string().trim().min(15).max(4000),
  relevantExperience: z.string().trim().max(3000).optional().default(''),
  introMessage: z.string().trim().min(10).max(2000),
  portfolioItemIds: z.array(z.string().uuid()).max(10).optional().default([]),
  asDraft: z.boolean().optional().default(false),
  attachments: z
    .array(
      z.object({
        filePath: z.string().min(3),
        fileName: z.string().min(1),
        mimeType: z.string().min(3),
        fileSize: z.number().int().positive(),
      })
    )
    .max(5)
    .optional()
    .default([]),
})

export async function POST(req: Request) {
  try {
    const viewer = await getMarketplaceViewer()
    if (!viewer.user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    if (viewer.account && viewer.account.account_status !== 'active') {
      return NextResponse.json({ error: 'Your account is currently restricted.' }, { status: 403 })
    }
    if (!viewer.professionalProfileId || !viewer.professionalComplete) {
      return NextResponse.json(
        {
          error:
            'Please complete your minimum professional profile details before submitting a proposal.',
          requiresProfileCompletion: true,
        },
        { status: 403 }
      )
    }

    const rl = checkRateLimit({
      key: `proposal-submit:${viewer.user.id}`,
      limit: 15,
      windowMs: 60 * 60 * 1000,
    })
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Proposal rate limit reached. Try again in ${rl.retryAfterSeconds}s.` },
        { status: 429 }
      )
    }

    const body = await req.json().catch(() => ({}))
    const parsed = proposalSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid proposal submission' },
        { status: 400 }
      )
    }

    const input = parsed.data
    const adminSb = createServiceRoleSupabase()

    // Ensure project is open for proposals and bidder isn't project owner
    const { data: project } = await adminSb
      .from('marketplace_projects')
      .select('id, title, reference_code, client_user_id, guest_identity_id, project_status, moderation_status, country')
      .eq('id', input.projectId)
      .single()

    if (
      !project ||
      project.moderation_status !== 'approved' ||
      !['published', 'open_for_proposals', 'proposal_under_review'].includes(project.project_status)
    ) {
      return NextResponse.json(
        { error: 'This project is not currently accepting proposals.' },
        { status: 400 }
      )
    }

    if (project.client_user_id && project.client_user_id === viewer.user.id) {
      return NextResponse.json(
        { error: 'You cannot submit a proposal on your own project.' },
        { status: 400 }
      )
    }

    // Check duplicate active proposal
    const { data: existing } = await adminSb
      .from('marketplace_proposals')
      .select('id, proposal_status')
      .eq('project_id', input.projectId)
      .eq('professional_id', viewer.professionalProfileId)
      .not('proposal_status', 'in', '("withdrawn","rejected","expired","removed_by_admin")')
      .maybeSingle()

    if (existing) {
      return NextResponse.json(
        { error: 'You already have an active proposal on this project. Edit or withdraw it from your portal.' },
        { status: 409 }
      )
    }

    const status = input.asDraft ? 'draft' : 'submitted'
    const nowIso = new Date().toISOString()

    const { data: created, error: insertErr } = await adminSb
      .from('marketplace_proposals')
      .insert({
        project_id: input.projectId,
        professional_id: viewer.professionalProfileId,
        proposed_price: input.proposedPrice,
        currency: input.currency,
        estimated_duration: input.estimatedDuration,
        commencement_date: input.commencementDate || null,
        methodology: input.methodology,
        scope_of_work: input.scopeOfWork,
        relevant_experience: input.relevantExperience || null,
        intro_message: input.introMessage,
        portfolio_item_ids: input.portfolioItemIds,
        proposal_status: status,
        status_history: [{ status, at: nowIso }],
        submitted_at: input.asDraft ? null : nowIso,
      })
      .select('*')
      .single()

    if (insertErr || !created) {
      return NextResponse.json(
        { error: insertErr?.message || 'Failed to save proposal' },
        { status: 500 }
      )
    }

    if (input.attachments.length > 0) {
      await adminSb.from('marketplace_proposal_attachments').insert(
        input.attachments.map((att) => ({
          proposal_id: created.id,
          file_path: att.filePath,
          file_name: att.fileName,
          mime_type: att.mimeType,
          file_size: att.fileSize,
        }))
      )
    }

    if (!input.asDraft) {
      await adminSb.from('marketplace_analytics_events').insert({
        event_type: 'proposal_submitted',
        entity_type: 'marketplace_proposals',
        entity_id: created.id,
        user_id: viewer.user.id,
        country: project.country,
        metadata: { project_id: project.id, currency: input.currency },
      })

      if (project.client_user_id) {
        await adminSb.from('marketplace_notifications').insert({
          user_id: project.client_user_id,
          notification_type: 'new_proposal',
          title: `New Proposal on ${project.title}`,
          message: `A professional submitted a proposal (${input.currency} ${input.proposedPrice.toLocaleString()}).`,
          link_url: `/client/projects/${project.id}`,
        })
      }

      // Notify client via email if available
      let clientEmail = ''
      if (project.client_user_id) {
        const { data: cAcc } = await adminSb
          .from('marketplace_accounts')
          .select('email')
          .eq('auth_user_id', project.client_user_id)
          .maybeSingle()
        clientEmail = cAcc?.email || ''
      } else if (project.guest_identity_id) {
        const { data: gAcc } = await adminSb
          .from('marketplace_guest_identities')
          .select('email')
          .eq('id', project.guest_identity_id)
          .maybeSingle()
        clientEmail = gAcc?.email || ''
      }

      if (clientEmail) {
        await dispatchMarketplaceEmail({
          to: clientEmail,
          dedupeKey: `new-prop:${created.id}`,
          notificationType: 'new_proposal',
          subject: `New Proposal Received [${project.reference_code}]: ${project.title}`,
          html: `<p>A construction professional has submitted a new proposal for <strong>${project.title}</strong> (${input.currency} ${input.proposedPrice.toLocaleString()}, Est. ${input.estimatedDuration}). Log into your Client Dashboard to compare proposals.</p>`,
        })
      }
    }

    return NextResponse.json({ ok: true, proposal: created }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error' },
      { status: 500 }
    )
  }
}
