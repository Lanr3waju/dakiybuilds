'use client'
import { useEffect, useState } from 'react'
import HorizontalLine from '../utils/HorizontalLine'
import AppTheme from './AppTheme'
import {
  getAccountData,
  updateProfile,
  updateOrganization,
} from './supabaseTables'

function AccountSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [profileForm, setProfileForm] = useState({
    full_name: '',
    profession: '',
    tel: '',
  })
  const [orgForm, setOrgForm] = useState({ name: '', email: '', phone: '' })
  const [organizationId, setOrganizationId] = useState(null)
  const [profileStatus, setProfileStatus] = useState(null)
  const [orgStatus, setOrgStatus] = useState(null)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [isSavingOrg, setIsSavingOrg] = useState(false)

  useEffect(() => {
    const load = async () => {
      const account = await getAccountData()
      if (account) {
        setUser(account.user)
        setProfileForm({
          full_name: account.profile.full_name || '',
          profession: account.profile.profession || '',
          tel: account.profile.tel || '',
        })
        if (account.organization) {
          setOrganizationId(account.organization.id)
          setOrgForm({
            name: account.organization.name || '',
            email: account.organization.email || '',
            phone: account.organization.phone || '',
          })
        }
      }
      setLoading(false)
    }
    load()
  }, [])

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    if (!user?.id) return
    setIsSavingProfile(true)
    setProfileStatus(null)
    const { error } = await updateProfile(user.id, profileForm)
    setIsSavingProfile(false)
    setProfileStatus(
      error
        ? { type: 'error', message: error }
        : { type: 'success', message: 'Profile updated!' }
    )
  }

  const handleOrgSubmit = async (e) => {
    e.preventDefault()
    if (!organizationId) return
    setIsSavingOrg(true)
    setOrgStatus(null)
    const { error } = await updateOrganization(organizationId, orgForm)
    setIsSavingOrg(false)
    setOrgStatus(
      error
        ? { type: 'error', message: error }
        : { type: 'success', message: 'Organization updated!' }
    )
  }

  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-transparent">
        <span className="loading loading-dots loading-lg"></span>
        <p className="mt-4 text-lg">Loading your account...</p>
      </div>
    )
  }

  return (
    <main className="p-4">
      <h1 className="font-medium uppercase text-primary md:text-lg">
        Account Settings
      </h1>
      <HorizontalLine />

      <section className="my-8 rounded-lg bg-base-200/70 p-4">
        <h2 className="font-semibold uppercase text-primary-content/75">
          Your Profile
        </h2>
        <form
          className="mt-3 flex flex-col gap-3"
          onSubmit={handleProfileSubmit}
        >
          <input
            className="input input-bordered w-full"
            placeholder="Full name"
            value={profileForm.full_name}
            onChange={(e) =>
              setProfileForm({ ...profileForm, full_name: e.target.value })
            }
          />
          <input
            className="input input-bordered w-full"
            placeholder="Profession"
            value={profileForm.profession}
            onChange={(e) =>
              setProfileForm({ ...profileForm, profession: e.target.value })
            }
          />
          <input
            className="input input-bordered w-full"
            placeholder="Phone number"
            value={profileForm.tel}
            onChange={(e) =>
              setProfileForm({ ...profileForm, tel: e.target.value })
            }
          />
          <p className="text-sm opacity-60">Email: {user?.email}</p>
          {profileStatus && (
            <p
              className={`text-sm ${profileStatus.type === 'success' ? 'text-success' : 'text-error'}`}
            >
              {profileStatus.message}
            </p>
          )}
          <button
            className="btn btn-primary w-full md:w-fit"
            type="submit"
            disabled={isSavingProfile}
          >
            {isSavingProfile ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </section>

      <HorizontalLine />

      <section className="my-8 rounded-lg bg-base-200/70 p-4">
        <h2 className="font-semibold uppercase text-primary-content/75">
          Organization
        </h2>
        <form className="mt-3 flex flex-col gap-3" onSubmit={handleOrgSubmit}>
          <input
            className="input input-bordered w-full"
            placeholder="Organization name"
            value={orgForm.name}
            onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
          />
          <input
            className="input input-bordered w-full"
            placeholder="Organization email"
            value={orgForm.email}
            onChange={(e) => setOrgForm({ ...orgForm, email: e.target.value })}
          />
          <input
            className="input input-bordered w-full"
            placeholder="Organization phone"
            value={orgForm.phone}
            onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })}
          />
          {orgStatus && (
            <p
              className={`text-sm ${orgStatus.type === 'success' ? 'text-success' : 'text-error'}`}
            >
              {orgStatus.message}
            </p>
          )}
          <button
            className="btn btn-primary w-full md:w-fit"
            type="submit"
            disabled={isSavingOrg}
          >
            {isSavingOrg ? 'Saving...' : 'Save organization'}
          </button>
        </form>
      </section>

      <HorizontalLine />

      <section className="my-8">
        <h2 className="font-semibold uppercase text-primary-content/75">
          App theme
        </h2>
        <div className="mt-3">
          <AppTheme />
        </div>
      </section>

      <HorizontalLine />

      <section className="my-3 rounded-lg border-2 border-warning bg-warning/10 p-4 text-center">
        <h3 className="my-3 font-semibold text-warning-content">
          Sign out of your account
        </h3>
        <form action="/auth/logout" method="post">
          <button className="btn btn-warning mx-auto mb-3 block w-full md:w-2/5">
            Sign Out
          </button>
        </form>
      </section>
    </main>
  )
}

export default AccountSettingsPage
