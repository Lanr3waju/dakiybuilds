import { createServiceRoleSupabase } from './supabaseServer'

export interface SendMarketplaceEmailParams {
  to: string
  subject: string
  html: string
  notificationType: string
  dedupeKey?: string
}

export interface EmailDispatchResult {
  queued: boolean
  delivered: boolean
  status: 'sent' | 'pending' | 'failed'
  error?: string
}

/**
 * Queues every outbound transactional email in `marketplace_notification_outbox`
 * with deduplication, and sends via Resend if `RESEND_API_KEY` is configured.
 * Never fabricates delivery if credentials are absent.
 */
export async function dispatchMarketplaceEmail(
  params: SendMarketplaceEmailParams
): Promise<EmailDispatchResult> {
  const adminSb = createServiceRoleSupabase()
  const resendKey = process.env.RESEND_API_KEY
  const fromAddress =
    process.env.RESEND_FROM_EMAIL || 'DakiyX <notifications@dakiybuilds.online>'

  if (params.dedupeKey) {
    const { data: existing } = await adminSb
      .from('marketplace_notification_outbox')
      .select('id, status')
      .eq('dedupe_key', params.dedupeKey)
      .maybeSingle()
    if (existing?.status === 'sent') {
      return { queued: true, delivered: true, status: 'sent' }
    }
  }

  const { data: row, error: insertErr } = await adminSb
    .from('marketplace_notification_outbox')
    .upsert(
      {
        dedupe_key: params.dedupeKey || null,
        recipient_email: params.to,
        notification_type: params.notificationType,
        subject: params.subject,
        html_body: params.html,
        status: 'pending',
      },
      { onConflict: 'dedupe_key' }
    )
    .select('id, attempts')
    .single()

  if (insertErr) {
    console.error('[email] Failed to queue outbox row:', insertErr.message)
    return {
      queued: false,
      delivered: false,
      status: 'failed',
      error: insertErr.message,
    }
  }

  if (!resendKey) {
    await adminSb
      .from('marketplace_notification_outbox')
      .update({
        status: 'failed',
        attempts: (row?.attempts || 0) + 1,
        last_error: 'RESEND_API_KEY is not configured in server environment.',
      })
      .eq('id', row.id)

    return {
      queued: true,
      delivered: false,
      status: 'failed',
      error: 'Email delivery service (RESEND_API_KEY) is not configured yet.',
    }
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
    })

    if (!res.ok) {
      const errText = await res.text().catch(() => `HTTP ${res.status}`)
      await adminSb
        .from('marketplace_notification_outbox')
        .update({
          status: 'failed',
          attempts: (row?.attempts || 0) + 1,
          last_error: errText.slice(0, 500),
          next_retry_at: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
        })
        .eq('id', row.id)

      return {
        queued: true,
        delivered: false,
        status: 'failed',
        error: errText,
      }
    }

    await adminSb
      .from('marketplace_notification_outbox')
      .update({
        status: 'sent',
        attempts: (row?.attempts || 0) + 1,
        sent_at: new Date().toISOString(),
        last_error: null,
      })
      .eq('id', row.id)

    return { queued: true, delivered: true, status: 'sent' }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    await adminSb
      .from('marketplace_notification_outbox')
      .update({
        status: 'failed',
        attempts: (row?.attempts || 0) + 1,
        last_error: message.slice(0, 500),
      })
      .eq('id', row.id)

    return {
      queued: true,
      delivered: false,
      status: 'failed',
      error: message,
    }
  }
}
