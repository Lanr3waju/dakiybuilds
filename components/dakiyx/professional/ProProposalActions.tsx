'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function ProProposalActions({
  proposalId,
  status,
  initialPrice,
  initialDuration,
}: {
  proposalId: string
  status: string
  initialPrice: number
  initialDuration: string
}) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [price, setPrice] = useState(String(initialPrice))
  const [duration, setDuration] = useState(initialDuration)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const canModify = !['accepted', 'not_selected', 'rejected', 'withdrawn', 'expired', 'removed_by_admin'].includes(status)
  if (!canModify) return null

  const handleWithdraw = async () => {
    setBusy(true)
    setError('')
    const res = await fetch(`/api/dakiyx/proposals/${proposalId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'withdraw' }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) {
      setError(data.error || 'Unable to withdraw')
      return
    }
    router.refresh()
  }

  const handleSaveEdit = async (submitNow = false) => {
    setBusy(true)
    setError('')
    const res = await fetch(`/api/dakiyx/proposals/${proposalId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'edit',
        proposedPrice: Number(price),
        estimatedDuration: duration,
        submitNow,
      }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) {
      setError(data.error || 'Unable to save')
      return
    }
    setEditing(false)
    router.refresh()
  }

  return (
    <div className="mt-3 space-y-2">
      {error && <p className="font-Roboto text-xs text-rose-700">{error}</p>}
      {editing ? (
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-32 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="w-36 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => handleSaveEdit(status === 'draft')}
            className="cursor-pointer rounded-lg bg-[#0E5A87] px-3 py-1.5 font-Roboto text-xs font-bold text-white"
          >
            {status === 'draft' ? 'Save & Submit' : 'Save Update'}
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 font-Roboto text-xs"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => setEditing(true)}
            className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 font-Roboto text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Edit Proposal
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleWithdraw}
            className="cursor-pointer rounded-lg border border-rose-200 px-3 py-1.5 font-Roboto text-xs font-semibold text-rose-700 hover:bg-rose-50"
          >
            Withdraw
          </button>
        </div>
      )}
    </div>
  )
}
