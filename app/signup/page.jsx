import LoginPage from '../login/page'

export const metadata = {
  title: 'Create Account | dakiyBuilds Web App',
  description: 'Create your account on dakiyBuilds.',
}

export default function SignUpPage() {
  return <LoginPage searchParams={{ mode: 'signup' }} />
}
