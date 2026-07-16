'use client'
import React, { useContext, useEffect, useRef, useState } from 'react'
import HorizontalLine from '../utils/HorizontalLine'
import Link from 'next/link'
import SuccessModal from './SuccessModal'
import { validateForm } from './validateForm'
import { projectsTable } from './supabase-tables'
import { DakiyStore } from '@/context/context'
import { handleFileUpload } from './FileUploader'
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
  const { setProjects, projects, setProjectSumAndDate } = useContext(DakiyStore)
  const [picture, setPicture] = useState(false)

  useEffect(() => {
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
  }, [])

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
    const result = await handleFileUpload(event, jobData.jobName)
    if (result !== '') {
      setIsLoading(false)
    }
    if (result === true) {
      setIsLoading(false)
      setPicture(true)
    }
  }

  const handleSubmission = async (event) => {
    event.preventDefault()
    const newErrors = validateForm(jobData)
    if (Object.keys(newErrors).length === 0) {
      setIsLoading(true)
      const { data, error } = await projectsTable(jobData)
      setIsLoading(false)

      if (error) {
        alert(error.message)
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
      setJobData(initialJobData)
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

  return (
    <section className="p-6">
      <SuccessModal />
      <h2 className="text-xl font-bold uppercase text-primary-content/75">
        Add Job
      </h2>
      <HorizontalLine />
      <h2 className="font-bold text-primary">
        Fields marked required are what we use to track and forecast this
        project. Everything else is optional context you can add now or
        later.
      </h2>
      <form
        ref={containerRef}
        onSubmit={handleSubmission}
        className="mx-auto mb-10 mt-5 flex w-5/6 flex-col rounded-lg bg-base-200 p-10 shadow-md shadow-base-300"
      >
        <Link
          className="btn btn-error mb-3 ml-auto w-full text-3xl md:max-w-fit"
          href="/dakiyboard"
        >
          X
        </Link>

        {/* File Upload */}
        <section>
          <p className="text-sm font-medium">
            Upload a site picture, if available{' '}
            <span className="text-error">
              (900kb maximum image size) please wait till you get an alert
              &apos;File uploaded successfully&apos; before leaving the page.
            </span>
          </p>
          <div className="flex items-center">
            <input
              disabled={!jobData.jobName || !jobData.jobLocation}
              className="file-input file-input-bordered file-input-primary mb-1 w-full max-w-md"
              type="file"
              accept="image/png, image/jpeg, image/webp"
              onChange={handleFileChange}
            />
            {isLoading && (
              <span className="loading loading-spinner loading-md ml-4 text-primary"></span>
            )}
            {picture && <DoneOutline className="ml-4 text-green-500" />}
          </div>
          <p className="m-1 rounded-md bg-error p-2 text-xs text-white">
            Add the project name and location below first to unlock the site
            picture upload.
          </p>
        </section>

        <h3 className="mb-2 mt-6 font-Mono text-xs uppercase tracking-widest text-primary">
          Required
        </h3>

        <label htmlFor="jobName">Project Name</label>
        <input
          ref={refs.jobName}
          className="input input-bordered input-primary mb-1 w-full font-Roboto"
          type="text"
          id="jobName"
          name="jobName"
          value={jobData.jobName}
          onChange={handleInputChange}
        />
        {errors.jobName && (
          <p className="mb-5 font-Roboto text-error">{errors.jobName}</p>
        )}

        <label htmlFor="jobType">Project Type</label>
        <select
          ref={refs.jobType}
          className="select select-bordered select-primary mb-1 w-full max-w-md font-Roboto"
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
          <p className="mb-5 font-Roboto text-error">{errors.jobType}</p>
        )}

        <label htmlFor="jobLocation">Location</label>
        <input
          ref={refs.jobLocation}
          className="input input-bordered input-primary mb-1 w-full font-Roboto"
          type="text"
          id="jobLocation"
          name="jobLocation"
          placeholder="City, state/region, country"
          value={jobData.jobLocation}
          onChange={handleInputChange}
        />
        {errors.jobLocation && (
          <p className="mb-5 font-Roboto text-error">{errors.jobLocation}</p>
        )}

        <div className="flex w-full items-start gap-3">
          <div className="w-1/3">
            <label htmlFor="currency">Currency</label>
            <select
              ref={refs.currency}
              className="select select-bordered select-primary mb-1 w-full font-Roboto"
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
            <label htmlFor="contractSum">Contract Sum</label>
            <input
              ref={refs.contractSum}
              className="input input-bordered input-primary mb-1 w-full font-Roboto"
              type="number"
              id="contractSum"
              name="contractSum"
              value={jobData.contractSum}
              onChange={handleInputChange}
            />
          </div>
        </div>
        {errors.contractSum && (
          <p className="mb-5 font-Roboto text-error">{errors.contractSum}</p>
        )}

        <div className="flex w-full items-start gap-3">
          <div className="flex-1">
            <label htmlFor="agreedStartDate">Agreed Start Date</label>
            <input
              ref={refs.agreedStartDate}
              className="input input-bordered input-primary mb-1 w-full font-Roboto"
              type="date"
              id="agreedStartDate"
              name="agreedStartDate"
              value={jobData.agreedStartDate}
              onChange={handleInputChange}
            />
            {errors.agreedStartDate && (
              <p className="mb-5 font-Roboto text-error">
                {errors.agreedStartDate}
              </p>
            )}
          </div>
          <div className="flex-1">
            <label htmlFor="estimatedFinishDate">Estimated Finish Date</label>
            <input
              ref={refs.estimatedFinishDate}
              className="input input-bordered input-primary mb-1 w-full font-Roboto"
              type="date"
              id="estimatedFinishDate"
              name="estimatedFinishDate"
              value={jobData.estimatedFinishDate}
              onChange={handleInputChange}
            />
            {errors.estimatedFinishDate && (
              <p className="mb-5 font-Roboto text-error">
                {errors.estimatedFinishDate}
              </p>
            )}
          </div>
        </div>

        <h3 className="mb-2 mt-6 font-Mono text-xs uppercase tracking-widest text-primary">
          Optional
        </h3>

        <label htmlFor="initialAdvancePayment">Initial Advance Payment</label>
        <input
          className="input input-bordered input-primary mb-5 w-full font-Roboto"
          type="number"
          id="initialAdvancePayment"
          name="initialAdvancePayment"
          placeholder="Leave blank if none yet"
          value={jobData.initialAdvancePayment}
          onChange={handleInputChange}
        />

        <label htmlFor="clientName">Client Name</label>
        <input
          className="input input-bordered input-primary mb-5 w-full font-Roboto"
          type="text"
          id="clientName"
          name="clientName"
          value={jobData.clientName}
          onChange={handleInputChange}
        />

        <label htmlFor="clientEmail">Client Email</label>
        <input
          className="input input-bordered input-primary mb-1 w-full font-Roboto"
          type="email"
          id="clientEmail"
          name="clientEmail"
          value={jobData.clientEmail}
          onChange={handleInputChange}
        />
        {errors.clientEmail && (
          <p className="mb-5 font-Roboto text-error">{errors.clientEmail}</p>
        )}

        <label htmlFor="projectDescription">Project Description</label>
        <textarea
          id="projectDescription"
          name="projectDescription"
          value={jobData.projectDescription}
          onChange={handleInputChange}
          className="textarea textarea-primary textarea-lg mb-3 w-full p-3 text-sm tracking-widest"
          placeholder="Scope of work, notes for your team, or anything worth having on record"
        ></textarea>

        <button className="btn btn-primary mt-4" disabled={isLoading}>
          {isLoading ? (
            <span className="loading loading-dots loading-lg"></span>
          ) : picture ? (
            'Add Job'
          ) : (
            "You've not uploaded a site picture, submit anyway?"
          )}
        </button>
      </form>
    </section>
  )
}

export default AddJobForm
