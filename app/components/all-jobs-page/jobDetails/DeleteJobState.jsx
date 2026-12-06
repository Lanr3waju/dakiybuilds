import React, { useState } from 'react'
import DeleteJobModal from './modals/DeleteJobModal'
import { useToast } from '../../utils/Toast'

const DeleteJobState = ({ currentProject, setDeleteState }) => {
  const [userInput, setUserInput] = useState('')
  const { showToast } = useToast()

  const handleInputChange = (event) => {
    setUserInput(event.target.value)
  }

  const handlePaste = (event) => {
    event.preventDefault()
    showToast('Type in the job title to verify your delete action', 'info')
  }

  const handleSubmit = () => {
    if (userInput?.toLowerCase() === currentProject?.name.toLowerCase()) {
      window.delete_job_modal.showModal()
    }
  }

  return (
    <>
      <DeleteJobModal
        currentProject={currentProject}
        setDeleteState={setDeleteState}
      />
      <div className="mt-4 rounded-lg border border-red-500/40 bg-red-500/5 p-4">
        <p className="font-Roboto text-sm text-red-700">
          <span className="font-Roboto uppercase tracking-widest">Warning: </span>
          If you proceed to delete this project, you&apos;ll lose all associated data!
        </p>
        <p className="mt-2 font-Roboto text-sm text-steel">
          Please enter the job title{' '}
          <span className="font-Roboto font-semibold uppercase text-red-700">
            &apos;{currentProject.name}&apos;
          </span>{' '}
          in the box below to verify your delete action.
        </p>
        <input
          className="input input-bordered mt-3 w-full"
          type="text"
          onChange={handleInputChange}
          onPaste={handlePaste}
        />
        <button
          disabled={
            userInput?.toLowerCase() !== currentProject?.name.toLowerCase()
          }
          className="mt-3 w-full rounded-lg bg-red-500 px-4 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:cursor-not-allowed disabled:opacity-40"
          onClick={handleSubmit}
        >
          Submit
        </button>
        <button
          className="mt-2 w-full rounded-lg border border-line px-4 py-2.5 font-Roboto text-xs uppercase tracking-widest text-steel"
          onClick={() => setDeleteState(false)}
        >
          Cancel
        </button>
      </div>
    </>
  )
}

export default DeleteJobState
