'use client'

import { useContext, useState } from 'react'
import Link from 'next/link'
import { DakiyStore } from '@/context/context'
import { updateProjectTable } from '../all-jobs-page/jobDetails/supabaseTables'
import { insertProjectPlusTable } from '@/context/supabaseTables'
import { useToast } from '../utils/Toast'

const fieldLabel = 'mb-1 block font-Roboto text-xs uppercase tracking-widest text-steel'
const initialFormData = {
  newFinishDate: '',
  newContractSum: '',
  subsequentPayments: '',
  description: '',
}

// Records a contract variation: a change to the finish date, a change
// to the contract sum, a client payment, or any combination, plus a
// required description of what changed and why. Two things happen on
// submit: the live project values update (so the rest of the app -
// dashboard, finance, job details - reflects the change immediately),
// and a permanent entry is added to the project's variation history
// for record keeping. This is for RECORDING an event/variation, not
// for editing the project's static info (name, location, client
// etc.) - that's the form above this one.
function RecordVariationForm() {
  const { project, setProject, isDemo } = useContext(DakiyStore)
  const { showToast } = useToast()
  const [formData, setFormData] = useState(initialFormData)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
    setError('')
  }

  const validate = () => {
    if (
      !formData.newFinishDate &&
      !formData.newContractSum &&
      !formData.subsequentPayments
    ) {
      return 'Fill in at least one of: new finish date, new contract sum, or a client payment.'
    }
    if (formData.newFinishDate && formData.newFinishDate < project.start_date) {
      return 'The new finish date cannot be before the project start date.'
    }
    if (!formData.description || formData.description.trim().length < 25) {
      return 'Describe this variation in at least 25 characters, for the record.'
    }
    return ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (isDemo) {
      window.dispatchEvent(
        new CustomEvent('dakiy-demo-guard', {
          detail: {
            action: 'record a contract variation',
            trigger: 'mutation',
          },
        })
      )
      return
    }

    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    setIsSubmitting(true)

    // 1. Permanent history entry.
    const { error: historyError } = await insertProjectPlusTable(formData, project)
    if (historyError) {
      setIsSubmitting(false)
      showToast(historyError.message || 'Could not record this variation.', 'error')
      return
    }

    // 2. Live project values, so the change reflects everywhere else
    // in the app immediately rather than only in the history log.
    const { data: updatedProject, error: updateError } = await updateProjectTable(
      formData,
      project
    )
    setIsSubmitting(false)

    if (updateError) {
      showToast(
        'The variation was recorded, but updating the live project values failed. It may not show correctly elsewhere yet.',
        'error'
      )
      return
    }

    setProject(updatedProject)
    showToast('Variation recorded', 'success')
    setFormData(initialFormData)
  }

  return (
    <section className="mt-5 rounded-lg border border-line bg-panel p-4">
      <div className="flex items-center justify-between">
        <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
          Record a Variation
        </p>
        <Link
          href={`/all-jobs/${project?.id}/update-sheet`}
          className="font-Roboto text-xs uppercase tracking-widest text-steel underline hover:text-chalk"
        >
          View history
        </Link>
      </div>
      <p className="mt-2 font-Roboto text-sm text-steel">
        Use this to log a change to the contract sum, the finish date, or a
        payment received from the client — not to edit the project&apos;s
        basic info above.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="flex-1">
            <label className={fieldLabel}>New finish date</label>
            <input
              type="date"
              name="newFinishDate"
              value={formData.newFinishDate}
              onChange={handleChange}
              className="input input-bordered w-full"
            />
          </div>
          <div className="flex-1">
            <label className={fieldLabel}>New contract sum ({project?.currency || 'USD'})</label>
            <input
              type="number"
              name="newContractSum"
              value={formData.newContractSum}
              onChange={handleChange}
              placeholder="Leave blank if unchanged"
              className="input input-bordered w-full font-Roboto tabular-nums"
            />
          </div>
          <div className="flex-1">
            <label className={fieldLabel}>Client payment received</label>
            <input
              type="number"
              name="subsequentPayments"
              value={formData.subsequentPayments}
              onChange={handleChange}
              placeholder="Leave blank if none"
              className="input input-bordered w-full font-Roboto tabular-nums"
            />
          </div>
        </div>

        <label className={`${fieldLabel} mt-4`}>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          placeholder="What changed, and why (at least 25 characters)"
          className="textarea textarea-bordered w-full"
        />

        {error && <p className="mt-2 font-Roboto text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-3 w-full rounded-lg bg-safety px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:cursor-not-allowed disabled:opacity-40 md:w-fit"
        >
          {isSubmitting ? 'Recording...' : 'Record variation'}
        </button>
      </form>
    </section>
  )
}

export default RecordVariationForm
