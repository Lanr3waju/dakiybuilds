'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import type { CategoryOption, CountryOption } from '@/lib/dakiyx/types'

export function ProfileEditorForm({
  categories,
  countries,
  initialProfile,
  defaultName,
}: {
  categories: CategoryOption[]
  countries: CountryOption[]
  initialProfile: any | null
  defaultName: string
}) {
  const router = useRouter()
  const [entityType, setEntityType] = useState<'individual' | 'company'>(
    initialProfile?.profile_entity_type || 'individual'
  )
  const [displayName, setDisplayName] = useState(initialProfile?.display_name || defaultName || '')
  const [businessName, setBusinessName] = useState(initialProfile?.business_name || '')
  const [representativeName, setRepresentativeName] = useState(
    initialProfile?.representative_name || ''
  )
  const [categoryId, setCategoryId] = useState(
    initialProfile?.category_id || categories[0]?.id || ''
  )
  const [experienceYears, setExperienceYears] = useState(
    String(initialProfile?.experience_years ?? 3)
  )
  const [country, setCountry] = useState(initialProfile?.country || 'US')
  const [stateProvince, setStateProvince] = useState(initialProfile?.state_province || '')
  const [city, setCity] = useState(initialProfile?.city || '')
  const [regulatoryBody, setRegulatoryBody] = useState(initialProfile?.regulatory_body || '')
  const [registrationNumber, setRegistrationNumber] = useState(
    initialProfile?.registration_number || ''
  )
  const [qualifications, setQualifications] = useState(initialProfile?.qualifications || '')
  const [biography, setBiography] = useState(initialProfile?.biography || '')
  const [skillsText, setSkillsText] = useState(
    Array.isArray(initialProfile?.skills) ? initialProfile.skills.join(', ') : ''
  )
  const [visibility, setVisibility] = useState<'public' | 'hidden'>(
    initialProfile?.profile_visibility || 'public'
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [savedMsg, setSavedMsg] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSavedMsg('')
    setSaving(true)
    try {
      const skills = skillsText
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean)
      const res = await fetch('/api/dakiyx/professional/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileEntityType: entityType,
          displayName,
          businessName,
          representativeName,
          categoryId,
          experienceYears: Number(experienceYears || 0),
          country,
          stateProvince,
          city,
          regulatoryBody,
          registrationNumber,
          qualifications,
          biography,
          skills,
          profileVisibility: visibility,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Could not save profile')
      setSavedMsg('Professional profile saved cleanly.')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 font-Roboto text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}
      {savedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 font-Roboto text-xs font-semibold text-emerald-800">
          {savedMsg}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {[
          { id: 'individual', label: 'Individual Professional / Artisan' },
          { id: 'company', label: 'Construction Company / Firm' },
        ].map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setEntityType(opt.id as 'individual' | 'company')}
            className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left font-Roboto text-xs font-bold ${
              entityType === opt.id
                ? 'border-[#0E5A87] bg-blue-50 text-[#0E5A87]'
                : 'border-slate-200 text-slate-700'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Full Name / Contact Name *
          </label>
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
          />
        </div>
        {entityType === 'company' && (
          <>
            <div>
              <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                Company / Business Name *
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                Authorised Representative Name
              </label>
              <input
                type="text"
                value={representativeName}
                onChange={(e) => setRepresentativeName(e.target.value)}
                placeholder="Director / Principal Engineer"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
              />
            </div>
          </>
        )}
        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Professional Category *
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-Roboto text-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Years of Experience
          </label>
          <input
            type="number"
            min="0"
            value={experienceYears}
            onChange={(e) => setExperienceYears(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Country *
          </label>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-Roboto text-sm"
          >
            {countries.map((co) => (
              <option key={co.code} value={co.code}>
                {co.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            State / Region *
          </label>
          <input
            type="text"
            required
            value={stateProvince}
            onChange={(e) => setStateProvince(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            City *
          </label>
          <input
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Profile Visibility
          </label>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value as 'public' | 'hidden')}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-Roboto text-sm"
          >
            <option value="public">Public (Visible in Directory)</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Regulatory Body (Optional — e.g. RIBA, COREN, AIA, ICE)
          </label>
          <input
            type="text"
            value={regulatoryBody}
            onChange={(e) => setRegulatoryBody(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Registration Number (Optional)
          </label>
          <input
            type="text"
            value={registrationNumber}
            onChange={(e) => setRegistrationNumber(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
          Qualifications / Education Summary
        </label>
        <input
          type="text"
          value={qualifications}
          onChange={(e) => setQualifications(e.target.value)}
          placeholder="e.g. B.Eng Civil Engineering, OSHA 30"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
          Skills (comma separated)
        </label>
        <input
          type="text"
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          placeholder="e.g. Reinforced concrete, MEP coordination, steel trusses"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
          Professional Biography *
        </label>
        <textarea
          rows={4}
          required
          value={biography}
          onChange={(e) => setBiography(e.target.value)}
          placeholder="Summarize your building experience, specialties, and delivery approach (min 20 characters)..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="cursor-pointer rounded-xl bg-[#C7510C] px-6 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#a84309] disabled:opacity-50"
      >
        {saving ? 'Saving Profile…' : 'Save Professional Profile'}
      </button>
    </form>
  )
}
