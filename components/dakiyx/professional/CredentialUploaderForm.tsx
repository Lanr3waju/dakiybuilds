'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { CloudUploadRounded } from '@mui/icons-material'
import type { CountryOption } from '@/lib/dakiyx/types'

export function CredentialUploaderForm({
  countries,
}: {
  countries: CountryOption[]
}) {
  const router = useRouter()
  const [credentialType, setCredentialType] = useState('license')
  const [title, setTitle] = useState('')
  const [issuingBody, setIssuingBody] = useState('')
  const [country, setCountry] = useState('US')
  const [registrationNumber, setRegistrationNumber] = useState('')
  const [issueDate, setIssueDate] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [documentPath, setDocumentPath] = useState('')
  const [documentName, setDocumentName] = useState('')
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('scope', 'credential')
      const res = await fetch('/api/dakiyx/uploads', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload failed')
      setDocumentPath(data.filePath)
      setDocumentName(data.fileName)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Document upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!documentPath) {
      setError('Please upload your credential file (PDF/image) first.')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/dakiyx/professional/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          credentialType,
          title,
          issuingBody,
          country,
          registrationNumber,
          issueDate,
          expiryDate,
          documentPath,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Submission failed')
      setSuccess('Credential submitted for administrative verification review.')
      setTitle('')
      setIssuingBody('')
      setRegistrationNumber('')
      setDocumentPath('')
      setDocumentName('')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="font-Jakarta text-lg font-bold text-slate-900">
        Submit Credential for Verification
      </h2>
      <p className="font-Roboto text-xs text-slate-600">
        Documents are stored in encrypted private storage and reviewed solely by authorized verification administrators.
      </p>

      {error && <p className="font-Roboto text-xs font-semibold text-rose-700">{error}</p>}
      {success && <p className="font-Roboto text-xs font-semibold text-emerald-700">{success}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Credential Type *
          </label>
          <select
            value={credentialType}
            onChange={(e) => setCredentialType(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-Roboto text-sm"
          >
            <option value="license">Professional Licence</option>
            <option value="registration_certificate">Regulatory Registration Certificate</option>
            <option value="degree">Academic Degree</option>
            <option value="diploma">Technical Diploma</option>
            <option value="trade_certification">Trade Certification</option>
            <option value="company_registration">Company Incorporation Document</option>
            <option value="other">Other Qualification</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Credential Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Chartered Structural Engineer"
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-Roboto text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Issuing Institution / Body *
          </label>
          <input
            type="text"
            required
            value={issuingBody}
            onChange={(e) => setIssuingBody(e.target.value)}
            placeholder="e.g. IStructE / RIBA / State Licensing Board"
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-Roboto text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Issuing Country *
          </label>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-Roboto text-sm"
          >
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Registration / Licence Number
          </label>
          <input
            type="text"
            value={registrationNumber}
            onChange={(e) => setRegistrationNumber(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-Roboto text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
              Issue Date
            </label>
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-2.5 py-2.5 font-Roboto text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
              Expiry Date
            </label>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-2.5 py-2.5 font-Roboto text-xs"
            />
          </div>
        </div>
      </div>

      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 font-Roboto text-xs font-bold text-slate-700 hover:border-[#0E5A87]">
        <CloudUploadRounded className="text-[#0E5A87]" />
        <span>
          {uploading
            ? 'Uploading private file…'
            : documentName
              ? `Attached: ${documentName}`
              : 'Upload Private Certificate File (PDF / Image, max 20MB)'}
        </span>
        <input
          type="file"
          accept=".pdf,image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileChange}
          disabled={uploading}
        />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="cursor-pointer rounded-xl bg-[#C7510C] px-6 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#a84309] disabled:opacity-50"
      >
        {submitting ? 'Submitting Credential…' : 'Submit for Review'}
      </button>
    </form>
  )
}
