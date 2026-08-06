import React from 'react'
import { useForm, ValidationError } from '@formspree/react'

function RequestDemoForm() {
  const [state, handleSubmit] = useForm('mnqevqyv')
  if (state.succeeded) {
    return (
      <p className="font-Plex text-concrete">
        Thanks, we&apos;ve got your request. We&apos;ll reach out shortly.
      </p>
    )
  }
  return (
    <>
      <p className="font-Mono text-xs uppercase tracking-widest text-chalk">
        Early access
      </p>
      <h3 className="mt-2 font-Shoulders text-xl font-bold uppercase text-concrete">
        Request a demo
      </h3>
      <p className="mt-1 font-Plex text-sm text-steel">
        Leave your details and tell us what you&apos;re after - we&apos;ll set up a short call
        or add you straight to the beta.
      </p>
      <form className="mt-4 flex flex-col" onSubmit={handleSubmit}>
        <input
          className="mb-3 w-full rounded-sm border border-line bg-ink px-4 py-3 font-Plex text-concrete placeholder:text-steel focus:border-chalk focus:outline-none"
          id="name"
          type="text"
          name="name"
          placeholder="Enter your full name"
        />
        <ValidationError prefix="Name" field="name" errors={state.errors} />
        <input
          className="mb-3 w-full rounded-sm border border-line bg-ink px-4 py-3 font-Plex text-concrete placeholder:text-steel focus:border-chalk focus:outline-none"
          id="email"
          type="email"
          name="email"
          placeholder="Enter your email address"
        />
        <ValidationError prefix="Email" field="email" errors={state.errors} />

        <fieldset className="mb-3">
          <legend className="mb-2 font-Mono text-xs uppercase tracking-widest text-steel">
            I&apos;m looking to
          </legend>
          <div className="flex flex-col gap-2">
            {[
              { value: 'demo', label: 'See a live demo' },
              { value: 'beta', label: 'Join as a beta tester' },
              { value: 'waitlist', label: 'Just get on the waitlist for now' },
            ].map(({ value, label }) => (
              <label
                key={value}
                className="flex cursor-pointer items-center gap-2 font-Plex text-sm text-concrete"
              >
                <input
                  type="radio"
                  name="interest"
                  value={value}
                  defaultChecked={value === 'demo'}
                  className="h-4 w-4 accent-safety"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <button
          className="mt-1 rounded-sm bg-safety px-4 py-3 font-Mono text-sm uppercase tracking-widest text-ink disabled:opacity-40"
          type="submit"
          disabled={state.submitting}
        >
          Send request
        </button>
      </form>
    </>
  )
}

export default RequestDemoForm
