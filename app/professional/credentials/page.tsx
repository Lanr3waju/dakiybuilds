import Link from 'next/link'
import { requireMarketplaceUser } from '@/lib/dakiyx/auth'
import { getMarketplaceTaxonomies } from '@/lib/dakiyx/taxonomies'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { formatIntlDate } from '@/lib/dakiyx/format'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { ProfessionalPortalNav } from '@/components/dakiyx/professional/ProfessionalPortalNav'
import { CredentialUploaderForm } from '@/components/dakiyx/professional/CredentialUploaderForm'
import { VerificationBadge, StatusPill } from '@/components/dakiyx/ui/StatusBadge'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Credentials & Verification | DakiyX',
  robots: { index: false, follow: false },
}

export default async function ProfessionalCredentialsPage() {
  const [viewer, taxonomies] = await Promise.all([
    requireMarketplaceUser({ nextPath: '/professional/credentials' }),
    getMarketplaceTaxonomies(),
  ])

  const adminSb = createServiceRoleSupabase()
  const [{ data: profile }, { data: credentials }] = viewer.professionalProfileId
    ? await Promise.all([
        adminSb
          .from('marketplace_professional_profiles')
          .select('verification_status, verification_notes, category_id')
          .eq('id', viewer.professionalProfileId)
          .single(),
        adminSb
          .from('marketplace_professional_credentials')
          .select('*')
          .eq('professional_id', viewer.professionalProfileId)
          .order('submitted_at', { ascending: false }),
      ])
    : [{ data: null }, { data: [] }]

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <DakiyXHeader viewer={viewer} />
      <main className="mx-auto max-w-5xl px-4 py-10 md:px-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-Jakarta text-2xl font-extrabold text-slate-900">
            Credentials &amp; Verification
          </h1>
          {profile && <VerificationBadge status={profile.verification_status} />}
        </div>

        <ProfessionalPortalNav />

        {!viewer.professionalProfileId ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <p className="font-Roboto text-sm text-slate-800">
              Please create your professional profile before submitting verification credentials.
            </p>
            <Link
              href="/professional/profile"
              className="mt-3 inline-block rounded-xl bg-[#0E5A87] px-5 py-2.5 font-Roboto text-xs font-bold uppercase text-white"
            >
              Setup Profile →
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            <CredentialUploaderForm countries={taxonomies.countries} />

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-Jakarta text-lg font-bold text-slate-900">Submitted Credentials</h2>
              {credentials && credentials.length > 0 ? (
                <div className="mt-4 divide-y divide-slate-200">
                  {credentials.map((c: any) => (
                    <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs">
                      <div>
                        <p className="font-Jakarta text-sm font-bold text-slate-900">{c.title}</p>
                        <p className="font-Roboto text-slate-600">
                          {c.credential_type.replace(/_/g, ' ')} · {c.issuing_body} ({c.country})
                          {c.registration_number ? ` · Ref: ${c.registration_number}` : ''}
                        </p>
                        <p className="mt-0.5 text-slate-400">
                          Submitted {formatIntlDate(c.submitted_at)}
                        </p>
                        {c.rejection_reason && (
                          <p className="mt-1 font-semibold text-rose-700">
                            Reason: {c.rejection_reason}
                          </p>
                        )}
                      </div>
                      <StatusPill status={c.verification_status} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 font-Roboto text-sm text-slate-500">
                  No credentials uploaded yet. Unverified professionals can still bid on open projects.
                </p>
              )}
            </div>
          </div>
        )}
      </main>
      <DakiyXFooter />
    </div>
  )
}
