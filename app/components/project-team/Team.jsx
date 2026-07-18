'use client'
import { DakiyStore } from '@/context/context'
import TeamMembers from './TeamMembers'
import { useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import { getTeamMembers, addTeamMember } from './supabaseTables'

function Team() {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [emailError, setEmailError] = useState('true')
  const [teamMembers, setTeamMembers] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const { loading, project } = useContext(DakiyStore)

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
    const isValidEmail = validateEmail(inputEmail)
    setEmailError(!isValidEmail)
  }

  const handleSubmission = async (e) => {
    e.preventDefault()
    setSubmitError('')
    if (validateEmail(email) && projectId) {
      setIsSubmitting(true)
      const { data, error } = await addTeamMember(projectId, { email, name, role })
      setIsSubmitting(false)

      if (error) {
        setSubmitError(error)
        return
      }

      setTeamMembers([data, ...teamMembers])
      setEmail('')
      setName('')
      setRole('')
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-transparent">
        <span className="loading loading-dots loading-lg"></span>
        <p className="mt-4 text-lg">Fetching your project team, please hold on...</p>
      </div>
    )
  }

  return Object.keys(project).length > 0 ? (
    <div className="bg-blueprint-grid min-h-screen bg-ink p-4 md:p-6">
      <p className="font-Mono text-xs uppercase tracking-[0.2em] text-chalk">
        Who&apos;s on this job
      </p>
      <h1 className="mt-1 font-Shoulders text-2xl font-black uppercase text-concrete md:text-3xl">
        Team
      </h1>

      <section className="mt-5 rounded-sm border border-line bg-panel p-4">
        <p className="font-Mono text-xs uppercase tracking-widest text-chalk">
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
          <input
            onChange={(e) => setRole(e.target.value)}
            value={role}
            type="text"
            placeholder="Role (optional)"
            className="input input-bordered flex-1"
          />
        </form>
        {submitError && (
          <p className="mt-2 text-sm text-error">{submitError}</p>
        )}
        <button
          disabled={!email || emailError || isSubmitting}
          onClick={handleSubmission}
          className="mt-3 w-full rounded-sm bg-safety px-4 py-2.5 font-Mono text-xs uppercase tracking-widest text-ink disabled:cursor-not-allowed disabled:opacity-40 md:w-fit"
        >
          {isSubmitting ? 'Adding...' : 'Add Team Member'}
        </button>
      </section>

      <TeamMembers
        teamMembers={teamMembers}
        setTeamMembers={setTeamMembers}
      />
    </div>
  ) : (
    <div className="flex min-h-screen items-center justify-center bg-ink p-4">
      <h1 className="max-w-md rounded-sm border-2 border-safety bg-safety/10 p-6 text-center font-Plex text-lg font-bold text-safety">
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
