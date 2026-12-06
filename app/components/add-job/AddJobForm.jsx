'use client'
import React, { useContext, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import SuccessModal from './SuccessModal'
import { validateForm } from './validateForm'
import { projectsTable } from './supabase-tables'
import { DakiyStore } from '@/context/context'
import { handleFileUpload } from './FileUploader'
import { useToast } from '../utils/Toast'
import { useIsOrgAdmin } from '../utils/usePermissions'
import LoadingScreen from '../utils/LoadingScreen'
import { DoneOutline } from '@mui/icons-material'

const jobTypes = [
  'General Construction',
  'Electrical',
  'Plumbing',
  'HVAC',
  'Roofing',
  'Masonry',
  'Carpentry',
  'Painting & Finishing',
  'Landscaping',
  'Renovation',
  'Demolition',
  'Maintenance',
  'Other',
]

const currencies = [
  'USD', 'EUR', 'GBP', 'NGN', 'ZAR', 'KES', 'GHS', 'EGP',
  'INR', 'CAD', 'AUD', 'AED', 'CNY', 'JPY', 'BRL', 'MXN', 'PHP', 'PKR',
]

const fieldLabel = 'mt-4 block font-Roboto text-xs uppercase tracking-widest text-steel'

const AddJobForm = () => {
  const initialJobData = {
    jobName: '',
    jobLocation: '',
    jobType: '',
    currency: 'USD',
    contractSum: '',
    agreedStartDate: '',
    estimatedFinishDate: '',
    initialAdvancePayment: '',
    clientName: '',
    clientEmail: '',
    projectDescription: '',
  }
  const containerRef = useRef(null)
  const refs = {
    jobName: useRef(null),
    jobLocation: useRef(null),
    jobType: useRef(null),
    currency: useRef(null),
    contractSum: useRef(null),
    agreedStartDate: useRef(null),
    estimatedFinishDate: useRef(null),
  }

  const [jobData, setJobData] = useState(initialJobData)
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const { setProjects, projects, setProjectSumAndDate, isDemo } = useContext(DakiyStore)
  const { isOrgAdmin, loading: orgAdminLoading } = useIsOrgAdmin()
  const { showToast } = useToast()
  const [picture, setPicture] = useState(false)
  const [picturePath, setPicturePath] = useState(null)

  // Schedule setup: either a tailored template gets generated
  // automatically, or the user brings their own MS Project schedule -
  // never both, since generating a template over an imported schedule
  // would just overwrite what they uploaded.
  const [generateSchedule, setGenerateSchedule] = useState(true)
  const [scheduleFile, setScheduleFile] = useState(null) // { name, xmlText }
  const [scheduleFileError, setScheduleFileError] = useState('')
  const [isReadingScheduleFile, setIsReadingScheduleFile] = useState(false)

  const handleScheduleFileChange = async (event) => {
    const file = event.target.files?.[0]
    setScheduleFileError('')
    if (!file) {
      setScheduleFile(null)
      return
    }

    if (!file.name.toLowerCase().endsWith('.xml')) {
      setScheduleFileError(
        'That needs to be an XML export - in MS Project, use File > Save As and choose XML as the file type.'
      )
      event.target.value = ''
      setScheduleFile(null)
      return
    }

    setIsReadingScheduleFile(true)
    try {
      const xmlText = await file.text()
      setScheduleFile({ name: file.name, xmlText })
      setGenerateSchedule(false) // uploading a real schedule takes priority over a generated template
    } catch {
      setScheduleFileError('Could not read that file. Please try again.')
      setScheduleFile(null)
    } finally {
      setIsReadingScheduleFile(false)
    }
  }

  const clearScheduleFile = () => {
    setScheduleFile(null)
    setScheduleFileError('')
  }

  useEffect(() => {
    // Guards against the crash this used to have: with an empty
    // dependency array, this only ever ran once, right after the
    // FIRST commit - and since orgAdminLoading starts true, that
    // first commit renders <LoadingScreen /> instead of the form
    // below, so containerRef was never attached to anything yet.
    // Depending on [orgAdminLoading, isOrgAdmin] instead means this
    // re-runs once the real form actually mounts.
    if (!containerRef.current) return

    const handleWheel = (e) => {
      e.preventDefault() // Prevent the default scrolling behavior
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
  }, [orgAdminLoading, isOrgAdmin])

  const handleInputChange = (event) => {
    const { name, value } = event.target
    setErrors({})
    setJobData({
      ...jobData,
      [name]: value,
    })
  }

  const handleFileChange = async (event) => {
    setIsLoading(true)
    const result = await handleFileUpload(event)
    setIsLoading(false)

    if (!result.success) {
      if (result.error) showToast(result.error, 'error')
      return
    }
    setPicture(true)
    setPicturePath(result.path)
  }

  const handleSubmission = async (event) => {
    event.preventDefault()
    if (isDemo) {
      window.dispatchEvent(
        new CustomEvent('dakiy-demo-guard', {
          detail: {
            action: 'create a new project',
            trigger: 'add_job_form',
          },
        })
      )
      return
    }
    const newErrors = validateForm(jobData)
    if (Object.keys(newErrors).length === 0) {
      setIsLoading(true)
      const { data, error } = await projectsTable(jobData, picturePath, {
        generateSchedule,
        scheduleXml: scheduleFile?.xmlText || null,
      })
      setIsLoading(false)

      if (error) {
        showToast(error.message, 'error')
        return
      }

      setProjects([...projects, data])
      setProjectSumAndDate((prevState) => ({
        ...prevState,
        projectContractSum: data.contract_sum,
        projectFinishDate: data.finish_date,
      }))
      window.job_addition_modal.showModal()
      setPicture(false)
      setPicturePath(null)
      setJobData(initialJobData)
      setGenerateSchedule(true)
      setScheduleFile(null)
    } else {
      for (const field in newErrors) {
        if (newErrors[field] && refs[field]) {
          refs[field].current.scrollIntoView({ behavior: 'smooth' })
          break
        }
      }
      setErrors(newErrors)
    }
  }

  if (orgAdminLoading) {
    return <LoadingScreen />
  }

  if (!isOrgAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
        <h1 className="max-w-md rounded-lg border-2 border-safety bg-safety/10 p-6 text-center font-Roboto text-lg font-bold text-safety">
          Only organization admins can add new projects. Ask your Super Admin to add this one.
        </h1>
      </div>
    )
  }

  return (
    <div className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
      <SuccessModal />
      <p className="font-Roboto text-xs uppercase tracking-[0.2em] text-chalk">
        New project
      </p>
      <h1 className="mt-1 font-Jakarta text-2xl font-black uppercase text-concrete md:text-3xl">
        Add Job
      </h1>
      <p className="mt-2 max-w-2xl font-Roboto text-sm text-steel">
        Fields marked required are what we use to track and forecast this
        project. Everything else is optional context you can add now or
        later.
      </p>

      <form
        ref={containerRef}
        onSubmit={handleSubmission}
        className="mx-auto mt-5 flex w-full max-w-3xl flex-col rounded-lg border border-line bg-panel p-6 md:p-8"
      >
        <Link
          className="ml-auto rounded-lg border border-line px-3 py-1 font-Roboto text-xs uppercase tracking-widest text-steel hover:text-red-700"
          href="/dakiyboard"
        >
          Cancel
        </Link>

        {/* File Upload */}
        <section className="mt-2">
          <p className="font-Roboto text-sm text-steel">
            Upload a site picture, if available.{' '}
            <span className="text-safety">
              (1MB maximum) wait for the &apos;uploaded successfully&apos; alert before leaving the page.
            </span>
          </p>
          <div className="mt-2 flex items-center">
            <input
              className="file-input file-input-bordered w-full max-w-md"
              type="file"
              accept="image/png, image/jpeg, image/webp"
              onChange={handleFileChange}
            />
            {isLoading && (
              <span className="loading loading-spinner loading-md ml-4 text-chalk"></span>
            )}
            {picture && <DoneOutline className="ml-4 text-chalk" />}
          </div>
        </section>

        <h3 className="mb-1 mt-6 border-t border-line pt-4 font-Roboto text-xs uppercase tracking-widest text-chalk">
          Schedule setup
        </h3>
        <p className="font-Roboto text-sm text-steel">
          Start with a tailored phase template, bring in an existing schedule
          from Microsoft Project, or skip both and build the Gantt chart
          manually later.
        </p>

        <label className="mt-3 flex items-center gap-2 font-Roboto text-sm text-concrete">
          <input
            type="checkbox"
            className="checkbox checkbox-sm"
            checked={generateSchedule}
            disabled={!!scheduleFile}
            onChange={(e) => setGenerateSchedule(e.target.checked)}
          />
          Generate a tailored schedule template for this project
        </label>
        {scheduleFile && (
          <p className="mt-1 font-Roboto text-xs text-steel">
            Disabled while a Microsoft Project file is attached below - remove it to generate a template instead.
          </p>
        )}

        <div className="mt-3">
          <p className="font-Roboto text-sm text-steel">
            Or attach an existing schedule / program of works from Microsoft
            Project.{' '}
            <span className="text-safety">
              Export it first: in MS Project, File &gt; Save As, choose XML as
              the file type. Native .mpp files aren&apos;t supported yet.
            </span>
          </p>
          <div className="mt-2 flex items-center">
            <input
              className="file-input file-input-bordered w-full max-w-md"
              type="file"
              accept=".xml,text/xml,application/xml"
              onChange={handleScheduleFileChange}
            />
            {isReadingScheduleFile && (
              <span className="loading loading-spinner loading-md ml-4 text-chalk"></span>
            )}
            {scheduleFile && (
              <button
                type="button"
                onClick={clearScheduleFile}
                className="ml-4 font-Roboto text-xs uppercase tracking-widest text-steel hover:text-red-700"
              >
                Remove
              </button>
            )}
          </div>
          {scheduleFile && (
            <p className="mt-1 font-Roboto text-xs text-chalk">Attached: {scheduleFile.name}</p>
          )}
          {scheduleFileError && (
            <p className="mt-1 font-Roboto text-sm text-red-700">{scheduleFileError}</p>
          )}
        </div>

        <h3 className="mb-1 mt-6 border-t border-line pt-4 font-Roboto text-xs uppercase tracking-widest text-chalk">
          Required
        </h3>

        <label htmlFor="jobName" className={fieldLabel}>Project Name</label>
        <input
          ref={refs.jobName}
          className="input input-bordered mt-1 w-full"
          type="text"
          id="jobName"
          name="jobName"
          value={jobData.jobName}
          onChange={handleInputChange}
        />
        {errors.jobName && (
          <p className="mt-1 font-Roboto text-sm text-red-700">{errors.jobName}</p>
        )}

        <label htmlFor="jobType" className={fieldLabel}>Project Type</label>
        <select
          ref={refs.jobType}
          className="select select-bordered mt-1 w-full max-w-md"
          id="jobType"
          name="jobType"
          value={jobData.jobType}
          onChange={handleInputChange}
        >
          <option disabled value="">
            Select project type
          </option>
          {jobTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        {errors.jobType && (
          <p className="mt-1 font-Roboto text-sm text-red-700">{errors.jobType}</p>
        )}

        <label htmlFor="jobLocation" className={fieldLabel}>Location</label>
        <input
          ref={refs.jobLocation}
          className="input input-bordered mt-1 w-full"
          type="text"
          id="jobLocation"
          name="jobLocation"
          placeholder="City, state/region, country"
          value={jobData.jobLocation}
          onChange={handleInputChange}
        />
        {errors.jobLocation && (
          <p className="mt-1 font-Roboto text-sm text-red-700">{errors.jobLocation}</p>
        )}

        <div className="flex w-full items-start gap-3">
          <div className="w-1/3">
            <label htmlFor="currency" className={fieldLabel}>Currency</label>
            <select
              ref={refs.currency}
              className="select select-bordered mt-1 w-full"
              id="currency"
              name="currency"
              value={jobData.currency}
              onChange={handleInputChange}
            >
              {currencies.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label htmlFor="contractSum" className={fieldLabel}>Contract Sum</label>
            <input
              ref={refs.contractSum}
              className="input input-bordered mt-1 w-full"
              type="number"
              id="contractSum"
              name="contractSum"
              value={jobData.contractSum}
              onChange={handleInputChange}
            />
          </div>
        </div>
        {errors.contractSum && (
          <p className="mt-1 font-Roboto text-sm text-red-700">{errors.contractSum}</p>
        )}

        <div className="flex w-full items-start gap-3">
          <div className="flex-1">
            <label htmlFor="agreedStartDate" className={fieldLabel}>Agreed Start Date</label>
            <input
              ref={refs.agreedStartDate}
              className="input input-bordered mt-1 w-full"
              type="date"
              id="agreedStartDate"
              name="agreedStartDate"
              value={jobData.agreedStartDate}
              onChange={handleInputChange}
            />
            {errors.agreedStartDate && (
              <p className="mt-1 font-Roboto text-sm text-red-700">
                {errors.agreedStartDate}
              </p>
            )}
          </div>
          <div className="flex-1">
            <label htmlFor="estimatedFinishDate" className={fieldLabel}>Estimated Finish Date</label>
            <input
              ref={refs.estimatedFinishDate}
              className="input input-bordered mt-1 w-full"
              type="date"
              id="estimatedFinishDate"
              name="estimatedFinishDate"
              value={jobData.estimatedFinishDate}
              onChange={handleInputChange}
            />
            {errors.estimatedFinishDate && (
              <p className="mt-1 font-Roboto text-sm text-red-700">
                {errors.estimatedFinishDate}
              </p>
            )}
          </div>
        </div>

        <h3 className="mb-1 mt-6 border-t border-line pt-4 font-Roboto text-xs uppercase tracking-widest text-chalk">
          Optional
        </h3>

        <label htmlFor="initialAdvancePayment" className={fieldLabel}>Initial Advance Payment</label>
        <input
          className="input input-bordered mt-1 w-full"
          type="number"
          id="initialAdvancePayment"
          name="initialAdvancePayment"
          placeholder="Leave blank if none yet"
          value={jobData.initialAdvancePayment}
          onChange={handleInputChange}
        />

        <label htmlFor="clientName" className={fieldLabel}>Client Name</label>
        <input
          className="input input-bordered mt-1 w-full"
          type="text"
          id="clientName"
          name="clientName"
          value={jobData.clientName}
          onChange={handleInputChange}
        />

        <label htmlFor="clientEmail" className={fieldLabel}>Client Email</label>
        <input
          className="input input-bordered mt-1 w-full"
          type="email"
          id="clientEmail"
          name="clientEmail"
          value={jobData.clientEmail}
          onChange={handleInputChange}
        />
        {errors.clientEmail && (
          <p className="mt-1 font-Roboto text-sm text-red-700">{errors.clientEmail}</p>
        )}

        <label htmlFor="projectDescription" className={fieldLabel}>Project Description</label>
        <textarea
          id="projectDescription"
          name="projectDescription"
          value={jobData.projectDescription}
          onChange={handleInputChange}
          rows={4}
          className="textarea textarea-bordered mt-1 w-full p-3 text-sm"
          placeholder="Scope of work, notes for your team, or anything worth having on record"
        ></textarea>

        <button
          className="mt-6 rounded-lg bg-safety px-5 py-3 font-Roboto text-xs uppercase tracking-widest text-white disabled:opacity-40"
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="loading loading-dots loading-lg"></span>
          ) : picture ? (
            'Add Job'
          ) : (
            "You've not uploaded a site picture, submit anyway?"
          )}
        </button>
      </form>
    </div>
  )
}

export default AddJobForm
