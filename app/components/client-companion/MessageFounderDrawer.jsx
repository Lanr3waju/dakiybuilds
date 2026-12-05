'use client'
import { useState } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import SendOutlinedIcon from '@mui/icons-material/SendOutlined'
import LinkedInIcon from '@mui/icons-material/LinkedIn'
import { FOUNDER } from '@/app/config/founder'

export default function MessageFounderDrawer({ open, onClose }) {
  const [form, setForm] = useState({ name: '', contact: '', message: '' })
  const [status, setStatus] = useState('idle') // idle | sending | success | error

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    try {
      const res = await fetch('/api/message-founder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        setStatus('success')
        setForm({ name: '', contact: '', message: '' })
      } else {
        setStatus('error')
      }
    } catch (err) {
      void err
      setStatus('error')
    }
  }

  if (!open) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-canvas/70 backdrop-blur-sm z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-panel border-l border-line z-50 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <div>
            <h2 className="font-bold font-Jakarta text-concrete">Message the Founder</h2>
            <p className="text-xs text-steel mt-0.5">
              {FOUNDER.shortName} personally reads every message
            </p>
          </div>
          <button onClick={onClose} className="text-steel/50 hover:text-concrete transition-colors p-1 rounded-lg hover:bg-canvas">
            <CloseIcon />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Founder info */}
          <div className="flex items-start gap-3 rounded-xl bg-canvas border border-line p-4">
            <div className="w-10 h-10 rounded-full bg-safety/20 border border-safety/30 flex items-center justify-center font-bold font-Jakarta text-safety flex-shrink-0">
              {FOUNDER.shortName.charAt(0)}
            </div>
            <div>
              <p className="font-semibold font-Jakarta text-concrete text-sm">{FOUNDER.name}</p>
              <p className="text-xs text-steel">{FOUNDER.title}</p>
              <a
                href={FOUNDER.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 mt-1.5 text-xs text-[#0A66C2] hover:underline"
              >
                <LinkedInIcon style={{ fontSize: 13 }} /> Connect on LinkedIn
              </a>
            </div>
          </div>

          {status === 'success' ? (
            <div className="text-center py-8 space-y-3">
              <div className="text-4xl">✅</div>
              <p className="font-semibold font-Jakarta text-concrete">Message sent!</p>
              <p className="text-sm text-steel">
                {FOUNDER.shortName} typically responds within 24 hours. You can also connect on LinkedIn for a faster reply.
              </p>
              <button
                onClick={() => setStatus('idle')}
                className="text-safety text-sm hover:underline"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-concrete mb-1.5">Your name <span className="text-safety">*</span></label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Chidi Okonkwo"
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-concrete placeholder-steel/40 focus:outline-none focus:ring-2 focus:ring-safety/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-concrete mb-1.5">Email or WhatsApp (optional)</label>
                <input
                  type="text"
                  placeholder="So the founder can reply to you"
                  value={form.contact}
                  onChange={(e) => set('contact', e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-concrete placeholder-steel/40 focus:outline-none focus:ring-2 focus:ring-safety/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-concrete mb-1.5">Message <span className="text-safety">*</span></label>
                <textarea
                  required
                  rows={5}
                  placeholder="Tell the founder what brought you here, a question, feedback, or anything about your build…"
                  value={form.message}
                  onChange={(e) => set('message', e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-concrete placeholder-steel/40 focus:outline-none focus:ring-2 focus:ring-safety/40 resize-none"
                />
              </div>
              {status === 'error' && (
                <p className="text-xs text-red-400">Something went wrong. Please try again or message on LinkedIn.</p>
              )}
              <button
                type="submit"
                disabled={status === 'sending'}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-safety py-3 font-semibold font-Jakarta text-canvas hover:bg-safety/90 transition-colors disabled:opacity-60"
              >
                <SendOutlinedIcon fontSize="small" />
                {status === 'sending' ? 'Sending…' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  )
}
