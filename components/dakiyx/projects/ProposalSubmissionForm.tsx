'use client'

import { useState, type ChangeEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { BookmarkBorderRounded, BookmarkRounded, CloudUploadRounded } from '@mui/icons-material'
import type { CurrencyOption } from '@/lib/dakiyx/types'

interface ProposalSubmissionFormProps {
  projectId: string
  defaultCurrency: string
  currencies: CurrencyOption[]
  isAuthenticated: boolean
  isProfessionalComplete: boolean
  hasExistingActiveProposal: boolean
  isSavedInitially: boolean
  projectSlug: string
  projectAcceptingProposals: boolean
}

export function ProposalSubmissionForm({
  projectId,
  defaultCurrency,
  currencies,
  isAuthenticated,
  isProfessionalComplete,
  hasExistingActiveProposal,
  isSavedInitially,
  projectSlug,
  projectAcceptingProposals,
}: ProposalSubmissionFormProps) {
  const router = useRouter()
  const [proposedPrice, setProposedPrice] = useState('')
  const [currency, setCurrency] = useState(defaultCurrency || 'USD')
  const [estimatedDuration, setEstimatedDuration] = useState('')
  const [commencementDate, setCommencementDate] = useState('')
  const [methodology, setMethodology] = useState('')
  const [scopeOfWork, setScopeOfWork] = useState('')
  const [relevantExperience, setRelevantExperience] = useState('')
  const [introMessage, setIntroMessage] = useState('')
  const [attachments, setAttachments] = useState<
    Array<{ filePath: string; fileName: string; mimeType: string; fileSize: number }>
  >([])
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [saved, setSaved] = useState(isSavedInitially)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleToggleSave = async () => {
    const res = await fetch('/api/dakiyx/saved-projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId }),
    })
    if (res.ok) {
      const data = await res.json()
      setSaved(Boolean(data.saved))
    }
  }

  const handleAttachmentUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('scope', 'proposal')
      const res = await fetch('/api/dakiyx/uploads', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload failed')
      setAttachments((prev) => [
        ...prev,
        {
          filePath: data.filePath,
          fileName: data.fileName,
          mimeType: data.mimeType,
          fileSize: data.fileSize,
        },
      ])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'File upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleSubmit = async (asDraft: boolean) => {
    setError('')
    if (!proposedPrice || Number(proposedPrice) < 0) {
      setError('Enter a valid proposed price.')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/dakiyx/proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          proposedPrice: Number(proposedPrice),
          currency,
          estimatedDuration,
          commencementDate,
          methodology,
          scopeOfWork,
          relevantExperience,
          introMessage,
          asDraft,
          attachments,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Unable to submit proposal')
      setSuccess(true)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Proposal failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (!projectAcceptingProposals) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 font-Roboto text-sm text-slate-600">
        This project is no longer accepting new proposals.
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-6 text-center">
        <h3 className="font-Jakarta text-lg font-bold text-slate-900">
          Ready to bid on this project?
        </h3>
        <p className="mt-1 font-Roboto text-sm text-slate-600">
          Sign in or register as a construction professional to submit your proposal—you will return directly to this project.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href={`/signup?next=${encodeURIComponent(`/projects/${projectSlug}#propose`)}`}
            className="rounded-xl bg-[#C7510C] px-6 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#a84309]"
          >
            Submit a Proposal
          </Link>
          <Link
            href={`/login?next=${encodeURIComponent(`/projects/${projectSlug}#propose`)}`}
            className="rounded-xl border border-[#0E5A87] bg-white px-5 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87] hover:bg-blue-50"
          >
            Sign In to Bid
          </Link>
        </div>
      </div>
    )
  }

  if (!isProfessionalComplete) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
        <h3 className="font-Jakarta text-base font-bold text-slate-900">
          Complete your Professional Profile first
        </h3>
        <p className="mt-1 font-Roboto text-sm text-slate-700">
          Your profile must include your name/company, category, location, and bio before bidding (verification is optional to submit proposals).
        </p>
        <Link
          href="/professional/profile"
          className="mt-4 inline-block rounded-xl bg-[#0E5A87] px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white"
        >
          Complete Professional Profile →
        </Link>
      </div>
    )
  }

  if (hasExistingActiveProposal || success) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <h3 className="font-Jakarta text-base font-bold text-emerald-900">
          Proposal Recorded
        </h3>
        <p className="mt-1 font-Roboto text-sm text-emerald-800">
          You already have an active proposal on this project. Manage, edit, or withdraw it from your portal.
        </p>
        <Link
          href="/professional/proposals"
          className="mt-4 inline-block rounded-xl bg-[#0E5A87] px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white"
        >
          View My Proposals →
        </Link>
      </div>
    )
  }

  return (
    <div id="propose" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <h3 className="font-Jakarta text-lg font-bold text-slate-900">Submit a Proposal</h3>
        <button
          type="button"
          onClick={handleToggleSave}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 font-Roboto text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          {saved ? (
            <BookmarkRounded fontSize="small" className="text-[#C7510C]" />
          ) : (
            <BookmarkBorderRounded fontSize="small" />
          )}
          <span>{saved ? 'Saved Project' : 'Save Project'}</span>
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 font-Roboto text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
              Proposed Price <span className="text-[#C7510C]">*</span>
            </label>
            <input
              type="number"
              min="0"
              value={proposedPrice}
              onChange={(e) => setProposedPrice(e.target.value)}
              placeholder="32000"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
              Currency
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-Roboto text-sm"
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
              Estimated Duration <span className="text-[#C7510C]">*</span>
            </label>
            <input
              type="text"
              value={estimatedDuration}
              onChange={(e) => setEstimatedDuration(e.target.value)}
              placeholder="e.g. 10 weeks"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
              Proposed Commencement Date
            </label>
            <input
              type="date"
              value={commencementDate}
              onChange={(e) => setCommencementDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
              Supporting Attachment (Quote PDF / Schedule)
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3.5 py-2.5 font-Roboto text-xs text-slate-600 hover:border-[#0E5A87]">
              <CloudUploadRounded fontSize="small" className="text-[#0E5A87]" />
              <span>{uploading ? 'Uploading…' : 'Attach document (optional)'}</span>
              <input type="file" className="hidden" onChange={handleAttachmentUpload} disabled={uploading} />
            </label>
          </div>
        </div>

        {attachments.length > 0 && (
          <p className="font-Roboto text-xs text-slate-600">
            Attached: {attachments.map((a) => a.fileName).join(', ')}
          </p>
        )}

        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Work Methodology <span className="text-[#C7510C]">*</span>
          </label>
          <textarea
            rows={3}
            value={methodology}
            onChange={(e) => setMethodology(e.target.value)}
            placeholder="Explain your construction sequence, supervision, safety & QA approach..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Relevant Similar Experience
          </label>
          <input
            type="text"
            value={relevantExperience}
            onChange={(e) => setRelevantExperience(e.target.value)}
            placeholder="e.g. Delivered 6 comparable commercial concrete structures in the past 4 years"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Included Scope of Work <span className="text-[#C7510C]">*</span>
          </label>
          <textarea
            rows={3}
            value={scopeOfWork}
            onChange={(e) => setScopeOfWork(e.target.value)}
            placeholder="Clarify deliverables, exclusions, materials handling, and milestones..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Relevant Experience &amp; Intro Message <span className="text-[#C7510C]">*</span>
          </label>
          <textarea
            rows={3}
            value={introMessage}
            onChange={(e) => setIntroMessage(e.target.value)}
            placeholder="Introduce yourself or firm and note similar completed builds..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit(false)}
            className="cursor-pointer rounded-xl bg-[#C7510C] px-6 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#a84309] disabled:opacity-50"
          >
            {submitting ? 'Submitting…' : 'Submit Proposal'}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit(true)}
            className="cursor-pointer rounded-xl border border-slate-300 bg-white px-5 py-3 font-Roboto text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Save as Draft
          </button>
        </div>
      </div>
    </div>
  )
}
