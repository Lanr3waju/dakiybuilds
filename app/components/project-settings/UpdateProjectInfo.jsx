'use client'
import React, { useContext, useState } from 'react'
import { DakiyStore } from '@/context/context'
import { updateProject } from './supabaseTables'
import { handleFileUpload } from '../add-job/FileUploader'

const EditableProjectForm = () => {
  const { project, setProject } = useContext(DakiyStore)
  const [formData, setFormData] = useState({
    location: project?.location || '',
    summary: project?.project_description || '',
    startDate: project?.start_date || '',
    endDate: project?.finish_date || '',
    jobType: project?.type || '',
    client: project?.client_name || '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState(null) // { type, message }

  const handleInputChange = (event) => {
    const { name, value } = event.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleImageChange = async (event) => {
    if (!project?.name) return
    await handleFileUpload(event, project.name)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!project?.id) return

    setIsSubmitting(true)
    setStatus(null)

    const { data, error } = await updateProject(project.id, {
      location: formData.location,
      project_description: formData.summary,
      start_date: formData.startDate || null,
      finish_date: formData.endDate || null,
      type: formData.jobType,
      client_name: formData.client,
    })

    setIsSubmitting(false)

    if (error) {
      setStatus({ type: 'error', message: error })
      return
    }

    setProject(data)
    setStatus({ type: 'success', message: 'Project updated successfully!' })
    setTimeout(() => setStatus(null), 3000)
  }

  return (
    <form
      className="flex w-full flex-col p-4 font-Poppins text-lg font-bold uppercase"
      onSubmit={handleSubmit}
    >
      {status && (
        <p className={`mb-2 text-sm ${status.type === 'success' ? 'text-success' : 'text-error'}`}>
          {status.message}
        </p>
      )}
      <input
        className="file-input file-input-bordered mb-3 w-full"
        placeholder="Select new Image"
        aria-label="Select new Image"
        type="file"
        name="image"
        onChange={handleImageChange}
      />

      <input
        className="input input-bordered input-warning mb-3 w-full"
        placeholder="Enter new location"
        aria-label="Enter new location"
        type="text"
        name="location"
        value={formData.location}
        onChange={handleInputChange}
      />

      <textarea
        className="textarea textarea-primary mb-3"
        placeholder="Add project summary"
        aria-label="Add project summary"
        name="summary"
        value={formData.summary}
        onChange={handleInputChange}
      />

      <input
        className="input input-bordered input-warning mb-3 w-full"
        placeholder="Enter new date"
        aria-label="Enter new date"
        type="date"
        name="startDate"
        value={formData.startDate}
        onChange={handleInputChange}
      />

      <input
        className="input input-bordered input-warning mb-3 w-full"
        placeholder="Enter new date"
        aria-label="Enter new date"
        type="date"
        name="endDate"
        value={formData.endDate}
        onChange={handleInputChange}
      />

      <select
        name="jobType"
        value={formData.jobType}
        onChange={handleInputChange}
        className="select select-warning mb-3 w-full"
      >
        <option value="" disabled>Update Job Type</option>
        <option>General Construction</option>
        <option>Electrical</option>
        <option>Plumbing</option>
        <option>HVAC</option>
        <option>Roofing</option>
        <option>Masonry</option>
        <option>Carpentry</option>
        <option>Painting & Finishing</option>
        <option>Landscaping</option>
        <option>Renovation</option>
        <option>Demolition</option>
        <option>Maintenance</option>
        <option>Other</option>
      </select>

      <input
        className="input input-bordered input-warning mb-3 w-full"
        placeholder="Update client name"
        aria-label="Update client name"
        type="text"
        name="client"
        value={formData.client}
        onChange={handleInputChange}
      />

      <p className="mb-3 rounded-sm bg-base-200 p-3 normal-case tracking-normal text-sm opacity-80">
        Project progress ({project?.progress ?? 0}%) is calculated automatically
        from task completion on the{' '}
        <a href="/project-schedule" className="link link-primary">
          schedule
        </a>{' '}
        — update task progress there rather than here.
      </p>

      <button className="btn btn-success" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Updating...' : 'Update Project'}
      </button>
    </form>
  )
}

export default EditableProjectForm
