'use client'
import { useState } from 'react'
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined'
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined'
import AttachMoneyIcon from '@mui/icons-material/AttachMoney'
import EventOutlinedIcon from '@mui/icons-material/EventOutlined'

const CURRENCIES = [
  { symbol: '₦', code: 'NGN', label: '₦ Nigerian Naira' },
  { symbol: '$', code: 'USD', label: '$ US Dollar' },
  { symbol: '£', code: 'GBP', label: '£ British Pound' },
  { symbol: 'GH₵', code: 'GHS', label: 'GH₵ Ghanaian Cedi' },
  { symbol: 'KSh', code: 'KES', label: 'KSh Kenyan Shilling' },
]

export default function ProjectSetupForm({ onComplete }) {
  const [form, setForm] = useState({
    title: '',
    location: '',
    budget: '',
    currency: 'NGN',
    startDate: '',
    notes: '',
  })

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const project = {
      ...form,
      budget: parseFloat(form.budget) || 0,
      currency: CURRENCIES.find((c) => c.code === form.currency) || CURRENCIES[0],
      createdAt: new Date().toISOString(),
    }
    localStorage.setItem('dakiy_project', JSON.stringify(project))
    onComplete(project)
  }

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-safety/10 border border-safety/20 mb-4">
            <HomeWorkOutlinedIcon className="text-safety" style={{ fontSize: 28 }} />
          </div>
          <h1 className="text-2xl font-bold font-Jakarta text-concrete">Set up your build plan</h1>
          <p className="text-steel mt-2 text-sm">Takes 30 seconds. No sign-up required — your data stays in your browser.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Project Title */}
          <div>
            <label className="block text-sm font-medium text-concrete mb-1.5">
              Project name <span className="text-safety">*</span>
            </label>
            <div className="relative">
              <HomeWorkOutlinedIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-steel/50" fontSize="small" />
              <input
                required
                type="text"
                placeholder="e.g. My Lagos duplex build, Accra family home"
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                className="w-full rounded-xl border border-line bg-panel pl-9 pr-4 py-3 text-sm text-concrete placeholder-steel/40 focus:outline-none focus:ring-2 focus:ring-safety/40 transition"
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-concrete mb-1.5">
              Location
            </label>
            <div className="relative">
              <LocationOnOutlinedIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-steel/50" fontSize="small" />
              <input
                type="text"
                placeholder="e.g. Lekki, Lagos"
                value={form.location}
                onChange={(e) => set('location', e.target.value)}
                className="w-full rounded-xl border border-line bg-panel pl-9 pr-4 py-3 text-sm text-concrete placeholder-steel/40 focus:outline-none focus:ring-2 focus:ring-safety/40 transition"
              />
            </div>
          </div>

          {/* Budget + Currency */}
          <div>
            <label className="block text-sm font-medium text-concrete mb-1.5">
              Target budget (optional)
            </label>
            <div className="flex gap-2">
              <select
                value={form.currency}
                onChange={(e) => set('currency', e.target.value)}
                className="rounded-xl border border-line bg-panel px-3 py-3 text-sm text-concrete focus:outline-none focus:ring-2 focus:ring-safety/40 flex-shrink-0"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.label}</option>
                ))}
              </select>
              <div className="relative flex-1">
                <AttachMoneyIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-steel/50" fontSize="small" />
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={form.budget}
                  onChange={(e) => set('budget', e.target.value)}
                  className="w-full rounded-xl border border-line bg-panel pl-9 pr-4 py-3 text-sm text-concrete placeholder-steel/40 focus:outline-none focus:ring-2 focus:ring-safety/40 transition"
                />
              </div>
            </div>
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-sm font-medium text-concrete mb-1.5">Expected start date</label>
            <div className="relative">
              <EventOutlinedIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-steel/50" fontSize="small" />
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => set('startDate', e.target.value)}
                className="w-full rounded-xl border border-line bg-panel pl-9 pr-4 py-3 text-sm text-concrete focus:outline-none focus:ring-2 focus:ring-safety/40 transition"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-concrete mb-1.5">Brief notes (optional)</label>
            <textarea
              rows={3}
              placeholder="e.g. 3-bedroom bungalow, 100sqm plot, working with contractor Emeka"
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              className="w-full rounded-xl border border-line bg-panel px-4 py-3 text-sm text-concrete placeholder-steel/40 focus:outline-none focus:ring-2 focus:ring-safety/40 transition resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-safety py-3.5 font-semibold font-Jakarta text-canvas hover:bg-safety/90 transition-colors shadow-md text-base"
          >
            Start My Build Plan →
          </button>

          <p className="text-center text-xs text-steel/60">
            All data saved locally in your browser. Create a free account later to sync across devices.
          </p>
        </form>
      </div>
    </div>
  )
}
