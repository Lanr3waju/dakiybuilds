'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import InputField from './InputField'
import RequestDemoForm from './RequestDemoForm'
import { WhatsAppRounded } from '@mui/icons-material'

function HomePageLoginForm({ initialMode = 'login' }) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState(initialMode === 'signup' ? 'signup' : 'login') // 'login' | 'signup' | 'walkthrough'
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    retypePassword: '',
    status: 0,
  })
  const [touched, setTouched] = useState({
    email: false,
    password: false,
    retypePassword: false,
  })
  const [formErrors, setFormErrors] = useState({
    email: '',
    password: '',
    retypePassword: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [loginResponse, setLoginResponse] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setLoginResponse('')
    setFormData({
      email: '',
      password: '',
      retypePassword: '',
      status: 0,
    })
    setTouched({
      email: false,
      password: false,
      retypePassword: false,
    })
    setFormErrors({
      email: '',
      password: '',
      retypePassword: '',
    })
  }

  async function handleSubmission(event) {
    event.preventDefault()
    setTouched({
      email: true,
      password: true,
      retypePassword: true,
    })

    // Pre-validate before submission
    const errors = {}
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i
    if (!formData.email || !emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address'
    }
    if (!formData.password || formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters'
    }
    if (activeTab === 'signup' && formData.retypePassword !== formData.password) {
      errors.retypePassword = 'Passwords do not match'
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    setIsLoading(true)
    setLoginResponse('')

    const submitFormData = new FormData(event.target)
    const value = activeTab === 'signup' ? 'sign-up' : 'login'
    
    try {
      const response = await fetch(`/auth/${value}`, {
        method: 'POST',
        body: submitFormData,
      })

      const { status, message } = await response.json()

      if (status === 200) {
        router.push('/dakiyboard')
        setFormData((prev) => ({ ...prev, status }))
      } else if (status === 301) {
        setIsLoading(false)
        setFormData((prev) => ({ ...prev, status: 301 }))
      } else {
        setIsLoading(false)
        setFormData((prev) => ({ ...prev, status }))
        setLoginResponse(message || 'Unable to sign in. Please check your credentials.')
      }
    } catch {
      setIsLoading(false)
      setLoginResponse('Network error. Please check your connection and try again.')
    }
  }

  function validateFormInput({ target }) {
    const { name, value } = target
    const updatedFormData = { ...formData, [name]: value }
    setFormData(updatedFormData)
    setTouched((prev) => ({ ...prev, [name]: true }))

    const errors = { ...formErrors }

    if (name === 'email') {
      const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i
      if (!value) {
        errors.email = 'Email is required'
      } else if (!emailRegex.test(value)) {
        errors.email = 'Invalid email address'
      } else {
        errors.email = ''
      }
    }

    if (name === 'password') {
      if (!value) {
        errors.password = 'Password is required'
      } else if (value.length < 8) {
        errors.password = 'Password must be at least 8 characters'
      } else {
        errors.password = ''
      }

      if (activeTab === 'signup' && updatedFormData.retypePassword) {
        errors.retypePassword =
          updatedFormData.retypePassword !== value ? 'Passwords do not match' : ''
      }
    }

    if (name === 'retypePassword') {
      if (activeTab === 'signup' && value !== updatedFormData.password) {
        errors.retypePassword = 'Passwords do not match'
      } else {
        errors.retypePassword = ''
      }
    }

    setFormErrors(errors)
    setLoginResponse('')
  }

  // If successfully requested signup with email verification
  if (formData.status === 301) {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
        <div className="text-3xl mb-2">✉️</div>
        <h4 className="font-Jakarta text-base sm:text-lg font-bold text-concrete">
          Verification Link Sent
        </h4>
        <p className="mt-2 font-Roboto text-xs sm:text-sm text-steel leading-relaxed">
          We sent an activation link to <span className="font-semibold text-concrete">{formData.email}</span>. Click the link in your email to open your workspace.
        </p>
        <p className="mt-3 font-Roboto text-[11px] text-steel/70">
          Be sure to check your Spam or Promotions folder if you don&apos;t see it within a minute.
        </p>
        <button
          onClick={() => handleTabChange('login')}
          className="mt-5 rounded-lg border border-line bg-panel px-4 py-2 font-Roboto text-xs text-chalk hover:border-chalk"
        >
          Return to Log In
        </button>
      </div>
    )
  }

  return (
    <section className="w-full text-left leading-relaxed">
      {/* High-visibility Mode Switcher */}
      <div className="mb-6 flex rounded-xl border border-line bg-canvas p-1">
        <button
          type="button"
          onClick={() => handleTabChange('login')}
          className={`flex-1 rounded-lg py-2 font-Roboto text-xs font-semibold tracking-wider transition-all ${
            activeTab === 'login'
              ? 'bg-panel text-concrete shadow-sm'
              : 'text-steel hover:text-concrete'
          }`}
        >
          LOG IN
        </button>
        <button
          type="button"
          onClick={() => handleTabChange('signup')}
          className={`flex-1 rounded-lg py-2 font-Roboto text-xs font-semibold tracking-wider transition-all ${
            activeTab === 'signup'
              ? 'bg-safety text-white shadow-sm'
              : 'text-steel hover:text-concrete'
          }`}
        >
          CREATE ACCOUNT
        </button>
        <button
          type="button"
          onClick={() => handleTabChange('walkthrough')}
          className={`flex-1 rounded-lg py-2 font-Roboto text-xs font-semibold tracking-wider transition-all flex items-center justify-center gap-1 ${
            activeTab === 'walkthrough'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-steel hover:text-concrete'
          }`}
        >
          <WhatsAppRounded sx={{ fontSize: 14 }} />
          <span>DEMO</span>
        </button>
      </div>

      {activeTab === 'walkthrough' ? (
        <RequestDemoForm />
      ) : (
        <form className="flex flex-col text-left" onSubmit={handleSubmission} noValidate>
          <InputField
            name="email"
            type="email"
            value={formData.email}
            onChange={validateFormInput}
            placeholder="Enter your email"
            isError={touched.email && Boolean(formErrors.email)}
            errorMessage={formErrors.email}
          />

          <InputField
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={validateFormInput}
            placeholder={activeTab === 'signup' ? 'Create a password (min 8 characters)' : 'Enter your password'}
            isError={touched.password && Boolean(formErrors.password)}
            errorMessage={formErrors.password}
          />

          {activeTab === 'signup' && (
            <InputField
              name="retypePassword"
              type={showPassword ? 'text' : 'password'}
              value={formData.retypePassword}
              onChange={validateFormInput}
              placeholder="Confirm your password"
              isError={touched.retypePassword && Boolean(formErrors.retypePassword)}
              errorMessage={formErrors.retypePassword}
            />
          )}

          <div className="mt-2 flex items-center justify-between">
            <label className="flex cursor-pointer items-center gap-2 font-Roboto text-xs tracking-wider text-steel">
              <input
                onChange={togglePasswordVisibility}
                checked={showPassword}
                type="checkbox"
                className="h-3.5 w-3.5 rounded border-line bg-canvas accent-safety"
              />
              Show password
            </label>

            {activeTab === 'login' && (
              <button
                type="button"
                onClick={() => handleTabChange('walkthrough')}
                className="font-Roboto text-xs text-steel hover:text-safety transition-colors"
              >
                Need help or a demo?
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 cursor-pointer rounded-lg bg-safety px-6 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-safety/20 transition-all hover:bg-safety/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading
              ? activeTab === 'signup'
                ? 'Creating account…'
                : 'Logging in…'
              : activeTab === 'signup'
                ? 'Create Free Account'
                : 'Log In'}
          </button>

          {loginResponse && (
            <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-center">
              <span className="font-Roboto text-xs text-red-400">
                {loginResponse}
              </span>
            </div>
          )}
        </form>
      )}
    </section>
  )
}

export default HomePageLoginForm
