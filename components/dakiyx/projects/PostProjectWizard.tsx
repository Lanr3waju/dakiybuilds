'use client'

import { useState, type ChangeEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  CheckCircleRounded,
  CloudUploadRounded,
  DeleteOutlineRounded,
  ArrowBackRounded,
  ArrowForwardRounded,
} from '@mui/icons-material'
import type { CategoryOption, CountryOption, CurrencyOption } from '@/lib/dakiyx/types'

interface UploadedAttachment {
  filePath: string
  fileName: string
  mimeType: string
  fileSize: number
  attachmentKind: 'photo' | 'architectural_drawing' | 'structural_drawing' | 'boq' | 'pdf' | 'other'
  visibility: 'public' | 'private'
}

interface PostProjectWizardProps {
  categories: CategoryOption[]
  countries: CountryOption[]
  currencies: CurrencyOption[]
  authenticatedUserEmail?: string | null
  authenticatedUserName?: string | null
}

const STEPS = [
  'Category',
  'Description',
  'Location',
  'Budget',
  'Timeline',
  'Attachments',
  'Contact',
  'Review',
]

export function PostProjectWizard({
  categories,
  countries,
  currencies,
  authenticatedUserEmail,
  authenticatedUserName,
}: PostProjectWizardProps) {
  const router = useRouter()
  const [step, setStep] = useState(0)

  // Step fields
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [workRequired, setWorkRequired] = useState('')
  const [specifications, setSpecifications] = useState('')
  const [materialsLaborNotes, setMaterialsLaborNotes] = useState('')

  const [country, setCountry] = useState('US')
  const [stateProvince, setStateProvince] = useState('')
  const [city, setCity] = useState('')
  const [locality, setLocality] = useState('')
  const [streetAddress, setStreetAddress] = useState('')

  const [budgetType, setBudgetType] = useState<'range' | 'fixed' | 'negotiable' | 'undetermined'>('range')
  const [budgetCurrency, setBudgetCurrency] = useState('USD')
  const [budgetMin, setBudgetMin] = useState('')
  const [budgetMax, setBudgetMax] = useState('')

  const [timeline, setTimeline] = useState('within_one_month')
  const [commencementDate, setCommencementDate] = useState('')
  const [expectedDuration, setExpectedDuration] = useState('')

  const [attachments, setAttachments] = useState<UploadedAttachment[]>([])
  const [uploading, setUploading] = useState(false)

  // Guest contact + OTP verification
  const [fullName, setFullName] = useState(authenticatedUserName || '')
  const [organisationName, setOrganisationName] = useState('')
  const [email, setEmail] = useState(authenticatedUserEmail || '')
  const [phone, setPhone] = useState('+1')
  const [guestIdentityId, setGuestIdentityId] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [sendingOtp, setSendingOtp] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [submittedResult, setSubmittedResult] = useState<{
    reference_code: string
    project_status: string
    manageUrl: string
  } | null>(null)

  const isAuthenticated = Boolean(authenticatedUserEmail)

  const handleCountryChange = (code: string) => {
    setCountry(code)
    const found = countries.find((c) => c.code === code)
    if (found) {
      setBudgetCurrency(found.default_currency)
      if (!phone || phone.length <= 5) {
        setPhone(found.phone_dial_code)
      }
    }
  }

  const handleFileUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    kind: UploadedAttachment['attachmentKind'],
    visibility: 'public' | 'private'
  ) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('scope', visibility === 'public' ? 'project_public' : 'project_private')
      const res = await fetch('/api/dakiyx/uploads', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed')
      }
      setAttachments((prev) => [
        ...prev,
        {
          filePath: data.filePath,
          fileName: data.fileName,
          mimeType: data.mimeType,
          fileSize: data.fileSize,
          attachmentKind: kind,
          visibility,
        },
      ])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload file')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleSendOtp = async () => {
    setError('')
    setSendingOtp(true)
    try {
      const res = await fetch('/api/dakiyx/guest/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          organisationName,
          email,
          phone,
          country,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Could not send verification code')
      }
      setGuestIdentityId(data.guestIdentityId)
      setOtpSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send code')
    } finally {
      setSendingOtp(false)
    }
  }

  const validateCurrentStep = (): boolean => {
    setError('')
    if (step === 0 && !categoryId) {
      setError('Select a construction category.')
      return false
    }
    if (step === 1) {
      if (title.trim().length < 5) {
        setError('Give your project a clear title (at least 5 characters).')
        return false
      }
      if (description.trim().length < 20) {
        setError('Describe what needs to be built or fixed (at least 20 characters).')
        return false
      }
    }
    if (step === 2) {
      if (!country || !stateProvince.trim() || !city.trim()) {
        setError('Enter country, state/province/region, and city.')
        return false
      }
    }
    if (step === 3) {
      if (budgetType === 'fixed' && (!budgetMin || Number(budgetMin) <= 0)) {
        setError('Enter your fixed budget amount.')
        return false
      }
      if (
        budgetType === 'range' &&
        (!budgetMin || !budgetMax || Number(budgetMax) < Number(budgetMin))
      ) {
        setError('Enter a valid minimum and maximum budget range.')
        return false
      }
    }
    if (step === 6 && !isAuthenticated) {
      if (!guestIdentityId || !otpCode.trim()) {
        setError('Please send and enter your 6-digit email verification code.')
        return false
      }
    }
    return true
  }

  const handleNext = () => {
    if (!validateCurrentStep()) return
    setStep((s) => Math.min(STEPS.length - 1, s + 1))
  }

  const handleSubmit = async () => {
    setError('')
    setSubmitting(true)
    try {
      const res = await fetch('/api/dakiyx/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId,
          title,
          description,
          workRequired,
          specifications,
          materialsLaborNotes,
          country,
          stateProvince,
          city,
          locality,
          streetAddress,
          budgetType,
          budgetCurrency,
          budgetMin: budgetMin ? Number(budgetMin) : null,
          budgetMax: budgetMax ? Number(budgetMax) : null,
          timeline,
          commencementDate,
          expectedDuration,
          attachments,
          guestIdentityId: isAuthenticated ? undefined : guestIdentityId,
          otpCode: isAuthenticated ? undefined : otpCode,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Submission failed')
      }
      setSubmittedResult({
        reference_code: data.project.reference_code,
        project_status: data.project.project_status,
        manageUrl: data.manageUrl,
      })
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit project')
    } finally {
      setSubmitting(false)
    }
  }

  if (submittedResult) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <CheckCircleRounded style={{ fontSize: 44 }} className="text-emerald-600" />
        <p className="mt-3 font-Roboto text-xs font-bold uppercase tracking-wider text-emerald-700">
          Reference {submittedResult.reference_code}
        </p>
        <h2 className="mt-2 font-Jakarta text-2xl font-extrabold text-slate-900">
          Project Submitted Successfully
        </h2>
        <p className="mt-2 font-Roboto text-sm leading-relaxed text-slate-600">
          Current status:{' '}
          <strong className="capitalize text-slate-900">
            {submittedResult.project_status.replace(/_/g, ' ')}
          </strong>
          . Your contact details remain private until you review and award a proposal.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/client"
            className="rounded-xl bg-[#C7510C] px-6 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#a84309]"
          >
            Open Client Project Dashboard →
          </Link>
          <Link
            href="/projects"
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-Roboto text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Explore Public Projects
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      {/* Progress bar */}
      <div className="mb-8 flex flex-wrap items-center gap-2">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => idx < step && setStep(idx)}
            className={`rounded-full px-3 py-1 font-Roboto text-xs font-semibold transition-all ${
              idx === step
                ? 'bg-[#0E5A87] text-white'
                : idx < step
                  ? 'cursor-pointer bg-blue-50 text-[#0E5A87]'
                  : 'bg-slate-100 text-slate-400'
            }`}
          >
            {idx + 1}. {label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 font-Roboto text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        {/* STEP 1: CATEGORY */}
        {step === 0 && (
          <div>
            <h2 className="font-Jakarta text-xl font-bold text-slate-900">
              What type of construction work do you need?
            </h2>
            <p className="mt-1 font-Roboto text-sm text-slate-600">
              Choose the closest service category so relevant professionals discover your job quickly.
            </p>
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className={`cursor-pointer rounded-xl border p-3.5 text-left transition-all ${
                    categoryId === cat.id
                      ? 'border-[#0E5A87] bg-blue-50/70 ring-1 ring-[#0E5A87]/30'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="font-Jakarta text-sm font-bold text-slate-900">{cat.name}</p>
                  {cat.description && (
                    <p className="mt-1 font-Roboto text-xs text-slate-500">{cat.description}</p>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: DESCRIPTION */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-Jakarta text-xl font-bold text-slate-900">
              Describe your project clearly
            </h2>
            <p className="font-Roboto text-sm text-slate-600">
              Include approximate dimensions, current site condition, and whether drawings already exist. Plain language works best.
            </p>
            <div>
              <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                Project Title <span className="text-[#C7510C]">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Structural Foundation & 2-Story Residential Shell Construction"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm focus:border-[#0E5A87] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                Detailed Project Description <span className="text-[#C7510C]">*</span>
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Example: Plot is cleared with soil test complete. Looking for a contractor or builder to construct strip foundation, blockwork, first-floor slab, and roof framing..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm focus:border-[#0E5A87] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                  Specific Work &amp; Deliverables Required
                </label>
                <textarea
                  rows={3}
                  value={workRequired}
                  onChange={(e) => setWorkRequired(e.target.value)}
                  placeholder="e.g. Excavation, rebar tying, concrete pouring, curing..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm focus:border-[#0E5A87] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                  Materials, Labour &amp; Drawing Status
                </label>
                <textarea
                  rows={3}
                  value={materialsLaborNotes}
                  onChange={(e) => setMaterialsLaborNotes(e.target.value)}
                  placeholder="e.g. Architectural plans approved; specify whether quoting labour-only or labour + materials."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm focus:border-[#0E5A87] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                Technical Specifications / Additional Notes
              </label>
              <textarea
                rows={2}
                value={specifications}
                onChange={(e) => setSpecifications(e.target.value)}
                placeholder="Optional site constraints, access widths, or regulatory requirements"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm focus:border-[#0E5A87] focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* STEP 3: LOCATION */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-Jakarta text-xl font-bold text-slate-900">Project Location</h2>
            <p className="font-Roboto text-sm text-slate-600">
              Exact street addresses stay hidden from public search and are only shared upon formal award.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                  Country <span className="text-[#C7510C]">*</span>
                </label>
                <select
                  value={country}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm focus:border-[#0E5A87] focus:outline-none"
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
                  State / Province / Region <span className="text-[#C7510C]">*</span>
                </label>
                <input
                  type="text"
                  value={stateProvince}
                  onChange={(e) => setStateProvince(e.target.value)}
                  placeholder="e.g. Ontario / Greater London / Texas"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm focus:border-[#0E5A87] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                  City <span className="text-[#C7510C]">*</span>
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Toronto / Austin / Manchester"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm focus:border-[#0E5A87] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                  Area / Locality
                </label>
                <input
                  type="text"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="District or neighborhood"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm focus:border-[#0E5A87] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                Optional Street Address (Kept Private Until Award)
              </label>
              <input
                type="text"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="Optional street / plot number"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm focus:border-[#0E5A87] focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* STEP 4: BUDGET */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-Jakarta text-xl font-bold text-slate-900">
              Budget &amp; Original Currency
            </h2>
            <p className="font-Roboto text-sm text-slate-600">
              Your exact currency and numeric budget are stored intact without silent conversion.
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { id: 'range', label: 'Min – Max Range' },
                { id: 'fixed', label: 'Fixed Budget' },
                { id: 'negotiable', label: 'Negotiable' },
                { id: 'undetermined', label: 'Not Yet Determined' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBudgetType(opt.id as typeof budgetType)}
                  className={`cursor-pointer rounded-xl border px-3 py-2.5 font-Roboto text-xs font-semibold ${
                    budgetType === opt.id
                      ? 'border-[#0E5A87] bg-blue-50 text-[#0E5A87]'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                  Currency
                </label>
                <select
                  value={budgetCurrency}
                  onChange={(e) => setBudgetCurrency(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm focus:border-[#0E5A87] focus:outline-none"
                >
                  {currencies.map((cur) => (
                    <option key={cur.code} value={cur.code}>
                      {cur.code} — {cur.name}
                    </option>
                  ))}
                </select>
              </div>
              {(budgetType === 'range' || budgetType === 'fixed') && (
                <div>
                  <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                    {budgetType === 'fixed' ? 'Budget Amount' : 'Minimum Budget'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={budgetMin}
                    onChange={(e) => setBudgetMin(e.target.value)}
                    placeholder="25000"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm focus:border-[#0E5A87] focus:outline-none"
                  />
                </div>
              )}
              {budgetType === 'range' && (
                <div>
                  <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                    Maximum Budget
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(e.target.value)}
                    placeholder="45000"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm focus:border-[#0E5A87] focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 5: TIMELINE */}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="font-Jakarta text-xl font-bold text-slate-900">Expected Timeline</h2>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                { id: 'immediately', label: 'Immediately' },
                { id: 'within_two_weeks', label: 'Within two weeks' },
                { id: 'within_one_month', label: 'Within one month' },
                { id: 'within_three_months', label: 'Within three months' },
                { id: 'flexible', label: 'Flexible' },
                { id: 'specific_date', label: 'Specific start date' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTimeline(t.id)}
                  className={`cursor-pointer rounded-xl border px-3.5 py-3 text-left font-Roboto text-xs font-semibold ${
                    timeline === t.id
                      ? 'border-[#0E5A87] bg-blue-50 text-[#0E5A87]'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {timeline === 'specific_date' && (
                <div>
                  <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                    Desired Start Date
                  </label>
                  <input
                    type="date"
                    value={commencementDate}
                    onChange={(e) => setCommencementDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                  Expected Duration (Optional)
                </label>
                <input
                  type="text"
                  value={expectedDuration}
                  onChange={(e) => setExpectedDuration(e.target.value)}
                  placeholder="e.g. 12 weeks / 4 months"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: ATTACHMENTS */}
        {step === 5 && (
          <div className="space-y-5">
            <h2 className="font-Jakarta text-xl font-bold text-slate-900">
              Photos, Drawings &amp; Documents
            </h2>
            <p className="font-Roboto text-sm text-slate-600">
              Public site photos appear on the listing; private drawings, BOQs, and PDFs remain locked behind signed access controls.
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center hover:border-[#0E5A87]">
                <CloudUploadRounded className="text-[#0E5A87]" />
                <span className="mt-2 font-Roboto text-xs font-bold text-slate-800">
                  Upload Public Site Photos (JPG/PNG/WebP, max 5MB)
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'photo', 'public')}
                  disabled={uploading}
                />
              </label>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center hover:border-[#C7510C]">
                <CloudUploadRounded className="text-[#C7510C]" />
                <span className="mt-2 font-Roboto text-xs font-bold text-slate-800">
                  Upload Private Drawings / BOQs / PDFs (max 20MB)
                </span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.xlsx,.dwg,.dxf,image/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'architectural_drawing', 'private')}
                  disabled={uploading}
                />
              </label>
            </div>

            {uploading && (
              <p className="font-Roboto text-xs font-medium text-[#0E5A87]">Uploading file…</p>
            )}

            {attachments.length > 0 && (
              <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                {attachments.map((att, idx) => (
                  <div key={att.filePath} className="flex items-center justify-between px-4 py-2.5 text-xs">
                    <div>
                      <p className="font-semibold text-slate-800">{att.fileName}</p>
                      <p className="text-slate-500">
                        {att.visibility.toUpperCase()} · {(att.fileSize / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setAttachments((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-rose-600 hover:text-rose-800"
                    >
                      <DeleteOutlineRounded fontSize="small" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 7: CONTACT VERIFICATION */}
        {step === 6 && (
          <div className="space-y-4">
            <h2 className="font-Jakarta text-xl font-bold text-slate-900">
              Contact Information &amp; Ownership Verification
            </h2>
            {isAuthenticated ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-Roboto text-sm text-emerald-900">
                Signed in as <strong>{authenticatedUserEmail}</strong>. Your project will be linked directly to your Client Portal.
              </div>
            ) : (
              <>
                <p className="font-Roboto text-sm text-slate-600">
                  No conventional account registration needed. Verify your email with a quick 6-digit code to receive your private project management link.
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                      Full Name <span className="text-[#C7510C]">*</span>
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                      Organisation Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={organisationName}
                      onChange={(e) => setOrganisationName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                      Email <span className="text-[#C7510C]">*</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@email.com"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                      International Phone <span className="text-[#C7510C]">*</span>
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+447700900077"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={sendingOtp}
                    className="cursor-pointer rounded-xl bg-[#0E5A87] px-4 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0b486d] disabled:opacity-50"
                  >
                    {sendingOtp
                      ? 'Sending verification code…'
                      : otpSent
                        ? 'Resend 6-Digit Code'
                        : 'Send Verification Code'}
                  </button>
                  {otpSent && (
                    <input
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="Enter 6-digit code"
                      maxLength={6}
                      className="w-44 rounded-xl border border-slate-300 px-3.5 py-2 font-Roboto text-sm tracking-widest"
                    />
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* STEP 8: REVIEW & SUBMIT */}
        {step === 7 && (
          <div className="space-y-4">
            <h2 className="font-Jakarta text-xl font-bold text-slate-900">
              Review Your Construction Project
            </h2>
            <p className="font-Roboto text-sm text-slate-600">
              Click any step badge above to edit before publishing.
            </p>
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/60 font-Roboto text-sm">
              <div className="p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Title &amp; Category</p>
                <p className="mt-1 font-bold text-slate-900">{title}</p>
                <p className="text-xs text-[#0E5A87]">
                  {categories.find((c) => c.id === categoryId)?.name}
                </p>
              </div>
              <div className="p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Location</p>
                <p className="mt-1 text-slate-800">
                  {[locality, city, stateProvince, country].filter(Boolean).join(', ')}
                </p>
              </div>
              <div className="p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Budget &amp; Timeline</p>
                <p className="mt-1 text-slate-800">
                  {budgetType.toUpperCase()} ({budgetCurrency}{' '}
                  {budgetMin || '—'} {budgetMax ? `to ${budgetMax}` : ''}) ·{' '}
                  {timeline.replace(/_/g, ' ')}
                </p>
              </div>
              <div className="p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Attachments</p>
                <p className="mt-1 text-slate-800">{attachments.length} file(s) attached</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-Roboto text-xs font-semibold text-slate-700 disabled:opacity-40"
          >
            <ArrowBackRounded style={{ fontSize: 15 }} />
            <span>Back</span>
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0E5A87] px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0b486d]"
            >
              <span>Continue</span>
              <ArrowForwardRounded style={{ fontSize: 15 }} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#C7510C] px-6 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-[#a84309] disabled:opacity-50"
            >
              <span>{submitting ? 'Submitting Project…' : 'Submit Project'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
