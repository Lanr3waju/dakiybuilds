'use client'

import { useState } from 'react'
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
    <div className="mt-4 border-t border-line pt-4">
      {status && (
        <div
          className={`mb-3 w-full rounded-lg px-3 py-2 font-Roboto text-sm ${
            status.type === 'success'
              ? 'bg-chalk/10 text-chalk'
              : 'bg-red-500/10 text-red-700'
          }`}
        >
          {status.message}
        </div>
      )}
      <form
        className="flex flex-col gap-3 md:flex-row md:items-end"
        onSubmit={onSubmit}
      >
        <label className="flex-1">
          <span className="font-Roboto text-xs uppercase tracking-widest text-steel">
            Add document
          </span>
          <input
            name="file"
            onChange={(e) => setFile(e.target.files?.[0])}
            type="file"
            className="file-input file-input-bordered mt-1 w-full"
          />
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="select select-bordered flex-1"
        >
          <option value="" disabled>
            Select document category
          </option>
          <option>Drawings</option>
          <option>Contract Documents</option>
          <option>Schedules</option>
          <option>Work Orders</option>
          <option>Change Orders</option>
          <option>Payment Requests & Receipts</option>
        </select>
        <button
          className="rounded-lg bg-safety px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:cursor-not-allowed disabled:opacity-40"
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
