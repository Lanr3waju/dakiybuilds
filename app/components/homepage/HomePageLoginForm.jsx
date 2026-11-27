'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import InputField from './InputField'
import FormHeader from './FormHeader'

function HomePageLoginForm({ initialMode = 'login' }) {
  const router = useRouter()
  const [createAccount, setCreateAccount] = useState(initialMode === 'signup')

  useEffect(() => {
    // If arriving from demo sandbox, ensure client demo state is cleanly wiped
    if (typeof window !== 'undefined') {
      window.__DAKIY_IS_DEMO = false
      document.cookie = 'dakiy-is-demo=; path=/; max-age=0'
      try {
        window.localStorage?.removeItem('dakiy-is-demo')
      } catch (err) {
        void err
      }
    }
  }, [])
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

  const handleToggleMode = (nextMode) => {
    const nextCreateAccount = typeof nextMode === 'boolean' ? nextMode : !createAccount
    setCreateAccount(nextCreateAccount)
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
    setLoginResponse('')
  }

  async function handleSubmission(event) {
    event.preventDefault()

    // Mark all relevant fields as touched
    setTouched({
      email: true,
      password: true,
      retypePassword: createAccount,
    })

    const errors = {}
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i
    if (!formData.email || !emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address'
    }
    if (!formData.password || formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters'
    }
    if (createAccount && formData.retypePassword !== formData.password) {
      errors.retypePassword = 'Passwords do not match'
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    setIsLoading(true)
    setLoginResponse('')

    const submitData = new FormData(event.target)
    const value = createAccount ? 'sign-up' : 'login'

    try {
      const response = await fetch(`/auth/${value}`, {
        method: 'POST',
        body: submitData,
      })

      const { status, message } = await response.json()

      if (status === 200) {
        router.push('/dakiyboard')
        setFormData((prev) => ({ ...prev, status }))
      } else if (status === 301) {
        setIsLoading(false)
        setFormData((prev) => ({ ...prev, status: 301 }))
        setLoginResponse('A verification link has been sent to your email!')
      } else {
        setIsLoading(false)
        setFormData((prev) => ({ ...prev, status }))
        setLoginResponse(message || 'Authentication failed. Please verify your details.')
      }
    } catch {
      setIsLoading(false)
      setLoginResponse('Network error. Please try again.')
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

      if (createAccount && updatedFormData.retypePassword) {
        errors.retypePassword =
          updatedFormData.retypePassword !== value ? 'Passwords do not match' : ''
      }
    }

    if (name === 'retypePassword') {
      if (createAccount && value !== updatedFormData.password) {
        errors.retypePassword = 'Passwords do not match'
      } else {
        errors.retypePassword = ''
      }
    }
    setFormErrors(errors)
    setLoginResponse('')
  }

  const { email, password, retypePassword } = formErrors

  return (
    <section className="w-full text-left leading-relaxed">
      <FormHeader
        createAccount={createAccount}
        setCreateAccount={handleToggleMode}
        setFormData={setFormData}
      />

      <div className="mb-4">
        <h3 className="font-Jakarta text-base font-bold text-concrete">
          {createAccount ? 'Save Your Estimates & Track Live Rates' : 'Welcome Back'}
        </h3>
        <p className="mt-1 font-Roboto text-xs text-steel">
          {createAccount
            ? 'Store your project calculations, track local material prices, and manage schedules — 100% free.'
            : 'Sign in to access your saved calculations, project schedules, and daily site logs.'}
        </p>
      </div>

      <form className="flex flex-col text-left" onSubmit={handleSubmission} noValidate>
        <InputField
          name="email"
          type="email"
          value={formData.email}
          onChange={validateFormInput}
          placeholder="Enter your email"
          isError={touched.email && Boolean(email)}
          errorMessage={email}
        />
        <InputField
          name="password"
          type={showPassword ? 'text' : 'password'}
          value={formData.password}
          onChange={validateFormInput}
          placeholder="Enter your password"
          isError={touched.password && Boolean(password)}
          errorMessage={password}
        />

        {createAccount && (
          <InputField
            name="retypePassword"
            type={showPassword ? 'text' : 'password'}
            value={formData.retypePassword}
            onChange={validateFormInput}
            placeholder="Retype your password"
            isError={touched.retypePassword && Boolean(retypePassword)}
            errorMessage={retypePassword}
          />
        )}

        <label className="mt-2 flex cursor-pointer items-center gap-2 font-Roboto text-xs uppercase tracking-widest text-steel">
          <input
            onClick={togglePasswordVisibility}
            type="checkbox"
            className="h-4 w-4 accent-chalk"
          />
          Show password
        </label>

        {!createAccount ? (
          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 w-full cursor-pointer rounded-xl bg-safety py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-safety/20 transition-all hover:bg-safety/90 hover:shadow-safety/30 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isLoading ? 'Signing in…' : 'Sign In to Workspace'}
          </button>
        ) : (
          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 w-full cursor-pointer rounded-xl bg-safety py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-safety/20 transition-all hover:bg-safety/90 hover:shadow-safety/30 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isLoading ? 'Creating account…' : 'Create Free Account →'}
          </button>
        )}

        {createAccount && (
          <div className="mt-3 flex items-center justify-center gap-3 font-Roboto text-[11px] text-steel">
            <span>✓ 100% Free</span>
            <span>•</span>
            <span>✓ No credit card</span>
            <span>•</span>
            <span>✓ Instant dashboard</span>
          </div>
        )}

        <div className="my-2 h-fit">
          {loginResponse && (
            <span
              className={`font-Roboto text-sm ${
                formData.status === 301 ? 'text-chalk' : 'text-red-700'
              }`}
            >
              {loginResponse}
            </span>
          )}
        </div>
      </form>
    </section>
  )
}

export default HomePageLoginForm
