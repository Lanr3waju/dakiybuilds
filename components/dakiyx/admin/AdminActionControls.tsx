'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function CredentialReviewControls({
  credentialId,
  professionalId,
  documentPath,
}: {
  credentialId: string
  professionalId: string
  documentPath: string
}) {
  const router = useRouter()
  const [notes, setNotes] = useState('')
  const [reason, setReason] = useState('')
  const [evidence, setEvidence] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const openDocument = async () => {
    const res = await fetch(
      `/api/dakiyx/files/signed-url?kind=credential&path=${encodeURIComponent(documentPath)}`
    )
    const data = await res.json().catch(() => ({}))
    if (res.ok && data.signedUrl) {
      window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
    } else {
      setError(data.error || 'Could not retrieve signed URL')
    }
  }

  const runAction = async (action: 'approve' | 'reject' | 'info_requested' | 'revoke_profile') => {
    setError('')
    setBusy(true)
    const res = await fetch('/api/dakiyx/admin/verifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        credentialId,
        professionalId,
        action,
        reason,
        notes,
        evidenceChecked: evidence,
      }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) {
      setError(data.error || 'Verification update failed')
      return
    }
    router.refresh()
  }

  return (
    <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
      {error && <p className="font-Roboto text-xs font-semibold text-rose-700">{error}</p>}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <input
          type="text"
          value={evidence}
          onChange={(e) => setEvidence(e.target.value)}
          placeholder="Evidence / source checked (optional)"
          className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-Roboto text-xs"
        />
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Internal verification notes"
          className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-Roboto text-xs"
        />
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason (required for reject / revoke)"
          className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-Roboto text-xs"
        />
      </div>
      <div className="flex flex-wrap gap-2 font-Roboto text-xs">
        <button
          type="button"
          onClick={openDocument}
          className="cursor-pointer rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-100"
        >
          Inspect Document (Signed URL)
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => runAction('approve')}
          className="cursor-pointer rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white hover:bg-emerald-800"
        >
          Approve Credential
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => runAction('info_requested')}
          className="cursor-pointer rounded-lg bg-amber-600 px-3 py-1.5 font-bold text-white hover:bg-amber-700"
        >
          Request Info
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => runAction('reject')}
          className="cursor-pointer rounded-lg bg-rose-700 px-3 py-1.5 font-bold text-white hover:bg-rose-800"
        >
          Reject
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => runAction('revoke_profile')}
          className="cursor-pointer rounded-lg border border-rose-300 px-3 py-1.5 font-bold text-rose-800 hover:bg-rose-50"
        >
          Revoke Profile Badge
        </button>
      </div>
    </div>
  )
}

export function ProjectModerationControls({ projectId }: { projectId: string }) {
  const router = useRouter()
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async (action: string) => {
    setError('')
    setBusy(true)
    const res = await fetch('/api/dakiyx/admin/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId, action, reason }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) {
      setError(data.error || 'Action failed')
      return
    }
    router.refresh()
  }

  return (
    <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
      {error && <p className="font-Roboto text-xs font-semibold text-rose-700">{error}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Moderation reason (required for reject/remove/flag)"
          className="min-w-[240px] flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 font-Roboto text-xs"
        />
        <button type="button" disabled={busy} onClick={() => run('approve_publish')} className="cursor-pointer rounded-lg bg-emerald-700 px-3 py-1.5 font-Roboto text-xs font-bold text-white">
          Approve &amp; Publish
        </button>
        <button type="button" disabled={busy} onClick={() => run('flag_suspicious')} className="cursor-pointer rounded-lg bg-amber-600 px-3 py-1.5 font-Roboto text-xs font-bold text-white">
          Flag Suspicious
        </button>
        <button type="button" disabled={busy} onClick={() => run('reject')} className="cursor-pointer rounded-lg bg-rose-700 px-3 py-1.5 font-Roboto text-xs font-bold text-white">
          Reject
        </button>
        <button type="button" disabled={busy} onClick={() => run('remove')} className="cursor-pointer rounded-lg border border-rose-300 px-3 py-1.5 font-Roboto text-xs font-bold text-rose-800">
          Remove Listing
        </button>
        <button type="button" disabled={busy} onClick={() => run('restore')} className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 font-Roboto text-xs font-semibold text-slate-700">
          Restore
        </button>
      </div>
    </div>
  )
}

export function AdminRemoveReviewButton({ reviewId }: { reviewId: string }) {
  const router = useRouter()
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleRemove = async () => {
    setError('')
    setBusy(true)
    const res = await fetch('/api/dakiyx/admin/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'remove_review', reviewId, reason }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) {
      setError(data.error || 'Failed to remove review')
      return
    }
    router.refresh()
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
      {error && <p className="w-full font-Roboto text-xs text-rose-700">{error}</p>}
      <input
        type="text"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Reason for removing review"
        className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 font-Roboto text-xs"
      />
      <button
        type="button"
        disabled={busy}
        onClick={handleRemove}
        className="cursor-pointer rounded-lg bg-rose-700 px-3 py-1.5 font-Roboto text-xs font-bold text-white"
      >
        {busy ? 'Removing…' : 'Remove Review'}
      </button>
    </div>
  )
}
