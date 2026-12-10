'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ALL_ADMIN_PERMISSIONS } from '@/lib/dakiyx/types'

export function ProposalRemovalControl({ proposalId }: { proposalId: string }) {
  const router = useRouter()
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleRemove = async () => {
    setBusy(true)
    setError('')
    const res = await fetch('/api/dakiyx/admin/proposals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ proposalId, reason }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) {
      setError(data.error || 'Removal failed')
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
        placeholder="Reason for removing proposal"
        className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 font-Roboto text-xs"
      />
      <button
        type="button"
        disabled={busy}
        onClick={handleRemove}
        className="cursor-pointer rounded-lg bg-rose-700 px-3 py-1.5 font-Roboto text-xs font-bold text-white"
      >
        Remove Proposal
      </button>
    </div>
  )
}

export function UserStatusControls({
  accountId,
  currentStatus,
}: {
  accountId: string
  currentStatus: string
}) {
  const router = useRouter()
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const act = async (action: 'suspend' | 'reactivate' | 'deactivate') => {
    setBusy(true)
    setError('')
    const res = await fetch('/api/dakiyx/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountId, action, reason }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) {
      setError(data.error || 'Failed')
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
        placeholder="Reason (required for suspend/deactivate)"
        className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 font-Roboto text-xs"
      />
      {currentStatus !== 'active' ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => act('reactivate')}
          className="cursor-pointer rounded-lg bg-emerald-700 px-3 py-1.5 font-Roboto text-xs font-bold text-white"
        >
          Reactivate
        </button>
      ) : (
        <>
          <button
            type="button"
            disabled={busy}
            onClick={() => act('suspend')}
            className="cursor-pointer rounded-lg bg-amber-600 px-3 py-1.5 font-Roboto text-xs font-bold text-white"
          >
            Suspend
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => act('deactivate')}
            className="cursor-pointer rounded-lg bg-rose-700 px-3 py-1.5 font-Roboto text-xs font-bold text-white"
          >
            Deactivate
          </button>
        </>
      )}
    </div>
  )
}

export function ReportResolutionControls({
  reportId,
  currentStatus,
}: {
  reportId: string
  currentStatus: string
}) {
  const router = useRouter()
  const [status, setStatus] = useState(currentStatus)
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)

  const save = async () => {
    setBusy(true)
    const res = await fetch('/api/dakiyx/admin/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'report', reportId, status, resolutionNotes: notes }),
    })
    setBusy(false)
    if (res.ok) router.refresh()
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-Roboto text-xs"
      >
        <option value="open">Open</option>
        <option value="under_investigation">Under Investigation</option>
        <option value="action_required">Action Required</option>
        <option value="resolved">Resolved</option>
        <option value="dismissed">Dismissed</option>
      </select>
      <input
        type="text"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Internal resolution notes..."
        className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 font-Roboto text-xs"
      />
      <button
        type="button"
        disabled={busy}
        onClick={save}
        className="cursor-pointer rounded-lg bg-[#0E5A87] px-3 py-1.5 font-Roboto text-xs font-bold text-white"
      >
        Save Update
      </button>
    </div>
  )
}

export function CategoryManagerControls() {
  const router = useRouter()
  const [kind, setKind] = useState<'project' | 'professional'>('project')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const res = await fetch('/api/dakiyx/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, action: 'create', name, description }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) {
      setError(data.error || 'Could not create category')
      return
    }
    setName('')
    setDescription('')
    router.refresh()
  }

  return (
    <form onSubmit={handleAdd} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-Jakarta text-base font-bold text-slate-900">Add Dynamic Category</h2>
      {error && <p className="font-Roboto text-xs text-rose-700">{error}</p>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as 'project' | 'professional')}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-Roboto text-xs"
        >
          <option value="project">Project Category</option>
          <option value="professional">Professional Category</option>
        </select>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category name"
          className="rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-xs"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description"
          className="rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-xs"
        />
        <button
          type="submit"
          disabled={busy}
          className="cursor-pointer rounded-xl bg-[#0E5A87] px-4 py-2 font-Roboto text-xs font-bold text-white"
        >
          {busy ? 'Saving…' : 'Create Category'}
        </button>
      </div>
    </form>
  )
}

export function CategoryToggleRow({
  id,
  kind,
  name,
  isActive,
}: {
  id: string
  kind: 'project' | 'professional'
  name: string
  isActive: boolean
}) {
  const router = useRouter()
  const toggle = async () => {
    await fetch('/api/dakiyx/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, kind, action: 'toggle', isActive: !isActive }),
    })
    router.refresh()
  }
  return (
    <div className="flex items-center justify-between py-2 text-xs">
      <span className={isActive ? 'font-semibold text-slate-900' : 'text-slate-400 line-through'}>
        {name}
      </span>
      <button
        type="button"
        onClick={toggle}
        className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50"
      >
        {isActive ? 'Disable' : 'Enable'}
      </button>
    </div>
  )
}

export function SuperAdminManagerControls() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [selectedPerms, setSelectedPerms] = useState<string[]>(['verification.review', 'projects.moderate'])
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  const togglePerm = (key: string) => {
    setSelectedPerms((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    )
  }

  const handleGrant = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMsg('')
    const res = await fetch('/api/dakiyx/admin/admins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'invite_or_grant',
        email,
        permissionKeys: selectedPerms,
      }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) {
      setError(data.error || 'Failed')
      return
    }
    setMsg(data.assignedDirectly ? 'Admin access granted immediately.' : 'Admin invitation created.')
    setEmail('')
    router.refresh()
  }

  return (
    <form onSubmit={handleGrant} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="font-Jakarta text-lg font-bold text-slate-900">
        Create / Invite Scoped Administrator
      </h2>
      {error && <p className="font-Roboto text-xs font-semibold text-rose-700">{error}</p>}
      {msg && <p className="font-Roboto text-xs font-semibold text-emerald-700">{msg}</p>}

      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="administrator@company.com"
        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
      />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {ALL_ADMIN_PERMISSIONS.filter((p) => p.key !== 'admins.manage').map((perm) => (
          <label
            key={perm.key}
            className="flex cursor-pointer items-start gap-2 rounded-xl border border-slate-200 p-2.5 font-Roboto text-xs"
          >
            <input
              type="checkbox"
              checked={selectedPerms.includes(perm.key)}
              onChange={() => togglePerm(perm.key)}
              className="mt-0.5 rounded border-slate-300"
            />
            <span>
              <strong className="block text-slate-900">{perm.label}</strong>
              <span className="text-[11px] text-slate-500">{perm.description}</span>
            </span>
          </label>
        ))}
      </div>

      <button
        type="submit"
        disabled={busy}
        className="cursor-pointer rounded-xl bg-[#0E5A87] px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white"
      >
        {busy ? 'Assigning…' : 'Invite / Grant Admin Access'}
      </button>
    </form>
  )
}

export function PlatformSettingsControls({
  initialExpiryDays,
  initialRequireModeration,
  initialAnnouncementMsg,
  initialAnnouncementEnabled,
}: {
  initialExpiryDays: number
  initialRequireModeration: boolean
  initialAnnouncementMsg: string
  initialAnnouncementEnabled: boolean
}) {
  const router = useRouter()
  const [expiryDays, setExpiryDays] = useState(String(initialExpiryDays))
  const [requireModeration, setRequireModeration] = useState(initialRequireModeration)
  const [announcementEnabled, setAnnouncementEnabled] = useState(initialAnnouncementEnabled)
  const [announcementMsg, setAnnouncementMsg] = useState(initialAnnouncementMsg)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState('')

  const saveAll = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setSaved('')
    await Promise.all([
      fetch('/api/dakiyx/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settingKey: 'project_expiry_days',
          settingValue: { days: Number(expiryDays || 45) },
        }),
      }),
      fetch('/api/dakiyx/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settingKey: 'moderation_policy',
          settingValue: { require_pre_publish_moderation: requireModeration },
        }),
      }),
      fetch('/api/dakiyx/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settingKey: 'public_announcement',
          settingValue: { enabled: announcementEnabled, message: announcementMsg, severity: 'info' },
        }),
      }),
    ])
    setBusy(false)
    setSaved('Platform settings updated cleanly.')
    router.refresh()
  }

  return (
    <form onSubmit={saveAll} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {saved && <p className="font-Roboto text-xs font-semibold text-emerald-700">{saved}</p>}
      <div>
        <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
          Default Project Expiry (Days)
        </label>
        <input
          type="number"
          min="7"
          max="365"
          value={expiryDays}
          onChange={(e) => setExpiryDays(e.target.value)}
          className="w-40 rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-sm"
        />
      </div>
      <label className="flex items-center gap-2.5 font-Roboto text-sm text-slate-700">
        <input
          type="checkbox"
          checked={requireModeration}
          onChange={(e) => setRequireModeration(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300"
        />
        <span>Require administrator moderation approval before new projects go public</span>
      </label>
      <div className="space-y-2 border-t border-slate-200 pt-4">
        <label className="flex items-center gap-2.5 font-Roboto text-sm text-slate-700">
          <input
            type="checkbox"
            checked={announcementEnabled}
            onChange={(e) => setAnnouncementEnabled(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300"
          />
          <span>Display Platform Announcement</span>
        </label>
        <input
          type="text"
          value={announcementMsg}
          onChange={(e) => setAnnouncementMsg(e.target.value)}
          placeholder="Announcement message..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-Roboto text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="cursor-pointer rounded-xl bg-[#C7510C] px-6 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white"
      >
        {busy ? 'Saving…' : 'Save Configuration'}
      </button>
    </form>
  )
}
