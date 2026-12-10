import Link from 'next/link'

export const metadata = {
  title: 'Service Retired | DakiyX',
  robots: { index: false, follow: false },
}

export default function RetiredCalculatorAnalyticsPage() {
  return (
    <div className="min-h-screen bg-white px-4 py-16 text-center text-slate-900">
      <h1 className="font-Jakarta text-2xl font-bold">Calculator Telemetry Retired</h1>
      <p className="mt-2 font-Roboto text-sm text-slate-600">
        DakiyCalculator analytics has been replaced by private marketplace analytics inside the DakiyX Admin Portal.
      </p>
      <Link
        href="/admin/analytics"
        className="mt-5 inline-block rounded-xl bg-[#0E5A87] px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white"
      >
        Open Admin Analytics →
      </Link>
    </div>
  )
}
