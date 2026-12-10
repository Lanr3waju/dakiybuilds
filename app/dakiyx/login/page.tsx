import { getMarketplaceTaxonomies } from '@/lib/dakiyx/taxonomies'
import { DakiyXLogo } from '@/components/dakiyx/ui/DakiyXLogo'
import { DakiyXAuthForm } from '@/components/dakiyx/auth/DakiyXAuthForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Sign In | DakiyX',
  description: 'Sign in or create your DakiyX account for clients, professionals, and admins.',
  robots: { index: false, follow: false },
}

export default async function DakiyXLoginPage({
  searchParams,
}: {
  searchParams?: { next?: string; mode?: string }
}) {
  const { countries } = await getMarketplaceTaxonomies()
  const initialMode = searchParams?.mode === 'signup' ? 'signup' : 'login'

  return (
    <div className="min-h-screen bg-white px-4 py-12 text-slate-900 flex flex-col items-center justify-center">
      <div className="mb-6">
        <DakiyXLogo href="/" showSubtitle size="lg" />
      </div>
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <DakiyXAuthForm
          initialMode={initialMode}
          nextPath={searchParams?.next || ''}
          countries={countries}
        />
      </div>
    </div>
  )
}
