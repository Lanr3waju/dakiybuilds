import { headers } from 'next/headers'
import { ForgotPasswordForm } from '@/components/dakiyx/auth/ForgotPasswordForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Reset Password | DakiyX & DakiyBuilds',
  description: 'Request a secure password reset link for your user or administrator account.',
  robots: { index: false, follow: false },
}

export default async function ForgotPasswordPage() {
  const hdrs = await headers()
  const host = (hdrs.get('host') || '').toLowerCase()
  const isAppOnly = host.includes('dakiybuilds.app')
  return <ForgotPasswordForm isDakiyX={!isAppOnly} />
}
