'use client'

import { useState } from 'react'
import HorizontalLine from '../utils/HorizontalLine'
import { uploadDocument } from './supabaseTables'

export function AddDocs({ projectId, onUploaded }) {
  const [file, setFile] = useState()
  const [category, setCategory] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [status, setStatus] = useState(null) // { type: 'success' | 'error', message }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!file || !projectId) return

    setIsUploading(true)
    setStatus(null)

    const { data, error } = await uploadDocument(projectId, file, category)

    setIsUploading(false)

    if (error) {
      setStatus({ type: 'error', message: error })
      return
    }

    setStatus({ type: 'success', message: 'File uploaded successfully!' })
    setFile(undefined)
    setCategory('')
    onUploaded?.(data)

    setTimeout(() => setStatus(null), 3000)
  }

  return (
    <div>
      {status && (
        <div
          className={`alert ${
            status.type === 'success' ? 'alert-success' : 'alert-error'
          } absolute left-0 transition-all delay-100`}
        >
          <span>{status.message}</span>
        </div>
      )}
      <form
        className="flex flex-col py-2 md:flex-row md:items-end"
        onSubmit={onSubmit}
      >
        <label className="max-w-sm justify-start font-semibold uppercase text-secondary md:mr-3">
          Add document
          <HorizontalLine />
          <input
            name="file"
            onChange={(e) => setFile(e.target.files?.[0])}
            type="file"
            className="file-input file-input-bordered w-full max-w-sm"
          />
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="select select-warning my-3 w-full max-w-sm text-secondary md:m-0 md:mr-3"
        >
          <option value="" disabled>
            Select Document Category
          </option>
          <option>Drawings</option>
          <option>Contract Documents</option>
          <option>Schedules</option>
          <option>Work Orders</option>
          <option>Change Orders</option>
          <option>Payment Requests & Receipts</option>
        </select>
        <button
          className="btn btn-accent mt-2 md:m-0"
          type="submit"
          disabled={!file || isUploading}
        >
          {isUploading ? 'Uploading...' : 'Upload'}
        </button>
      </form>
    </div>
  )
}

export default AddDocs
