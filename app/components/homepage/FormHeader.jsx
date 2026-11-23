'use client'

export default function FormHeader({ createAccount, setCreateAccount, setFormData }) {
  const initialformData = {
    email: '',
    password: '',
    retypePassword: '',
  }

  const handleSelectMode = (isSignup) => {
    if (createAccount !== isSignup) {
      setCreateAccount(isSignup)
      setFormData?.(initialformData)
    }
  }

  return (
    <div className="mb-6 flex rounded-xl border border-line bg-canvas p-1">
      <button
        type="button"
        onClick={() => handleSelectMode(true)}
        className={`flex-1 rounded-lg py-2 font-Roboto text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
          createAccount
            ? 'bg-safety text-white shadow-md shadow-safety/20'
            : 'text-steel hover:text-concrete'
        }`}
      >
        Create Free Account
      </button>
      <button
        type="button"
        onClick={() => handleSelectMode(false)}
        className={`flex-1 rounded-lg py-2 font-Roboto text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
          !createAccount
            ? 'bg-safety text-white shadow-md shadow-safety/20'
            : 'text-steel hover:text-concrete'
        }`}
      >
        Sign In
      </button>
    </div>
  )
}
