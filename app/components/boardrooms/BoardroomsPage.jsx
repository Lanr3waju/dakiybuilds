'use client'
import { useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import { DakiyStore } from '@/context/context'
import { usePermissions } from '../utils/usePermissions'
import { getTeamMembers } from '../project-team/supabaseTables'
import { getBoardrooms, createBoardroom, deleteBoardroom } from './supabaseTables'
import { createClient } from '@/app/components/utils/supabase/client'
import ProjectEmptyState from '../utils/ProjectEmptyState'
import { ChatSharp, AddCircleOutline } from '@mui/icons-material'

const supabase = createClient()

function BoardroomsPage() {
  const { project } = useContext(DakiyStore)
  const projectId = project?.id
  const { boardroom_manage, loading: permissionsLoading } = usePermissions()

  const [boardrooms, setBoardrooms] = useState([])
  const [teamMembers, setTeamMembers] = useState([])
  const [currentUserId, setCurrentUserId] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [name, setName] = useState('')
  const [selectedMemberIds, setSelectedMemberIds] = useState([])
  const [error, setError] = useState('')

  const reload = async () => {
    if (!projectId) return
    const [rooms, members, { data: { user } = {} }] = await Promise.all([
      getBoardrooms(projectId),
      getTeamMembers(projectId),
      supabase.auth.getUser(),
    ])
    setBoardrooms(rooms)
    setTeamMembers(members.filter((m) => m.user_id)) // only signed-up members can be added - see supabaseTables.js
    setCurrentUserId(user?.id || null)
    setIsLoading(false)
  }

  useEffect(() => {
    reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId])

  const myTeamMemberId = teamMembers.find((m) => m.user_id === currentUserId)?.id

  const toggleMember = (id) => {
    setSelectedMemberIds((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    )
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    if (!name.trim()) {
      setError('Give the boardroom a name.')
      return
    }
    if (selectedMemberIds.length === 0) {
      setError('Add at least one team member.')
      return
    }
    const { error: createError } = await createBoardroom(
      projectId,
      name.trim(),
      selectedMemberIds,
      myTeamMemberId
    )
    if (createError) {
      setError(createError)
      return
    }
    setName('')
    setSelectedMemberIds([])
    setIsCreating(false)
    await reload()
  }

  const handleDelete = async (boardroomId, boardroomName) => {
    if (!confirm(`Delete "${boardroomName}"? This deletes every message in it too.`)) return
    await deleteBoardroom(boardroomId)
    await reload()
  }

  if (!projectId) {
    return (
      <ProjectEmptyState
        title="No Project Boardroom Selected"
        description="Select or create a project to open dedicated team communication channels, site supervisor boardrooms, and contractor chat."
      />
    )
  }

  return (
    <main className="min-h-screen bg-canvas p-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-Jakarta text-xl font-bold text-concrete">Boardrooms</h1>
        {!permissionsLoading && boardroom_manage && (
          <button
            onClick={() => setIsCreating((v) => !v)}
            className="btn btn-primary btn-sm gap-1"
          >
            <AddCircleOutline fontSize="small" />
            New boardroom
          </button>
        )}
      </div>

      {isCreating && (
        <form onSubmit={handleCreate} className="mb-4 rounded-lg border border-line bg-panel p-4">
          <label className="font-Roboto text-xs uppercase tracking-widest text-steel">
            Boardroom name
          </label>
          <input
            className="input input-bordered mt-1 w-full max-w-md"
            placeholder="e.g. Site Supervisors"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <p className="mb-1 mt-3 font-Roboto text-xs uppercase tracking-widest text-steel">
            Add team members (at least 1)
          </p>
          <div className="flex flex-wrap gap-2">
            {teamMembers.length === 0 && (
              <p className="font-Roboto text-sm text-steel">
                No signed-up team members on this project yet.
              </p>
            )}
            {teamMembers
              .filter((m) => m.id !== myTeamMemberId)
              .map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => toggleMember(m.id)}
                  className={`rounded-full border px-3 py-1.5 font-Roboto text-sm transition-colors ${
                    selectedMemberIds.includes(m.id)
                      ? 'border-safety bg-safety/10 text-safety'
                      : 'border-line text-steel hover:text-concrete'
                  }`}
                >
                  {m.name || m.email}
                </button>
              ))}
          </div>

          {error && <p className="mt-2 font-Roboto text-sm text-red-700">{error}</p>}

          <div className="mt-3 flex gap-2">
            <button type="submit" className="btn btn-primary btn-sm">
              Create
            </button>
            <button type="button" onClick={() => setIsCreating(false)} className="btn btn-ghost btn-sm">
              Cancel
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <span className="loading loading-dots loading-lg"></span>
        </div>
      ) : boardrooms.length === 0 ? (
        <p className="rounded-lg border border-line bg-panel p-8 text-center font-Roboto text-sm text-steel">
          No boardrooms yet.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {boardrooms.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between rounded-lg border border-line bg-panel p-4"
            >
              <Link
                href={`/boardrooms/${b.id}`}
                className="flex flex-1 items-center gap-3 font-Roboto font-medium text-concrete hover:text-safety"
              >
                <ChatSharp fontSize="small" className="text-chalk" />
                {b.name}
              </Link>
              {boardroom_manage && (
                <button
                  onClick={() => handleDelete(b.id, b.name)}
                  className="font-Roboto text-xs uppercase tracking-widest text-steel hover:text-red-700"
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
export default BoardroomsPage
