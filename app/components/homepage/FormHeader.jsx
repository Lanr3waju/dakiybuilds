export default function FormHeader({ createAccount, setCreateAccount, setFormData }) {
  const initialformData = {
    email: '',
    password: '',
    retypePassword: '',
  }

  const handleLoginOrSignupForm = () => {
    setCreateAccount(!createAccount)
    setFormData(initialformData)
  }
  return (
    <h2 className="font-Roboto text-sm text-steel">
      {createAccount ? 'Already have an account? ' : 'New here? '}
      <button
        className="font-Roboto text-chalk underline underline-offset-4"
        onClick={handleLoginOrSignupForm}
      >
        {createAccount ? 'Log in instead' : 'Create an account'}
      </button>
    </h2>
  )
}
