'use client'
import { useState } from 'react'
import HorizontalLine from '../utils/HorizontalLine'
import { useRouter } from 'next/navigation'
import InputField from './InputField'
import FormHeader from './FormHeader'

function HomePageLoginForm() {
  const router = useRouter()
  const [createAccount, setCreateAccount] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    retypePassword: '',
    status: 0,
  })
  const [formErrors, setFormErrors] = useState({
    email: 'Field is required',
    password: 'Field is required',
    retypePassword: 'Field is required',
  })
  const [isLoading, setIsLoading] = useState(false)

  const [loginResponse, setLoginResponse] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  async function handleSubmission(event) {
    event.preventDefault()
    setIsLoading(true)
    setLoginResponse('')

    const formData = new FormData(event.target)
    const value = createAccount ? 'sign-up' : 'login'
    const response = await fetch(`/auth/${value}`, {
      method: 'POST',
      body: formData,
    })

    const { status, message } = await response.json()

    if (status === 200) {
      router.push('/dakiyboard')
      setFormData({ ...formData, status: status })
    } else if (status === 301) {
      setIsLoading(false)
      setFormData({ ...formData, status: 301 })
      setLoginResponse('A verification link has been sent to your email!')
    } else {
      setIsLoading(false)
      setFormData({ ...formData, status: status })
      setLoginResponse(message)
    }
  }

  function validateFormInput({ target }) {
    const { name, value } = target
    setFormData({
      ...formData,
      [name]: value,
    })

    const errors = { ...formErrors }

    if (name === 'email') {
      const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i
      if (!value || !emailRegex.test(value)) {
        errors.email = 'Invalid email address'
      } else {
        errors.email = ''
      }
    }

    if (name === 'password') {
      if (!value || value.length < 8) {
        errors.password = 'Password must be at least 8 characters'
      } else {
        errors.password = ''
      }
    }

    if (name === 'retypePassword') {
      if (createAccount && value !== formData.password) {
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
    <section
      id="login-signup"
      className="mx-auto max-w-xl rounded-sm border border-line bg-ink p-6 text-left leading-relaxed md:mx-0"
    >
      <p className="font-Mono text-xs uppercase tracking-widest text-chalk">
        {createAccount ? 'Create account' : 'Log in'}
      </p>
      <HorizontalLine />

      <FormHeader
        createAccount={createAccount}
        setCreateAccount={setCreateAccount}
        setFormData={setFormData}
      />

      <form className="flex flex-col text-left" onSubmit={handleSubmission}>
        <InputField
          name="email"
          type="text"
          value={formData.email}
          onChange={validateFormInput}
          placeholder="Enter your mail"
          isError={email}
          errorMessage={email}
        />
        <InputField
          name="password"
          type={showPassword ? 'text' : 'password'}
          value={formData.password}
          onChange={validateFormInput}
          placeholder="Enter your password"
          isError={password}
          errorMessage={password}
        />

        {createAccount && (
          <InputField
            name="retypePassword"
            type={showPassword ? 'text' : 'password'}
            value={formData.retypePassword}
            onChange={validateFormInput}
            placeholder="Retype your password"
            isError={retypePassword}
            errorMessage={retypePassword}
          />
        )}
        <label className="mt-2 flex cursor-pointer items-center gap-2 font-Mono text-xs uppercase tracking-widest text-steel">
          <input
            onClick={togglePasswordVisibility}
            type="checkbox"
            className="h-4 w-4 accent-chalk"
          />
          Show password
        </label>

        {!createAccount ? (
          <button
            disabled={email !== '' || password !== '' || isLoading}
            className="mt-6 rounded-sm bg-safety px-6 py-3 font-Mono text-sm uppercase tracking-widest text-ink transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isLoading ? 'Logging in…' : 'Log in'}
          </button>
        ) : (
          <button
            disabled={
              email !== '' ||
              password !== '' ||
              retypePassword !== '' ||
              isLoading
            }
            className="mt-6 rounded-sm bg-safety px-6 py-3 font-Mono text-sm uppercase tracking-widest text-ink transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isLoading ? 'Creating account…' : 'Create account'}
          </button>
        )}
        <div className="my-2 h-fit">
          {loginResponse && (
            <span
              className={`font-Mono text-sm ${
                formData.status === 301 ? 'text-chalk' : 'text-red-400'
              }`}
            >
              {loginResponse}
            </span>
          )}
        </div>
      </form>
      <section className="mt-3 text-left font-Plex text-sm text-steel">
        <p>
          Want to look around first?{' '}
          <button
            className="text-chalk underline underline-offset-4"
            onClick={() => document.getElementById('login_credentials').showModal()}
          >
            Use a demo account
          </button>
        </p>
        <dialog id="login_credentials" className="modal">
          <div className="modal-box border border-line bg-panel text-concrete">
            <form method="dialog">
              <button className="btn btn-circle btn-ghost btn-sm absolute right-2 top-2">✕</button>
            </form>
            <h2 className="mb-2 font-Mono text-xs uppercase tracking-widest text-chalk">
              Demo credentials (case-sensitive password)
            </h2>
            <HorizontalLine />
            <p className="font-Plex text-sm">
              Email: <span className="font-Mono font-semibold">dakiybuilds@gmail.com</span>
            </p>
            <p className="font-Plex text-sm">
              Password: <span className="font-Mono font-semibold">Dakiybuilds101</span>
            </p>
          </div>
        </dialog>
      </section>
    </section>
  )
}

export default HomePageLoginForm
