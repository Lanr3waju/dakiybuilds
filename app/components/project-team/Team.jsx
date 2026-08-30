'use client'
import { DakiyStore } from '@/context/context'
import TeamMembers from './TeamMembers'
import PermissionChecklist from './PermissionChecklist'
import LoadingScreen from '../utils/LoadingScreen'
import { useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import { getTeamMembers, addTeamMember, sendTeamInviteEmail } from './supabaseTables'
import { useToast } from '../utils/Toast'
import { usePermissions } from '../utils/usePermissions'

function Team() {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [permissions, setPermissions] = useState({})
  const [emailError, setEmailError] = useState('true')
  const [teamMembers, setTeamMembers] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { loading, project } = useContext(DakiyStore)
  const { showToast } = useToast()
  const { team_view, team_manage, isOrgAdmin, loading: permissionsLoading } = usePermissions()

  const projectId = project?.id

  useEffect(() => {
    const loadTeamMembers = async () => {
      if (projectId) {
        const data = await getTeamMembers(projectId)
        setTeamMembers(data)
      }
    }
    loadTeamMembers()
  }, [projectId])

  function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const handleEmailChange = (e) => {
    const inputEmail = e.target.value
    setEmail(inputEmail)
    setEmailError(!validateEmail(inputEmail))
  }

  const handleSubmission = async (e) => {
    e.preventDefault()
    if (!validateEmail(email) || !projectId || !role) return

    setIsSubmitting(true)
    const { data, error } = await addTeamMember(projectId, {
      email,
      name,
      role,
      permissions,
    })

    if (error) {
      setIsSubmitting(false)
      showToast(error, 'error')
      return
    }

    const inviteResult = await sendTeamInviteEmail({
      email,
      name,
      role,
      projectId,
      projectName: project?.name,
    })

    setIsSubmitting(false)

    if (inviteResult.error) {
      showToast(
        `Added to the project, but the invite email failed to send: ${inviteResult.error}`,
        'error'
      )
    } else if (inviteResult.note) {
      showToast(inviteResult.note, 'info')
    } else {
      showToast(`Invite sent to ${email}`, 'success')
    }

    setTeamMembers([data, ...teamMembers])
    setEmail('')
    setName('')
    setRole('')
    setPermissions({})
  }

  if (loading || permissionsLoading) {
    return <LoadingScreen />
  }

  if (!team_view && !team_manage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
        <h1 className="max-w-md rounded-lg border-2 border-safety bg-safety/10 p-6 text-center font-Roboto text-lg font-bold text-safety">
          You don&apos;t have access to view this project&apos;s team.
        </h1>
      </div>
    )
  }

  return Object.keys(project).length > 0 ? (
    <div className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
      <p className="font-Roboto text-xs uppercase tracking-[0.2em] text-chalk">
        Who&apos;s on this job
      </p>
      <h1 className="mt-1 font-Jakarta text-2xl font-black uppercase text-concrete md:text-3xl">
        Team
      </h1>

      {team_manage && (
        <section className="mt-5 rounded-lg border border-line bg-panel p-4">
          <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
            Invite a team member
          </p>
          <form onSubmit={handleSubmission} className="mt-3 flex flex-col gap-3 md:flex-row">
            <input
              onChange={handleEmailChange}
              type="text"
              className="input input-bordered flex-1"
              value={email}
              placeholder="Email"
            />
            <input
              onChange={(e) => setName(e.target.value)}
              value={name}
              type="text"
              placeholder="Name (optional)"
              className="input input-bordered flex-1"
            />
          </form>

          <div className="mt-3">
            <PermissionChecklist
              role={role}
              setRole={setRole}
              permissions={permissions}
              setPermissions={setPermissions}
            />
          </div>

          <button
            disabled={!email || emailError || !role || isSubmitting}
            onClick={handleSubmission}
            className="mt-4 w-full rounded-lg bg-safety px-4 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:cursor-not-allowed disabled:opacity-40 md:w-fit"
          >
            {isSubmitting ? 'Sending invite...' : 'Send Invite'}
          </button>
        </section>
      )}

      <TeamMembers
        teamMembers={teamMembers}
        setTeamMembers={setTeamMembers}
        canManage={team_manage}
        isOrgAdmin={isOrgAdmin}
        project={project}
      />
    </div>
  ) : (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
      <h1 className="max-w-md rounded-lg border-2 border-safety bg-safety/10 p-6 text-center font-Roboto text-lg font-bold text-safety">
        Add and Select a Project{' '}
        <Link className="underline" href="/all-jobs">
          Here
        </Link>{' '}
        to access the project team members
      </h1>
    </div>
  )
}

export default Team
