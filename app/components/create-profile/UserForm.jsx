import React, { useRef, useState } from 'react'
import { renderInputField } from './RenderFields'
import { initialUserFormData } from './initialFormData'
import { useRouter } from 'next/navigation'
import { profileTable } from './supabaseTables'
import { createProfileForInvitedUser } from './invitedProfileTable'
import { useToast } from '../utils/Toast'

// Same permissive, international phone format as OrganizationForm.
const PHONE_REGEX = /^[+]?[\d\s\-()]{7,20}$/

function UserForm({ activateUserForm, inviteContext }) {
  const router = useRouter()
  const { showToast } = useToast()
  const [userFormData, setUserFormData] = useState({
    ...initialUserFormData,
    firstName: inviteContext?.name?.split(' ')?.[0] || '',
    lastName: inviteContext?.name?.split(' ')?.slice(1).join(' ') || '',
  })
  const [formErrors, setFormErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)

  const inputRefs = {
    firstName: useRef(),
    lastName: useRef(),
    profession: useRef(),
    tel: useRef(),
  }

  const validateForm = () => {
    const errors = {}

    if (!userFormData.firstName) {
      errors.firstName = 'First name is required'
    }

    if (!userFormData.lastName) {
      errors.lastName = 'Last name is required'
    }

    if (!userFormData.profession) {
      errors.profession = 'Profession is required'
    }

    if (!userFormData.tel) {
      errors.tel = 'Mobile number is required'
    } else if (!PHONE_REGEX.test(userFormData.tel)) {
      errors.tel = 'Please enter a valid phone number'
    }

    setFormErrors(errors)

    return Object.keys(errors).length === 0
  }

  const handleSubmission = async (event) => {
    const { firstName, lastName, profession, tel } = userFormData
    event.preventDefault()
    if (validateForm()) {
      setIsLoading(true)

      const result = inviteContext
        ? await createProfileForInvitedUser(inviteContext.projectId, {
            firstName,
            lastName,
            profession,
            tel,
          })
        : { error: (await profileTable(firstName, lastName, profession, tel))?.message }

      setIsLoading(false)

      if (!result.error) {
        window.account_creation_modal.showModal()
        router.push('/dakiyboard')
      } else {
        showToast(result.error, 'error')
      }
    }
  }

  const handleInputChange = (event) => {
    const { name, value } = event.target
    setUserFormData({
      ...userFormData,
      [name]: value,
    })
  }

  return (
    <section className={`${activateUserForm ? 'block' : 'hidden'}`}>
      <div className="flex flex-col items-start justify-between gap-2 md:flex-row md:items-end">
        <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
          Your Profile
        </p>
        {!inviteContext && (
          <ul className="steps steps-vertical md:steps-horizontal font-Roboto text-xs uppercase tracking-widest">
            <li className="step step-primary">Organization</li>
            <li className="step step-primary">Your profile</li>
          </ul>
        )}
      </div>
      <form
        className="mx-auto mt-4 flex w-full flex-col rounded-lg border border-line bg-panel p-6 md:p-8"
        noValidate
        onSubmit={handleSubmission}
      >
        {renderInputField(
          'firstName',
          'Your first name',
          'text',
          userFormData,
          handleInputChange,
          inputRefs.firstName,
          formErrors.firstName
        )}

        {renderInputField(
          'lastName',
          'Your last name',
          'text',
          userFormData,
          handleInputChange,
          inputRefs.lastName,
          formErrors.lastName
        )}

        {renderInputField(
          'profession',
          'Your profession / occupation',
          'text',
          userFormData,
          handleInputChange,
          inputRefs.profession,
          formErrors.profession
        )}

        {renderInputField(
          'tel',
          'Your mobile number',
          'tel',
          userFormData,
          handleInputChange,
          inputRefs.tel,
          formErrors.tel
        )}
        <button
          className="mt-2 rounded-lg bg-safety px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:opacity-40"
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="loading loading-dots loading-lg"></span>
          ) : inviteContext ? (
            'Join team'
          ) : (
            'Create Profile'
          )}
        </button>
      </form>
    </section>
  )
}

export default UserForm
