'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getPortfolioData } from './supabaseTables'
import { useIsOrgAdmin } from '../utils/usePermissions'
import { getAcronym } from '../utils/getAcronym'

const STATUS_LABELS = {
  on_track: { label: 'On track', className: 'bg-green-100 text-green-800' },
  behind: { label: 'Behind', className: 'bg-yellow-100 text-yellow-800' },
  overdue: { label: 'Overdue', className: 'bg-red-100 text-red-800' },
  not_started: { label: 'Not started', className: 'bg-line text-steel' },
  complete: { label: 'Complete', className: 'bg-chalk/20 text-chalk' },
  unknown: { label: 'No dates set', className: 'bg-line text-steel' },
}

function formatMoney(amount, currency) {
  const num = Number(amount) || 0
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'USD', maximumFractionDigits: 0 }).format(num)
  } catch {
    return `${currency || ''} ${num.toLocaleString()}`
  }
}

function PortfolioPage() {
  const { isOrgAdmin, loading: permissionLoading } = useIsOrgAdmin()
  const [data, setData] = useState({ projects: [], byCurrency: {} })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (permissionLoading) return
    if (!isOrgAdmin) {
      setIsLoading(false)
      return
    }
    getPortfolioData()
      .then((result) => {
        setData(result || { projects: [], byCurrency: {} })
        setIsLoading(false)
      })
      .catch((err) => {
        console.error('Error fetching portfolio data:', err)
        setData({ projects: [], byCurrency: {} })
        setIsLoading(false)
      })
  }, [isOrgAdmin, permissionLoading])

  if (permissionLoading || isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-canvas">
        <span className="loading loading-dots loading-lg"></span>
      </main>
    )
  }

  if (!isOrgAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-canvas p-4">
        <p className="font-Roboto text-sm text-steel">
          Portfolio view is only available to organization admins.
        </p>
      </main>
    )
  }

  const behindCount = data.projects.filter((p) => p.scheduleStatus === 'behind' || p.scheduleStatus === 'overdue').length
  const currencyGroups = Object.values(data.byCurrency)

  return (
    <main className="min-h-screen bg-canvas p-4">
      <h1 className="mb-1 font-Jakarta text-xl font-bold text-concrete">Portfolio Overview</h1>
      <p className="mb-4 font-Roboto text-sm text-steel">
        {data.projects.length} project{data.projects.length === 1 ? '' : 's'} across your organization
        {behindCount > 0 && (
          <span className="text-red-700"> - {behindCount} behind schedule</span>
        )}
      </p>

      {/* Summary cards, grouped by currency - never combined across
          currencies, since a summed total would be meaningless. */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {currencyGroups.map((g) => (
          <div key={g.currency} className="rounded-lg border border-line bg-panel p-4">
            <p className="font-Roboto text-xs uppercase tracking-widest text-steel">
              {g.currency} ({g.projectCount} project{g.projectCount === 1 ? '' : 's'})
            </p>
            <p className="mt-2 font-Jakarta text-2xl font-bold text-concrete">
              {formatMoney(g.totalContractSum, g.currency)}
            </p>
            <p className="font-Roboto text-xs text-steel">total capital deployed (contract sums)</p>
            <div className="mt-3 flex justify-between font-Roboto text-sm">
              <span className="text-steel">Spent: {formatMoney(g.totalSpent, g.currency)}</span>
              <span className="text-steel">Budgeted: {formatMoney(g.totalBudget, g.currency)}</span>
            </div>
          </div>
        ))}
        {currencyGroups.length === 0 && (
          <p className="font-Roboto text-sm text-steel">No projects yet.</p>
        )}
      </div>

      {/* Per-project table */}
      <div className="overflow-x-auto rounded-lg border border-line bg-panel">
        <table className="w-full text-left font-Roboto text-sm">
          <thead>
            <tr className="border-b border-line text-xs uppercase tracking-widest text-steel">
              <th className="p-3">Project</th>
              <th className="p-3">Contract sum</th>
              <th className="p-3">Spent</th>
              <th className="p-3">% of budget spent</th>
              <th className="p-3">Progress</th>
              <th className="p-3">Schedule</th>
            </tr>
          </thead>
          <tbody>
            {data.projects.map((p) => {
              const status = STATUS_LABELS[p.scheduleStatus] || STATUS_LABELS.unknown
              return (
                <tr key={p.id} className="border-b border-line/60">
                  <td className="p-3">
                    <Link href={`/all-jobs/${p.id}`} className="font-medium text-concrete hover:text-safety">
                      {getAcronym(p.name)} - {p.name}
                    </Link>
                  </td>
                  <td className="p-3 tabular-nums text-concrete">{formatMoney(p.contractSum, p.currency)}</td>
                  <td className="p-3 tabular-nums text-concrete">{formatMoney(p.totalSpent, p.currency)}</td>
                  <td className="p-3 tabular-nums text-concrete">
                    {p.percentSpent === null ? '—' : `${p.percentSpent}%`}
                  </td>
                  <td className="p-3 tabular-nums text-concrete">{p.progress || 0}%</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-1 font-Roboto text-xs font-medium ${status.className}`}>
                      {status.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-3 font-Roboto text-xs text-steel">
        &ldquo;Behind&rdquo;/&ldquo;Overdue&rdquo; is estimated by comparing elapsed time against project start/finish dates to each
        project&apos;s own progress % - not a full critical-path analysis. Treat it as a prompt to check in, not a
        precise diagnosis.
      </p>
    </main>
  )
}
export default PortfolioPage
