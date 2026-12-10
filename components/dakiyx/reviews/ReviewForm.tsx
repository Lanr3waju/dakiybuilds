'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { StarRounded } from '@mui/icons-material'

export function ReviewForm({
  contactReleaseId,
  targetLabel,
  alreadyReviewed = false,
}: {
  contactReleaseId: string
  targetLabel: string
  alreadyReviewed?: boolean
}) {
  const router = useRouter()
  const [rating, setRating] = useState(5)
  const [communicationRating, setCommunicationRating] = useState(5)
  const [timelinessRating, setTimelinessRating] = useState(5)
  const [qualityRating, setQualityRating] = useState(5)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(alreadyReviewed)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await fetch('/api/dakiyx/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactReleaseId,
          rating,
          communicationRating,
          timelinessRating,
          qualityRating,
          title,
          comment,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Could not submit review')
      setDone(true)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-Roboto text-xs font-medium text-emerald-800">
        Thank you—your verified rating &amp; review for {targetLabel} has been published.
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div>
        <h4 className="font-Jakarta text-sm font-bold text-slate-900">
          Rate &amp; Review {targetLabel}
        </h4>
        <p className="mt-0.5 font-Roboto text-xs text-slate-500">
          Reviews are linked strictly to awarded projects and moderated for authenticity.
        </p>
      </div>

      {error && <p className="font-Roboto text-xs font-semibold text-rose-700">{error}</p>}

      <div>
        <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
          Overall Rating
        </label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className="cursor-pointer p-0.5"
              aria-label={`Rate ${star} stars`}
            >
              <StarRounded
                fontSize="medium"
                className={star <= rating ? 'text-amber-500' : 'text-slate-300'}
              />
            </button>
          ))}
          <span className="ml-2 font-Roboto text-xs font-bold text-slate-700">{rating} / 5</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 font-Roboto text-xs">
        {[
          { label: 'Communication', val: communicationRating, set: setCommunicationRating },
          { label: 'Timeliness', val: timelinessRating, set: setTimelinessRating },
          { label: 'Work / Scope Clarity', val: qualityRating, set: setQualityRating },
        ].map((sub) => (
          <div key={sub.label}>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">{sub.label}</label>
            <select
              value={sub.val}
              onChange={(e) => sub.set(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} ★</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Headline summary (optional)"
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-Roboto text-xs"
      />
      <textarea
        rows={3}
        required
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder={`Share factual feedback about working with ${targetLabel}...`}
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-Roboto text-xs"
      />

      <button
        type="submit"
        disabled={submitting}
        className="cursor-pointer rounded-xl bg-[#0E5A87] px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0b486d] disabled:opacity-50"
      >
        {submitting ? 'Submitting Review…' : 'Publish Review'}
      </button>
    </form>
  )
}
