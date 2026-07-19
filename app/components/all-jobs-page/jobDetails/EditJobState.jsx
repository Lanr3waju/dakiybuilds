'use client'

import { useContext, useEffect, useRef, useState } from 'react'
import { updateProjectTable } from './supabaseTables'
import { insertProjectPlusTable } from '@/context/supabaseTables'
import { DakiyStore } from '@/context/context'
import EditJobModal from './modals/EditJobModal'
import { useToast } from '../../utils/Toast'

const fieldLabel = 'mb-1 block font-Mono text-xs uppercase tracking-widest text-steel'

function EditJobState({ currentProject, contractPayments, setEditState }) {
  const initialFormData = {
    newFinishDate: '',
    newContractSum: '',
    subsequentPayments: '',
    description: '',
  }

  const containerRef = useRef(null)

  const [isLoading, setIsLoading] = useState(false)

  const [formData, setFormData] = useState(initialFormData)

  const { setUpdateFormData } = useContext(DakiyStore)
  const { showToast } = useToast()

  const [error, setError] = useState('All fields are empty')

  useEffect(() => {
    const handleWheel = (e) => {
      e.preventDefault()
    }

    const numberInputs = containerRef.current.querySelectorAll(
      'input[type="number"]'
    )
    numberInputs.forEach((input) => {
      input.addEventListener('wheel', handleWheel)
    })

    return () => {
      numberInputs.forEach((input) => {
        input.removeEventListener('wheel', handleWheel)
      })
    }
  }, [])

  const validateForm = (data) => {
    if (
      !data.subsequentPayments &&
      !data.newContractSum &&
      !data.newFinishDate
    ) {
      setError('Please fill in any of updated fields.')
      return false
    }

    if (
      data.newFinishDate !== '' &&
      data.newFinishDate < currentProject.start_date
    ) {
      setError('The new finish date cannot be less than project start date.')
      return false
    }

    if (data.description.length < 25) {
      setError('The description of the event should be at least 25 characters.')
      return false
    }

    setError('')
    return true
  }

  // Previously this fired a full database write on every keystroke
  // (via updateProjectTable), which meant partial, still-being-typed
  // values were being saved mid-edit and every character press cost a
  // network round trip. Now it just updates local state - the actual
  // save only happens once, on submit.
  const handleChange = (e) => {
    const { name, value } = e.target
    const updated = { ...formData, [name]: value }
    setFormData(updated)
    validateForm(updated)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (validateForm(formData)) {
      setIsLoading(true)
      setUpdateFormData(formData)
      const insertProjectPlusTableResult = await insertProjectPlusTable(
        formData,
        currentProject
      )
      await updateProjectTable(formData, currentProject)
      if (insertProjectPlusTableResult !== true) {
        showToast(insertProjectPlusTableResult.message, 'error')
        setIsLoading(false)
      } else if (insertProjectPlusTableResult === true) {
        window.project_edit_successful.showModal()
        setIsLoading(false)
        setFormData(initialFormData)
      }
    }
  }

  return (
    <>
      <EditJobModal />
      <div
        className="mx-auto my-4 flex w-full max-w-xl flex-col rounded-sm border border-line bg-panel p-5"
        ref={containerRef}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-Shoulders text-lg font-bold uppercase text-concrete">
            Update Job Details
          </h2>
          <button
            onClick={() => setEditState(false)}
            className="rounded-sm border border-line px-2 py-1 font-Mono text-xs text-steel hover:text-red-400"
          >
            Close
          </button>
        </div>
        <p className="mt-3 rounded-sm border border-chalk/30 bg-chalk/5 p-3 font-Plex text-sm text-steel">
          This form captures new data or events related to the project&apos;s
          progression, rather than modifying existing information.
        </p>

        <label className={`${fieldLabel} mt-4`}>New project finish date</label>
        <input
          type="date"
          name="newFinishDate"
          value={formData.newFinishDate}
          onChange={handleChange}
          className="input input-bordered w-full"
        />

        <label className={`${fieldLabel} mt-4`}>New contract sum</label>
        <input
          type="number"
          name="newContractSum"
          value={formData.newContractSum}
          onChange={handleChange}
          placeholder="Enter new contract sum"
          className="input input-bordered w-full"
          min={0}
        />

        <label className={`${fieldLabel} mt-4`}>Subsequent payments made by client</label>
        <input
          type="number"
          name="subsequentPayments"
          value={formData.subsequentPayments}
          onChange={handleChange}
          placeholder="Enter subsequent payments"
          className="input input-bordered w-full"
          min={0}
          max={currentProject.contract_sum - contractPayments}
        />

        <label className={`${fieldLabel} mt-4`}>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Enter descriptions for variations, payment, and/or changes"
          rows={4}
          className="textarea textarea-bordered w-full"
        ></textarea>

        {error && <p className="mt-3 font-Plex text-sm text-red-400">{error}</p>}
        <button
          type="button"
          className="mt-3 rounded-sm bg-safety px-5 py-2.5 font-Mono text-xs uppercase tracking-widest text-ink disabled:cursor-not-allowed disabled:opacity-40"
          onClick={handleSubmit}
          disabled={error !== '' || isLoading}
        >
          {isLoading ? (
            <span className="loading loading-dots loading-lg"></span>
          ) : (
            'Submit'
          )}
        </button>
      </div>
    </>
  )
}

export default EditJobState
