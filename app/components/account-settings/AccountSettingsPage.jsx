'use client'
import LoadingScreen from '../utils/LoadingScreen'
import { useEffect, useState } from 'react'
import {
  getAccountData,
  updateProfile,
  updateOrganization,
  changePassword,
} from './supabaseTables'
import { useToast } from '../utils/Toast'
import { triggerSocialPostNow, canManageSocialPosts } from '../social/actions'

function AccountSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [profileForm, setProfileForm] = useState({
    full_name: '',
    profession: '',
    tel: '',
  })
  const [orgForm, setOrgForm] = useState({
    name: '',
    email: '',
    phone: '',
    founded_year: '',
    number_of_staffs: '',
    holiday_country: '',
  })
  const [organizationId, setOrganizationId] = useState(null)
  const [profileStatus, setProfileStatus] = useState(null)
  const [orgStatus, setOrgStatus] = useState(null)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [isSavingOrg, setIsSavingOrg] = useState(false)
  const [isPosting, setIsPosting] = useState(false)
  const [showSocialSection, setShowSocialSection] = useState(false)
  const { showToast } = useToast()
  const [passwordForm, setPasswordForm] = useState({ newPassword: '', confirmPassword: '' })
  const [isSavingPassword, setIsSavingPassword] = useState(false)
  const [theme, setTheme] = useState('dakiy')

  useEffect(() => {
    // Server-checked (SOCIAL_ADMIN_EMAILS), not inferred from
    // anything client-visible - this call is what actually decides
    // whether the section renders, the client never sees the
    // allowlist itself.
    canManageSocialPosts().then(setShowSocialSection)
  }, [])

  useEffect(() => {
    if (window.localStorage.getItem('dakiy-theme') === 'dakiy-dark') {
      setTheme('dakiy-dark')
    }
  }, [])

  const updateTheme = (nextTheme) => {
    setTheme(nextTheme)
    window.localStorage.setItem('dakiy-theme', nextTheme)
    document.documentElement.dataset.theme = nextTheme
    window.dispatchEvent(new CustomEvent('dakiy-theme-change', { detail: nextTheme }))
  }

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
            founded_year: account.organization.founded_year || '',
            number_of_staffs: account.organization.number_of_staffs || '',
            holiday_country: account.organization.holiday_country || '',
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
    const { error } = await updateOrganization(organizationId, {
      ...orgForm,
      founded_year: orgForm.founded_year ? parseInt(orgForm.founded_year, 10) : null,
      number_of_staffs: orgForm.number_of_staffs
        ? parseInt(orgForm.number_of_staffs, 10)
        : null,
    })
    setIsSavingOrg(false)
    setOrgStatus(
      error
        ? { type: 'error', message: error }
        : { type: 'success', message: 'Organization updated!' }
    )
  }

  const handlePostNow = async () => {
    setIsPosting(true)
    let result
    try {
      result = await triggerSocialPostNow()
    } catch (err) {
      setIsPosting(false)
      showToast('Something went wrong posting. Please try again.', 'error')
      return
    }
    setIsPosting(false)
    const { data, error } = result
    if (error) {
      showToast(error.message, 'error')
      return
    }
    const posted = data.results.filter((r) => r.status === 'posted').map((r) => r.platform)
    const failed = data.results.filter((r) => r.status === 'failed')
    if (posted.length > 0) {
      showToast(`Posted to ${posted.join(' and ')}.`, 'success')
    }
    if (failed.length > 0) {
      showToast(
        `Failed on ${failed.map((f) => f.platform).join(', ')}: ${failed[0].error}`,
        'error'
      )
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (passwordForm.newPassword.length < 8) {
      showToast('Password must be at least 8 characters.', 'error')
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('Passwords do not match.', 'error')
      return
    }

    setIsSavingPassword(true)
    const { error } = await changePassword(passwordForm.newPassword)
    setIsSavingPassword(false)

    if (error) {
      showToast(error, 'error')
      return
    }
    showToast('Password updated', 'success')
    setPasswordForm({ newPassword: '', confirmPassword: '' })
  }

  if (loading) {
    return (
      <LoadingScreen />
    )
  }

  return (
    <main className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
      <p className="font-Roboto text-xs uppercase tracking-[0.2em] text-chalk">
        You, not just this project
      </p>
      <h1 className="mt-1 font-Jakarta text-2xl font-black uppercase text-concrete md:text-3xl">
        Account Settings
      </h1>

      <section className="mt-5 rounded-lg border border-line bg-panel p-4">
        <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">Appearance</p>
        <p className="mt-2 font-Roboto text-sm text-steel">
          Choose the workspace theme that is easiest on your eyes.
        </p>
        <div className="mt-4 inline-flex rounded-lg border border-line bg-canvas p-1">
          <button
            type="button"
            onClick={() => updateTheme('dakiy')}
            aria-pressed={theme === 'dakiy'}
            className={`rounded-md px-4 py-2 font-Roboto text-sm font-semibold transition-colors ${
              theme === 'dakiy'
                ? 'bg-safety text-white shadow-sm'
                : 'text-steel hover:text-concrete'
            }`}
          >
            Light mode
          </button>
          <button
            type="button"
            onClick={() => updateTheme('dakiy-dark')}
            aria-pressed={theme === 'dakiy-dark'}
            className={`rounded-md px-4 py-2 font-Roboto text-sm font-semibold transition-colors ${
              theme === 'dakiy-dark'
                ? 'bg-chalk text-[#0E1420] shadow-sm'
                : 'text-steel hover:text-concrete'
            }`}
          >
            Dark mode
          </button>
        </div>
      </section>

      <section className="mt-5 rounded-lg border border-line bg-panel p-4">
        <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
          Your Profile
        </p>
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
            className="input input-bordered w-full font-Roboto tabular-nums"
            type="tel"
            placeholder="Phone number"
            value={profileForm.tel}
            onChange={(e) =>
              setProfileForm({ ...profileForm, tel: e.target.value })
            }
          />
          <p className="font-Roboto text-sm text-steel">Email: {user?.email}</p>
          {profileStatus && (
            <p
              className={`font-Roboto text-sm ${profileStatus.type === 'success' ? 'text-chalk' : 'text-red-700'}`}
            >
              {profileStatus.message}
            </p>
          )}
          <button
            className="rounded-lg bg-safety px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:opacity-40 md:w-fit"
            type="submit"
            disabled={isSavingProfile}
          >
            {isSavingProfile ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </section>

      <section className="mt-5 rounded-lg border border-line bg-panel p-4">
        <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
          Organization
        </p>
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
            className="input input-bordered w-full font-Roboto tabular-nums"
            type="tel"
            placeholder="Organization phone"
            value={orgForm.phone}
            onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })}
          />
          <div className="flex gap-3">
            <input
              className="input input-bordered w-full font-Roboto tabular-nums"
              type="number"
              placeholder="Year founded"
              value={orgForm.founded_year}
              onChange={(e) => setOrgForm({ ...orgForm, founded_year: e.target.value })}
            />
            <input
              className="input input-bordered w-full font-Roboto tabular-nums"
              type="number"
              placeholder="Number of staff"
              value={orgForm.number_of_staffs}
              onChange={(e) => setOrgForm({ ...orgForm, number_of_staffs: e.target.value })}
            />
          </div>
          <div>
            <input
              className="input input-bordered w-full font-Roboto uppercase"
              placeholder="Holiday country code (e.g. NG, US, GB)"
              maxLength={2}
              value={orgForm.holiday_country}
              onChange={(e) =>
                setOrgForm({ ...orgForm, holiday_country: e.target.value.toUpperCase() })
              }
            />
            <p className="mt-1 font-Roboto text-xs text-steel">
              2-letter country code. Used by the AI forecast to factor public holidays into
              schedule projections.
            </p>
          </div>
          {orgStatus && (
            <p
              className={`font-Roboto text-sm ${orgStatus.type === 'success' ? 'text-chalk' : 'text-red-700'}`}
            >
              {orgStatus.message}
            </p>
          )}
          <button
            className="rounded-lg bg-safety px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:opacity-40 md:w-fit"
            type="submit"
            disabled={isSavingOrg}
          >
            {isSavingOrg ? 'Saving...' : 'Save organization'}
          </button>
        </form>
      </section>

      {showSocialSection && (
        <section className="mt-5 rounded-lg border border-line bg-panel p-4">
          <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
            Social Media
          </p>
          <p className="mt-2 max-w-md font-Roboto text-sm text-steel">
            A post generates and publishes automatically every day (Instagram + LinkedIn, no
            review step). Use this to generate and publish one on demand - useful for checking
            output quality, or just posting something today without waiting for the schedule.
          </p>
          <button
            className="mt-3 rounded-lg border border-chalk px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-chalk transition-colors hover:bg-chalk hover:text-white disabled:opacity-40"
            onClick={handlePostNow}
            disabled={isPosting}
          >
            {isPosting ? 'Posting...' : 'Post now'}
          </button>
        </section>
      )}

      <section className="mt-5 rounded-lg border border-line bg-panel p-4">
        <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
          Change Password
        </p>
        <form className="mt-3 flex flex-col gap-3" onSubmit={handlePasswordSubmit}>
          <input
            className="input input-bordered w-full"
            type="password"
            placeholder="New password"
            value={passwordForm.newPassword}
            onChange={(e) =>
              setPasswordForm({ ...passwordForm, newPassword: e.target.value })
            }
          />
          <input
            className="input input-bordered w-full"
            type="password"
            placeholder="Confirm new password"
            value={passwordForm.confirmPassword}
            onChange={(e) =>
              setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
            }
          />
          <button
            className="rounded-lg bg-safety px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:opacity-40 md:w-fit"
            type="submit"
            disabled={isSavingPassword}
          >
            {isSavingPassword ? 'Saving...' : 'Update password'}
          </button>
        </form>
      </section>

      <section className="mt-6 rounded-lg border border-safety/40 bg-safety/5 p-4 text-center">
        <h3 className="my-2 font-Roboto text-sm text-concrete">
          Sign out of your account
        </h3>
        <form action="/auth/logout" method="post">
          <button className="mx-auto mt-2 block w-full rounded-lg border border-safety px-4 py-2.5 font-Roboto text-xs uppercase tracking-widest text-safety transition-colors hover:bg-safety hover:text-white md:w-auto">
            Sign Out
          </button>
        </form>
      </section>
    </main>
  )
}

export default AccountSettingsPage
