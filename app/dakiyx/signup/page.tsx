import DakiyXLoginPage from '../login/page'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Join DakiyX | Create Account',
  description: 'Create a Client or Construction Professional account on DakiyX.',
  robots: { index: false, follow: false },
}

export default async function DakiyXSignupPage({
  searchParams,
}: {
  searchParams?: { next?: string }
}) {
  return <DakiyXLoginPage searchParams={{ next: searchParams?.next, mode: 'signup' }} />
}
