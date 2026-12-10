import {
  VerifiedRounded,
  HourglassEmptyRounded,
  CancelRounded,
  GppMaybeRounded,
} from '@mui/icons-material'
import type { VerificationStatus } from '@/lib/dakiyx/types'

export function VerificationBadge({ status }: { status: VerificationStatus | string }) {
  if (status === 'verified') {
    return (
      <span
        title="Credentials reviewed by DakiyX admins (verification confirms submitted document authenticity only)"
        className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-Roboto text-[11px] font-semibold text-emerald-800"
      >
        <VerifiedRounded style={{ fontSize: 13 }} className="text-emerald-600" />
        Verified Credentials
      </span>
    )
  }

  if (status === 'under_review') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-Roboto text-[11px] font-semibold text-amber-800">
        <HourglassEmptyRounded style={{ fontSize: 13 }} />
        Under Review
      </span>
    )
  }

  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-Roboto text-[11px] font-semibold text-rose-800">
        <CancelRounded style={{ fontSize: 13 }} />
        Verification Rejected
      </span>
    )
  }

  if (status === 'revoked') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-100 px-2.5 py-0.5 font-Roboto text-[11px] font-bold text-rose-900">
        <GppMaybeRounded style={{ fontSize: 13 }} />
        Verification Revoked
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 font-Roboto text-[11px] font-medium text-slate-600">
      Unverified
    </span>
  )
}

const STATUS_LABEL_STYLES: Record<string, string> = {
  open_for_proposals: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  published: 'border-blue-200 bg-blue-50 text-[#0E5A87]',
  proposal_under_review: 'border-amber-200 bg-amber-50 text-amber-800',
  awarded: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  in_progress: 'border-slate-300 bg-slate-100 text-slate-800',
  completed: 'border-emerald-300 bg-emerald-100 text-emerald-900',
  pending_moderation: 'border-amber-200 bg-amber-50 text-amber-800',
  draft: 'border-slate-200 bg-slate-50 text-slate-600',
  submitted: 'border-blue-200 bg-blue-50 text-[#0E5A87]',
  shortlisted: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  accepted: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  rejected: 'border-rose-200 bg-rose-50 text-rose-800',
  cancelled: 'border-slate-200 bg-slate-100 text-slate-600',
  withdrawn: 'border-slate-200 bg-slate-100 text-slate-600',
  not_selected: 'border-slate-200 bg-slate-100 text-slate-500',
  expired: 'border-slate-200 bg-slate-100 text-slate-500',
}

export function StatusPill({ status }: { status: string }) {
  const cls = STATUS_LABEL_STYLES[status] || 'border-slate-200 bg-slate-100 text-slate-700'
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-Roboto text-[11px] font-semibold capitalize ${cls}`}>
      {status.replace(/_/g, ' ')}
    </span>
  )
}
