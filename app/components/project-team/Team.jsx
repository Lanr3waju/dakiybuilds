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
    // Set error state based on email validation
    setEmailError(!isValidEmail)
  }

  const handleSubmission = async (e) => {
    e.preventDefault()
    setSubmitError('')
    // Check if email is valid before submission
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
        <p className="mt-4 text-lg">Fetching your project documents, please hold on...</p>
      </div>
    )
  }

  return Object.keys(project).length > 0 ? (
    <section className="p-4">
      <form onSubmit={handleSubmission} className="flex flex-col gap-2 md:flex-row md:items-start">
        <label className="input input-bordered my-3 flex flex-1 items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4 opacity-70"><path d="M2.5 3A1.5 1.5 0 0 0 1 4.5v.793c.026.009.051.02.076.032L7.674 8.51c.206.1.446.1.652 0l6.598-3.185A.755.755 0 0 1 15 5.293V4.5A1.5 1.5 0 0 0 13.5 3h-11Z" /><path d="M15 6.954 8.978 9.86a2.25 2.25 0 0 1-1.956 0L1 6.954V11.5A1.5 1.5 0 0 0 2.5 13h11a1.5 1.5 0 0 0 1.5-1.5V6.954Z" /></svg>
          <input onChange={handleEmailChange} type="text" className="input-ghost grow rounded-lg border-none bg-base-100" value={email} placeholder="Team member's email" />
        </label>
        <input
          onChange={(e) => setName(e.target.value)}
          value={name}
          type="text"
          placeholder="Name (optional)"
          className="input input-bordered my-3 flex-1"
        />
        <input
          onChange={(e) => setRole(e.target.value)}
          value={role}
          type="text"
          placeholder="Role (optional)"
          className="input input-bordered my-3 flex-1"
        />
      </form>
      {submitError && (
        <p className="mb-2 text-sm text-error">{submitError}</p>
      )}
      <button disabled={!email || emailError || isSubmitting} onClick={handleSubmission} className='btn btn-primary w-full'>
        {isSubmitting ? 'Adding...' : 'Add Team Member'}
      </button>
      <TeamMembers
        teamMembers={teamMembers}
        setTeamMembers={setTeamMembers}
      />
    </section>
  ) : (
    <h1 className="m-7 rounded-lg border-2 border-error bg-error-content p-2 text-center text-lg font-bold uppercase text-error">
      Add and Select a Project{' '}
      <Link className="link link-info" href="/all-jobs">
        Here
      </Link>{' '}
      to access the project team members
    </h1>
  )
}

export default Team
