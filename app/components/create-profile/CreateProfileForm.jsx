'use client'
import { useEffect, useState } from 'react'
import SuccessModal from './SuccessModal'
import OrganizationForm from './OrganizationForm'
import UserForm from './UserForm'
import Logo from '../utils/Logo'
import LoadingScreen from '../utils/LoadingScreen'
import { getInviteContext } from './invitedProfileTable'

function CreateProfileForm() {
  const [activateUserForm, setActivateUserForm] = useState(false)
  const [inviteContext, setInviteContext] = useState(undefined) // undefined = still checking

  useEffect(() => {
    const check = async () => {
      const context = await getInviteContext()
      setInviteContext(context)
    }
    check()
  }, [])

  if (inviteContext === undefined) {
    return <LoadingScreen />
  }

  const isInvitedUser = !!inviteContext

  return (
    <div className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
      <SuccessModal />
      <div className="mx-auto max-w-xl">
        <div className="flex justify-center">
          <Logo tone="light" />
        </div>
        <h1 className="mt-6 text-center font-Jakarta text-xl font-black uppercase text-concrete md:text-2xl">
          {isInvitedUser ? 'Join your team' : 'Set up your profile'}
        </h1>
        <p className="mt-2 text-center font-Roboto text-sm text-steel">
          {isInvitedUser
            ? `You've been invited to "${inviteContext.projectName || 'a project'}". Just a couple of details to finish setting up.`
            : 'A couple of quick details before you get to your dashboard.'}
        </p>

        {!isInvitedUser && (
          <OrganizationForm
            activateUserForm={activateUserForm}
            setActivateUserForm={setActivateUserForm}
          />
        )}

        <UserForm
          activateUserForm={isInvitedUser ? true : activateUserForm}
          inviteContext={inviteContext}
        />
      </div>
    </div>
  )
}

export default CreateProfileForm
