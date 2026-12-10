'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { CloudUploadRounded, DeleteOutlineRounded } from '@mui/icons-material'
import type { CategoryOption } from '@/lib/dakiyx/types'

export function PortfolioManager({
  categories,
  initialItems,
}: {
  categories: CategoryOption[]
  initialItems: any[]
}) {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [projectCategoryId, setProjectCategoryId] = useState(categories[0]?.id || '')
  const [location, setLocation] = useState('')
  const [completionDate, setCompletionDate] = useState('')
  const [mediaPaths, setMediaPaths] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('scope', 'portfolio')
      const res = await fetch('/api/dakiyx/uploads', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload failed')
      setMediaPaths((prev) => [...prev, data.filePath])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/dakiyx/professional/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          projectCategoryId: projectCategoryId || null,
          location,
          completionDate,
          mediaPaths,
          visibility: 'public',
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Save failed')
      setTitle('')
      setDescription('')
      setLocation('')
      setCompletionDate('')
      setMediaPaths([])
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/dakiyx/professional/portfolio?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    if (res.ok) router.refresh()
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleCreate} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-Jakarta text-lg font-bold text-slate-900">Add Past Project to Portfolio</h2>
        {error && <p className="font-Roboto text-xs font-semibold text-rose-700">{error}</p>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">Project Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 4-Unit Townhouse Shell & Structural Fitout"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">Category</label>
            <select
              value={projectCategoryId}
              onChange={(e) => setProjectCategoryId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-Roboto text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">City / Country</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Manchester, UK"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">Completion Date</label>
            <input
              type="date"
              value={completionDate}
              onChange={(e) => setCompletionDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-sm"
            />
          </div>
        </div>

        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Scope delivered, materials used, key highlights..."
          className="w-full rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-sm"
        />

        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 font-Roboto text-xs font-bold text-slate-700 hover:border-[#0E5A87]">
          <CloudUploadRounded className="text-[#0E5A87]" />
          <span>{uploading ? 'Uploading photo…' : `Upload Portfolio Photo (${mediaPaths.length} added)`}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handlePhotoUpload}
            disabled={uploading}
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-xl bg-[#0E5A87] px-6 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0b486d] disabled:opacity-50"
        >
          {saving ? 'Adding…' : 'Add Portfolio Item'}
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-Jakarta text-lg font-bold text-slate-900">Your Portfolio Projects</h2>
        {initialItems.length > 0 ? (
          <div className="mt-4 divide-y divide-slate-200">
            {initialItems.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4 py-3 text-xs">
                <div>
                  <p className="font-Jakarta text-sm font-bold text-slate-900">{item.title}</p>
                  <p className="font-Roboto text-slate-600">{item.description}</p>
                  <p className="mt-0.5 text-slate-400">{item.location}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="cursor-pointer text-rose-600 hover:text-rose-800"
                >
                  <DeleteOutlineRounded fontSize="small" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 font-Roboto text-sm text-slate-500">No portfolio entries yet.</p>
        )}
      </div>
    </div>
  )
}
