import { requireAdminAccess } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { formatIntlDate } from '@/lib/dakiyx/format'
import { AdminShell } from '@/components/dakiyx/admin/AdminShell'
import { RatingStars } from '@/components/dakiyx/ui/RatingStars'
import { StatusPill } from '@/components/dakiyx/ui/StatusBadge'
import { AdminRemoveReviewButton } from '@/components/dakiyx/admin/AdminActionControls'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Ratings & Review Moderation | DakiyX Admin',
  robots: { index: false, follow: false },
}

export default async function AdminReviewsPage() {
  const viewer = await requireAdminAccess('reviews.moderate')
  const adminSb = createServiceRoleSupabase()

  const { data: reviews } = await adminSb
    .from('marketplace_reviews')
    .select('*, marketplace_projects(title, reference_code)')
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <AdminShell viewer={viewer} title="Ratings & Review Moderation">
      <div className="space-y-4">
        {reviews && reviews.length > 0 ? (
          reviews.map((rev: any) => (
            <div key={rev.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-Roboto text-xs font-bold text-[#0E5A87]">
                    {rev.marketplace_projects?.reference_code} — {rev.marketplace_projects?.title} · Left by{' '}
                    <span className="uppercase">{rev.reviewer_role}</span>
                  </p>
                  <div className="mt-1.5">
                    <RatingStars rating={rev.rating} showCount={false} />
                  </div>
                  {rev.title && (
                    <p className="mt-2 font-Jakarta text-sm font-bold text-slate-900">{rev.title}</p>
                  )}
                  <p className="mt-1 font-Roboto text-xs leading-relaxed text-slate-700">{rev.comment}</p>
                  <p className="mt-1 font-Roboto text-[11px] text-slate-400">
                    Posted {formatIntlDate(rev.created_at)}
                    {rev.removal_reason ? ` · Removed reason: ${rev.removal_reason}` : ''}
                  </p>
                </div>
                <StatusPill status={rev.moderation_status} />
              </div>

              {rev.moderation_status === 'published' && (
                <AdminRemoveReviewButton reviewId={rev.id} />
              )}
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center font-Roboto text-sm text-slate-500">
            No user reviews submitted yet.
          </div>
        )}
      </div>
    </AdminShell>
  )
}
