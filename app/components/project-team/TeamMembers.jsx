'use client'
import { useState } from 'react'
import {
  removeTeamMember,
  updateTeamMemberPermissions,
  resendTeamInvite,
  deleteTeamMemberAccount,
} from './supabaseTables'
import PermissionChecklist from './PermissionChecklist'
import { useToast } from '../utils/Toast'

function EditMemberModal({ member, onClose, onSaved }) {
  const [role, setRole] = useState(member.role)
  const [permissions, setPermissions] = useState(member.permissions || {})
  const [isSaving, setIsSaving] = useState(false)
  const { showToast } = useToast()

  const handleSave = async () => {
    setIsSaving(true)
    const { data, error } = await updateTeamMemberPermissions(member.id, {
      role,
      permissions,
    })
    setIsSaving(false)
    if (error) {
      showToast(error, 'error')
      return
    }
    showToast('Permissions updated', 'success')
    onSaved(data)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/80 p-4">
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-line bg-panel p-5">
        <div className="flex items-center justify-between">
          <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
            Edit access — {member.name || member.email}
          </p>
          <button onClick={onClose} className="font-Roboto text-xs text-steel hover:text-red-700">
            Close
          </button>
        </div>
        <div className="mt-4">
          <PermissionChecklist
            role={role}
            setRole={setRole}
            permissions={permissions}
            setPermissions={setPermissions}
          />
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="mt-4 w-full rounded-lg bg-safety px-4 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:opacity-40 md:w-fit"
        >
          {isSaving ? 'Saving...' : 'Save changes'}
        </button>
      </div>
    </div>
  )
}

function DeleteAccountModal({ member, project, onClose, onDeleted }) {
  const [confirmText, setConfirmText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const { showToast } = useToast()

  const handleDelete = async () => {
    setIsDeleting(true)
    const result = await deleteTeamMemberAccount({
      email: member.email,
      projectId: project?.id,
    })
    setIsDeleting(false)

    if (result.error) {
      showToast(result.error, 'error')
      return
    }

    showToast(`${member.email}'s account has been permanently deleted`, 'success')
    onDeleted(member.id)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/80 p-4">
      <div className="w-full max-w-md rounded-lg border border-red-500/40 bg-panel p-5">
        <p className="font-Roboto text-xs uppercase tracking-widest text-red-700">
          Delete account entirely
        </p>
        <p className="mt-3 font-Roboto text-sm text-concrete">
          This permanently deletes <span className="font-semibold">{member.email}</span>&apos;s
          entire account — not just their access to this project. They&apos;ll lose access to
          every project in this organization, and this cannot be undone.
        </p>
        <p className="mt-3 font-Roboto text-sm text-steel">
          Type <span className="text-red-700">{member.email}</span> to confirm.
        </p>
        <input
          type="text"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          className="input input-bordered mt-2 w-full"
        />
        <div className="mt-4 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-line px-4 py-2 font-Roboto text-xs uppercase tracking-widest text-steel"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={confirmText !== member.email || isDeleting}
            className="flex-1 rounded-lg bg-red-500 px-4 py-2 font-Roboto text-xs uppercase tracking-widest text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isDeleting ? 'Deleting...' : 'Delete permanently'}
          </button>
        </div>
      </div>
    </div>
  )
}

function TeamMembers({ teamMembers, setTeamMembers, canManage, isOrgAdmin, project }) {
  const [editingMember, setEditingMember] = useState(null)
  const [deletingMember, setDeletingMember] = useState(null)
  const [resendingId, setResendingId] = useState(null)
  const { showToast } = useToast()

  const handleRemove = async (id) => {
    const { success } = await removeTeamMember(id)
    if (success) {
      setTeamMembers(teamMembers.filter((member) => member.id !== id))
    }
  }

  const handleAccountDeleted = (id) => {
    setTeamMembers(teamMembers.filter((member) => member.id !== id))
    setDeletingMember(null)
  }

  const handleResend = async (member) => {
    setResendingId(member.id)
    const result = await resendTeamInvite({
      email: member.email,
      name: member.name,
      role: member.role,
      project,
    })
    setResendingId(null)

    if (result.error) {
      showToast(result.error, 'error')
    } else {
      showToast(`Invite resent to ${member.email}`, 'success')
    }
  }

  const handleSaved = (updated) => {
    setTeamMembers(teamMembers.map((m) => (m.id === updated.id ? updated : m)))
    setEditingMember(null)
  }

  return (
    <section className="mt-5">
      {editingMember && (
        <EditMemberModal
          member={editingMember}
          onClose={() => setEditingMember(null)}
          onSaved={handleSaved}
        />
      )}
      {deletingMember && (
        <DeleteAccountModal
          member={deletingMember}
          project={project}
          onClose={() => setDeletingMember(null)}
          onDeleted={handleAccountDeleted}
        />
      )}
      <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
        Members {teamMembers.length > 0 && `(${teamMembers.length})`}
      </p>
      <div className="mt-3 overflow-x-auto rounded-lg border border-line">
        <table className="table w-full">
          <thead>
            <tr className="border-b border-line bg-panel font-Roboto text-xs uppercase tracking-widest text-steel">
              <th className="p-3 text-left font-normal">Name</th>
              <th className="p-3 text-left font-normal">Role</th>
              <th className="p-3 text-left font-normal">Email</th>
              <th className="p-3 text-left font-normal">Status</th>
              <th className="p-3 text-left font-normal">Added</th>
              {canManage && <th className="p-3"></th>}
            </tr>
          </thead>
          <tbody className="bg-panel">
            {teamMembers.length === 0 ? (
              <tr>
                <td colSpan={canManage ? 6 : 5} className="p-6 text-center font-Roboto text-sm text-steel">
                  No team members added to this project yet.
                </td>
              </tr>
            ) : (
              teamMembers.map((member) => {
                const { id, name, role, email, status, created_at } = member
                return (
                  <tr key={id} className="border-b border-line last:border-b-0">
                    <td className="p-3 font-Roboto text-sm text-concrete">{name || '—'}</td>
                    <td className="p-3 font-Roboto text-sm text-steel">{role || '—'}</td>
                    <td className="p-3 font-Roboto text-sm capitalize text-steel">{email}</td>
                    <td className="p-3">
                      <span
                        className={`rounded-lg px-2 py-1 font-Roboto text-xs uppercase tracking-widest ${
                          status === 'active'
                            ? 'bg-chalk/10 text-chalk'
                            : 'bg-safety/10 text-safety'
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="p-3 font-Roboto text-xs uppercase tracking-widest text-steel">
                      {created_at ? new Date(created_at).toLocaleDateString() : '—'}
                    </td>
                    {canManage && (
                      <td className="flex flex-wrap gap-2 p-3">
                        {status === 'invited' && (
                          <button
                            onClick={() => handleResend(member)}
                            disabled={resendingId === member.id}
                            className="rounded-lg border border-chalk px-2 py-1 font-Roboto text-xs uppercase tracking-widest text-chalk hover:bg-chalk hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {resendingId === member.id ? 'Sending...' : 'Resend invite'}
                          </button>
                        )}
                        <button
                          onClick={() => setEditingMember(member)}
                          className="rounded-lg border border-line px-2 py-1 font-Roboto text-xs uppercase tracking-widest text-steel hover:border-chalk hover:text-chalk"
                        >
                          edit
                        </button>
                        <button
                          onClick={() => handleRemove(id)}
                          className="rounded-lg border border-line px-2 py-1 font-Roboto text-xs uppercase tracking-widest text-steel hover:border-red-500 hover:text-red-700"
                        >
                          remove
                        </button>
                        {isOrgAdmin && (
                          <button
                            onClick={() => setDeletingMember(member)}
                            className="rounded-lg border border-red-500/50 px-2 py-1 font-Roboto text-xs uppercase tracking-widest text-red-700 hover:bg-red-500 hover:text-white"
                          >
                            delete account
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default TeamMembers
