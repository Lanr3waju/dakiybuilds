'use client'
import React, { useContext, useState } from 'react'
import { DakiyStore } from '@/context/context'
import { updateProject } from './supabaseTables'
import { handleFileUpload } from '../add-job/FileUploader'

const fieldLabel = 'mt-3 block font-Roboto text-xs uppercase tracking-widest text-steel'

const EditableProjectForm = () => {
  const { project, setProject, isDemo } = useContext(DakiyStore)
  const [formData, setFormData] = useState({
    location: project?.location || '',
    summary: project?.project_description || '',
    startDate: project?.start_date || '',
    endDate: project?.finish_date || '',
    jobType: project?.type || '',
    client: project?.client_name || '',
  })
  const [picturePath, setPicturePath] = useState(project?.site_picture_path || null)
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
    const result = await handleFileUpload(event)
    if (!result.success) {
      if (result.error) setStatus({ type: 'error', message: result.error })
      return
    }
    setPicturePath(result.path)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!project?.id) return

    if (isDemo) {
      window.dispatchEvent(
        new CustomEvent('dakiy-demo-guard', {
          detail: {
            action: 'update project information',
            trigger: 'mutation',
          },
        })
      )
      return
    }

    setIsSubmitting(true)
    setStatus(null)

    const { data, error } = await updateProject(project.id, {
      location: formData.location,
      project_description: formData.summary,
      start_date: formData.startDate || null,
      finish_date: formData.endDate || null,
      type: formData.jobType,
      client_name: formData.client,
      site_picture_path: picturePath,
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
    <form className="flex w-full flex-col" onSubmit={handleSubmit}>
      {status && (
        <p className={`mb-2 font-Roboto text-sm ${status.type === 'success' ? 'text-chalk' : 'text-red-700'}`}>
          {status.message}
        </p>
      )}

      <label className={fieldLabel}>Site picture</label>
      <input
        className="file-input file-input-bordered mt-1 w-full"
        type="file"
        name="image"
        onChange={handleImageChange}
      />

      <label className={fieldLabel}>Location</label>
      <input
        className="input input-bordered mt-1 w-full"
        type="text"
        name="location"
        value={formData.location}
        onChange={handleInputChange}
      />

      <label className={fieldLabel}>Project summary</label>
      <textarea
        className="textarea textarea-bordered mt-1 w-full"
        rows={4}
        name="summary"
        value={formData.summary}
        onChange={handleInputChange}
      />

      <div className="flex gap-3">
        <div className="flex-1">
          <label className={fieldLabel}>Start date</label>
          <input
            className="input input-bordered mt-1 w-full"
            type="date"
            name="startDate"
            value={formData.startDate}
            onChange={handleInputChange}
          />
        </div>
        <div className="flex-1">
          <label className={fieldLabel}>Finish date</label>
          <input
            className="input input-bordered mt-1 w-full"
            type="date"
            name="endDate"
            value={formData.endDate}
            onChange={handleInputChange}
          />
        </div>
      </div>

      <label className={fieldLabel}>Project type</label>
      <select
        name="jobType"
        value={formData.jobType}
        onChange={handleInputChange}
        className="select select-bordered mt-1 w-full"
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

      <label className={fieldLabel}>Client name</label>
      <input
        className="input input-bordered mt-1 w-full"
        type="text"
        name="client"
        value={formData.client}
        onChange={handleInputChange}
      />

      <p className="mt-4 rounded-lg border border-line bg-canvas p-3 font-Roboto text-sm text-steel">
        Project progress ({project?.progress ?? 0}%) is calculated automatically
        from task completion on the{' '}
        <a href="/project-schedule" className="text-chalk underline">
          schedule
        </a>{' '}
        — update task progress there rather than here.
      </p>

      <button
        className="mt-4 rounded-lg bg-safety px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:opacity-40"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Updating...' : 'Update Project'}
      </button>
    </form>
  )
}

export default EditableProjectForm
