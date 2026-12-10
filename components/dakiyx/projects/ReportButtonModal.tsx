'use client'

import { useState, type FormEvent } from 'react'
import { FlagOutlined } from '@mui/icons-material'

export function ReportButtonModal({
  entityType,
  entityId,
  label = 'Report suspicious activity',
}: {
  entityType: 'professional' | 'client' | 'project' | 'proposal' | 'review'
  entityId: string
  label?: string
}) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('suspicious_professional')
  const [description, setDescription] = useState('')
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await fetch('/api/dakiyx/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportedEntityType: entityType,
          reportedEntityId: entityId,
          reason,
          description,
          reporterEmail: email,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Could not submit report')
      setDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Report failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex cursor-pointer items-center gap-1.5 font-Roboto text-xs font-medium text-slate-500 hover:text-rose-700"
      >
        <FlagOutlined style={{ fontSize: 15 }} />
        <span>{label}</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="font-Jakarta text-lg font-bold text-slate-900">Report to DakiyX Moderation</h3>
            {done ? (
              <div className="mt-4 space-y-3">
                <p className="font-Roboto text-sm text-emerald-700">
                  Report submitted. Our moderation team will investigate promptly.
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-slate-900 px-4 py-2 font-Roboto text-xs font-bold text-white"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                {error && <p className="font-Roboto text-xs text-rose-700">{error}</p>}
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-Roboto text-sm"
                >
                  <option value="suspicious_professional">Suspicious professional</option>
                  <option value="fraudulent_project">Fraudulent project</option>
                  <option value="misleading_qualifications">Misleading qualifications</option>
                  <option value="fake_portfolio">Fake portfolio</option>
                  <option value="spam">Spam</option>
                  <option value="inappropriate_content">Inappropriate content</option>
                  <option value="harassment">Harassment</option>
                  <option value="other">Other abuse</option>
                </select>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the concern with specific details..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-sm"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email (optional if signed in)"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-sm"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-xl border border-slate-300 px-4 py-2 font-Roboto text-xs font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-rose-700 px-4 py-2 font-Roboto text-xs font-bold text-white"
                  >
                    {submitting ? 'Sending…' : 'Submit Report'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
