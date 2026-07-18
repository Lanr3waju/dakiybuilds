'use client'
import { useState } from 'react'
import SuccessModal from './SuccessModal'
import OrganizationForm from './OrganizationForm'
import UserForm from './UserForm'
import Logo from '../utils/Logo'

function CreateProfileForm() {
  const [activateUserForm, setActivateUserForm] = useState(false)

  return (
    <div className="bg-blueprint-grid min-h-screen bg-ink p-4 md:p-6">
      <SuccessModal />
      <div className="mx-auto max-w-xl">
        <div className="flex justify-center">
          <Logo tone="light" />
        </div>
        <h1 className="mt-6 text-center font-Shoulders text-xl font-black uppercase text-concrete md:text-2xl">
          Set up your profile
        </h1>
        <p className="mt-2 text-center font-Plex text-sm text-steel">
          A couple of quick details before you get to your dashboard.
        </p>
        <OrganizationForm
          activateUserForm={activateUserForm}
          setActivateUserForm={setActivateUserForm}
        />
        <UserForm activateUserForm={activateUserForm} />
      </div>
    </div>
  )
}

export default CreateProfileForm
