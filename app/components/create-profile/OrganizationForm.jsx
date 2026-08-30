import { useRef, useState } from 'react'
import { initialOrganizationFormData } from './initialFormData'
import { renderInputField } from './RenderFields'
import { organizationTable } from './supabaseTables'
import { useToast } from '../utils/Toast'

// Permissive, international phone format: optional leading +, digits,
// spaces, hyphens, and parentheses, 7-20 characters. The previous
// "exactly 11 digits" rule assumed Nigerian numbers and blocked
// anyone else from ever completing signup.
const PHONE_REGEX = /^[+]?[\d\s\-()]{7,20}$/

function OrganizationForm({ setActivateUserForm, activateUserForm }) {
  const [organizationFormData, setOrganizationFormData] = useState(
    initialOrganizationFormData
  )
  const [formErrors, setFormErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const { showToast } = useToast()

  const inputRefs = {
    organizationName: useRef(),
    organizationEmail: useRef(),
    organizationTel: useRef(),
    staffs: useRef(),
  }

  const validateForm = () => {
    const errors = {}

    if (!organizationFormData.organizationName) {
      errors.organizationName = 'Organization name is required'
    }

    if (!organizationFormData.organizationEmail) {
      errors.organizationEmail = 'Organization email is required'
    } else if (!/^\S+@\S+\.\S+$/.test(organizationFormData.organizationEmail)) {
      errors.organizationEmail = 'Invalid email format'
    }

    if (!organizationFormData.organizationTel) {
      errors.organizationTel = 'Organization phone number is required'
    } else if (!PHONE_REGEX.test(organizationFormData.organizationTel)) {
      errors.organizationTel = 'Please enter a valid phone number'
    }

    if (!organizationFormData.staffs) {
      errors.staffs = 'Number of staffs is required'
    } else if (!/^\d+$/.test(organizationFormData.staffs)) {
      errors.staffs = 'Please enter a valid number '
    }

    setFormErrors(errors)

    return Object.keys(errors).length === 0
  }

  const handleInputChange = (event) => {
    const { name, value } = event.target
    setOrganizationFormData({
      ...organizationFormData,
      [name]: value,
    })
  }

  const handleSubmission = async (event) => {
    const { organizationEmail, organizationName, organizationTel, staffs } =
      organizationFormData
    event.preventDefault()
    if (validateForm()) {
      setIsLoading(true)
      const error = await organizationTable(
        organizationName,
        organizationEmail,
        organizationTel,
        staffs
      )
      const errorMessage = error?.message
      if (!errorMessage) {
        setActivateUserForm(true)
        showToast(
          'Organization saved — now fill in your profile details.',
          'success'
        )
      } else {
        setIsLoading(false)
        showToast(`${errorMessage} Try again!`, 'error')
      }
    }
  }

  return (
    <section className={`${activateUserForm ? 'hidden' : 'block'}`}>
      <div className="flex flex-col items-start justify-between gap-2 md:flex-row md:items-end">
        <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
          Organization Details
        </p>
        <ul className="steps steps-vertical md:steps-horizontal font-Roboto text-xs uppercase tracking-widest">
          <li className="step step-primary">Organization</li>
          <li className="step">Your profile</li>
        </ul>
      </div>
      <form
        className="mx-auto mt-4 flex w-full flex-col rounded-lg border border-line bg-panel p-6 md:p-8"
        noValidate
        onSubmit={handleSubmission}
      >
        {renderInputField(
          'organizationName',
          'Organization name',
          'text',
          organizationFormData,
          handleInputChange,
          inputRefs.organizationName,
          formErrors.organizationName
        )}

        {renderInputField(
          'organizationEmail',
          'Organization email',
          'email',
          organizationFormData,
          handleInputChange,
          inputRefs.organizationEmail,
          formErrors.organizationEmail
        )}

        {renderInputField(
          'organizationTel',
          'Organization phone number',
          'tel',
          organizationFormData,
          handleInputChange,
          inputRefs.organizationTel,
          formErrors.organizationTel
        )}

        {renderInputField(
          'staffs',
          'Number of staffs',
          'number',
          organizationFormData,
          handleInputChange,
          inputRefs.staffs,
          formErrors.staffs
        )}

        <button
          className="mt-2 rounded-lg bg-safety px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:opacity-40"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? (
            <span className="loading loading-dots loading-lg"></span>
          ) : (
            'Save & Continue'
          )}
        </button>
      </form>
    </section>
  )
}

export default OrganizationForm
