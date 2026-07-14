import React from 'react'
import { useForm, ValidationError } from '@formspree/react'

function RequestDemoForm() {
  const [state, handleSubmit] = useForm('mnqevqyv')
  if (state.succeeded) {
    return (
      <p className="font-Plex text-concrete">
        Thanks, we&apos;ve got your request. We&apos;ll reach out shortly to set up a time.
      </p>
    )
  }
  return (
    <>
      <p className="font-Mono text-xs uppercase tracking-widest text-chalk">
        Talk to us first
      </p>
      <h3 className="mt-2 font-Shoulders text-xl font-bold uppercase text-concrete">
        Request a walkthrough
      </h3>
      <p className="mt-1 font-Plex text-sm text-steel">
        Leave your details and we&apos;ll set up a short call to show you around.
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
