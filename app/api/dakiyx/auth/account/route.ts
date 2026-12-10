import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createServerSupabase, createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { isValidInternationalPhone } from '@/lib/dakiyx/format'

const accountPayloadSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().optional().default(''),
  accountType: z.enum(['client', 'professional']),
  country: z.string().trim().length(2).toUpperCase().default('US'),
  stateProvince: z.string().trim().max(100).optional().default(''),
  city: z.string().trim().max(100).optional().default(''),
  preferredCurrency: z.string().trim().length(3).toUpperCase().default('USD'),
})

export async function POST(req: Request) {
  try {
    const supabase = await createServerSupabase()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()

    if (authErr || !user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const body = await req.json().catch(() => ({}))
    const parsed = accountPayloadSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid account data' },
        { status: 400 }
      )
    }

    const { fullName, phone, accountType, country, stateProvince, city, preferredCurrency } =
      parsed.data

    if (phone && !isValidInternationalPhone(phone)) {
      return NextResponse.json(
        { error: 'Enter a valid international phone number including country code (e.g. +14155552671)' },
        { status: 400 }
      )
    }

    const adminSb = createServiceRoleSupabase()

    const { data: existing } = await adminSb
      .from('marketplace_accounts')
      .select('id, account_type, account_status')
      .eq('auth_user_id', user.id)
      .maybeSingle()

    if (existing) {
      return NextResponse.json({ account: existing })
    }

    // Never allow public API to assign `admin` or `super_admin`
    const { data: created, error: insertErr } = await adminSb
      .from('marketplace_accounts')
      .insert({
        auth_user_id: user.id,
        full_name: fullName,
        email: user.email || '',
        phone: phone || null,
        account_type: accountType,
        account_status: 'active',
        country,
        state_province: stateProvince || null,
        city: city || null,
        preferred_currency: preferredCurrency,
      })
      .select('*')
      .single()

    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 500 })
    }

    // Link any previously verified guest client projects sharing this verified email
    if (user.email) {
      const { data: guests } = await adminSb
        .from('marketplace_guest_identities')
        .select('id')
        .ilike('email', user.email)
        .eq('verification_status', 'verified')

      if (guests && guests.length > 0) {
        const guestIds = guests.map((g) => g.id)
        await adminSb
          .from('marketplace_guest_identities')
          .update({ linked_user_id: user.id })
          .in('id', guestIds)
        await adminSb
          .from('marketplace_projects')
          .update({ client_user_id: user.id })
          .in('guest_identity_id', guestIds)
          .is('client_user_id', null)
      }
    }

    return NextResponse.json({ account: created }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unexpected server error' },
      { status: 500 }
    )
  }
}
