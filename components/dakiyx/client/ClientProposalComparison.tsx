'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { VerificationBadge, StatusPill } from '@/components/dakiyx/ui/StatusBadge'
import { RatingStars } from '@/components/dakiyx/ui/RatingStars'
import { formatIntlDate } from '@/lib/dakiyx/format'

export function ClientProposalComparison({
  projectId,
  projectStatus,
  proposals,
}: {
  projectId: string
  projectStatus: string
  proposals: any[]
}) {
  const router = useRouter()
  const [selectedAwardProposal, setSelectedAwardProposal] = useState<any | null>(null)
  const [confirmChecked, setConfirmChecked] = useState(false)
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')

  const handleStatusAction = async (proposalId: string, action: 'shortlist' | 'reject') => {
    setError('')
    setBusyId(proposalId)
    try {
      const res = await fetch(`/api/dakiyx/proposals/${proposalId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Action failed')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update proposal')
    } finally {
      setBusyId('')
    }
  }

  const handleConfirmAward = async () => {
    if (!selectedAwardProposal || !confirmChecked) return
    setError('')
    setBusyId(selectedAwardProposal.id)
    try {
      const res = await fetch(`/api/dakiyx/proposals/${selectedAwardProposal.id}/award`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmContactRelease: true }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Award failed')
      setSelectedAwardProposal(null)
      setConfirmChecked(false)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to confirm award')
    } finally {
      setBusyId('')
    }
  }

  const handleProjectStatusChange = async (nextStatus: string) => {
    setError('')
    setBusyId('project')
    try {
      const res = await fetch(`/api/dakiyx/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectStatus: nextStatus }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Status update failed')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update project')
    } finally {
      setBusyId('')
    }
  }

  const canAward = ['published', 'open_for_proposals', 'proposal_under_review'].includes(
    projectStatus
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-Jakarta text-lg font-bold text-slate-900">
          Received Proposals ({proposals.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {projectStatus === 'awarded' && (
            <button
              type="button"
              disabled={busyId === 'project'}
              onClick={() => handleProjectStatusChange('completed')}
              className="cursor-pointer rounded-xl bg-emerald-700 px-4 py-2 font-Roboto text-xs font-bold text-white hover:bg-emerald-800"
            >
              Mark Completed
            </button>
          )}
          {projectStatus !== 'cancelled' && projectStatus !== 'completed' && (
            <button
              type="button"
              disabled={busyId === 'project'}
              onClick={() => handleProjectStatusChange('cancelled')}
              className="cursor-pointer rounded-xl border border-rose-200 px-4 py-2 font-Roboto text-xs font-semibold text-rose-700 hover:bg-rose-50"
            >
              Cancel Project
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 font-Roboto text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {proposals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center font-Roboto text-sm text-slate-500">
          No proposals submitted yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[820px] border-collapse text-left font-Roboto text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Professional</th>
                <th className="px-4 py-3">Verification &amp; Rating</th>
                <th className="px-4 py-3">Price &amp; Duration</th>
                <th className="px-4 py-3">Methodology &amp; Scope</th>
                <th className="px-4 py-3">Submitted &amp; Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {proposals.map((prop) => {
                const pro = prop.marketplace_professional_profiles
                const proName = pro?.business_name || pro?.display_name || 'Professional'
                const ratingAvg = pro?.marketplace_accounts?.rating_avg || 0
                const ratingCount = pro?.marketplace_accounts?.rating_count || 0
                const eligibleForAward =
                  canAward &&
                  ['submitted', 'viewed', 'under_review', 'shortlisted'].includes(
                    prop.proposal_status
                  )

                return (
                  <tr key={prop.id} className="align-top hover:bg-slate-50/50">
                    <td className="px-4 py-4">
                      <Link
                        href={`/professionals/${pro?.slug}`}
                        className="font-Jakarta text-sm font-bold text-[#0E5A87] hover:underline"
                      >
                        {proName}
                      </Link>
                      <p className="mt-0.5 text-slate-500">
                        {pro?.experience_years ?? 0} yrs experience · {[pro?.city, pro?.country].filter(Boolean).join(', ')}
                      </p>
                    </td>
                    <td className="px-4 py-4 space-y-1.5">
                      <VerificationBadge status={pro?.verification_status || 'unverified'} />
                      <div>
                        <RatingStars rating={ratingAvg} count={ratingCount} size={14} />
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-Jakarta text-sm font-extrabold text-slate-900">
                        {prop.currency} {Number(prop.proposed_price).toLocaleString()}
                      </p>
                      <p className="text-slate-600">Est. {prop.estimated_duration}</p>
                    </td>
                    <td className="px-4 py-4 max-w-xs">
                      <p className="line-clamp-3 text-slate-700">{prop.methodology}</p>
                      <p className="mt-1 line-clamp-2 text-slate-500">Scope: {prop.scope_of_work}</p>
                    </td>
                    <td className="px-4 py-4 space-y-1.5">
                      <StatusPill status={prop.proposal_status} />
                      <p className="text-slate-400">
                        {formatIntlDate(prop.submitted_at || prop.created_at)}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-right space-y-1.5">
                      {eligibleForAward && (
                        <div className="flex flex-col items-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedAwardProposal(prop)
                              setConfirmChecked(false)
                            }}
                            className="cursor-pointer rounded-lg bg-[#C7510C] px-3 py-1.5 font-bold uppercase text-white hover:bg-[#a84309]"
                          >
                            Select &amp; Award
                          </button>
                          <div className="flex gap-1.5">
                            {prop.proposal_status !== 'shortlisted' && (
                              <button
                                type="button"
                                disabled={busyId === prop.id}
                                onClick={() => handleStatusAction(prop.id, 'shortlist')}
                                className="cursor-pointer rounded-lg border border-slate-300 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100"
                              >
                                Shortlist
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busyId === prop.id}
                              onClick={() => handleStatusAction(prop.id, 'reject')}
                              className="cursor-pointer rounded-lg border border-rose-200 px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-50"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Separate 2-Step Award Confirmation Modal */}
      {selectedAwardProposal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="font-Jakarta text-xl font-bold text-slate-900">
              Confirm Project Award &amp; Contact Release
            </h3>
            <p className="mt-2 font-Roboto text-sm text-slate-600">
              You are awarding this project to{' '}
              <strong>
                {selectedAwardProposal.marketplace_professional_profiles?.business_name ||
                  selectedAwardProposal.marketplace_professional_profiles?.display_name}
              </strong>{' '}
              at{' '}
              <strong>
                {selectedAwardProposal.currency}{' '}
                {Number(selectedAwardProposal.proposed_price).toLocaleString()}
              </strong>
              .
            </p>
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 font-Roboto text-xs leading-relaxed text-amber-900">
              <strong>Important:</strong> Confirming this award will permanently close other active bids (marking them Not Selected) and release your verified contact information (name, email, phone) to the awarded professional while unlocking their direct contact details for you.
            </div>
            <label className="mt-4 flex cursor-pointer items-start gap-2.5 font-Roboto text-xs text-slate-700">
              <input
                type="checkbox"
                checked={confirmChecked}
                onChange={(e) => setConfirmChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300"
              />
              <span>
                I confirm awarding this project and authorize exchanging direct contact details.
              </span>
            </label>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedAwardProposal(null)}
                className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2.5 font-Roboto text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!confirmChecked || busyId === selectedAwardProposal.id}
                onClick={handleConfirmAward}
                className="cursor-pointer rounded-xl bg-[#C7510C] px-5 py-2.5 font-Roboto text-xs font-bold uppercase text-white disabled:opacity-40"
              >
                {busyId === selectedAwardProposal.id ? 'Finalizing Award…' : 'Confirm Award'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
