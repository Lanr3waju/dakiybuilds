'use client'
import { useContext, useEffect, useState } from 'react'
import { DakiyStore } from '@/context/context'
import addCommasToMoney from '../../utils/addCommasToNos'
import { getProjectStats } from './activityFeed'
import { usePermissions } from '../../utils/usePermissions'
import {
  AccountBalanceWalletSharp,
  CalendarMonthSharp,
  DescriptionSharp,
  GroupsSharp,
  InventorySharp,
  LockSharp,
  TrendingUpSharp,
} from '@mui/icons-material'

function daysUntil(dateString) {
  if (!dateString) return null
  const diff = new Date(dateString).getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

// Short "16 Jul" style formatting keeps the stat card compact; falls
// back to null (rendered as '—') for missing/invalid dates rather
// than showing "Invalid Date".
function formatShortDate(dateString) {
  if (!dateString) return null
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return null
  return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
}

function StatCard({ icon: Icon, label, value, tone = 'default', restricted = false }) {
  const toneClass =
    tone === 'warning'
      ? 'text-safety'
      : tone === 'positive'
        ? 'text-chalk'
        : 'text-concrete'
  // Most values here are short (a currency figure, a percentage, a
  // count); "Project dates" is a longer string, so it gets a smaller
  // size to avoid wrapping/overflowing the card.
  const sizeClass = typeof value === 'string' && value.length > 10 ? 'text-base' : 'text-2xl'

  return (
    <div className="flex flex-col justify-between rounded-xl border border-line bg-panel p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="font-Jakarta text-[11px] font-semibold uppercase tracking-wider text-steel">
          {label}
        </p>
        {restricted ? (
          <LockSharp fontSize="small" className="text-steel" />
        ) : (
          <Icon fontSize="small" className="text-steel" />
        )}
      </div>
      {restricted ? (
        <p className="mt-3 font-Jakarta text-sm text-steel">No access</p>
      ) : (
        <p className={`mt-3 font-Jakarta ${sizeClass} font-bold tabular-nums ${toneClass}`}>
          {value}
        </p>
      )}
    </div>
  )
}

function StatCards() {
  const { project, workingProjectSumAndDate, totalBudget, totalExpenditure } =
    useContext(DakiyStore)
  const { budget_view, expenditure_view } = usePermissions()
  const [stats, setStats] = useState({ teamCount: 0, documentCount: 0, resourceCount: 0 })

  useEffect(() => {
    const load = async () => {
      if (project?.id) {
        setStats(await getProjectStats(project.id))
      }
    }
    load()
  }, [project?.id])

  const currency = project?.currency || 'USD'
  const remaining =
    (workingProjectSumAndDate?.workingProjectContractSum || 0) - totalExpenditure
  const remainingIsNegative = remaining < 0
  const daysLeft = daysUntil(workingProjectSumAndDate?.workingProjectFinishDate)
  const projectDates = `${formatShortDate(project?.start_date) || '—'} – ${formatShortDate(workingProjectSumAndDate?.workingProjectFinishDate) || '—'}`

  return (
    <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <StatCard
        icon={AccountBalanceWalletSharp}
        label="Contract sum"
        value={`${currency} ${addCommasToMoney(workingProjectSumAndDate?.workingProjectContractSum)}`}
        restricted={!budget_view}
      />
      <StatCard
        icon={TrendingUpSharp}
        label="Spent so far"
        value={`${currency} ${addCommasToMoney(totalExpenditure)}`}
        tone={totalExpenditure > totalBudget ? 'warning' : 'default'}
        restricted={!expenditure_view}
      />
      <StatCard
        icon={AccountBalanceWalletSharp}
        label={remainingIsNegative ? 'Over budget by' : 'Remaining'}
        value={`${currency} ${addCommasToMoney(Math.abs(remaining))}`}
        tone={remainingIsNegative ? 'warning' : 'positive'}
        restricted={!budget_view}
      />
      <StatCard
        icon={CalendarMonthSharp}
        label={daysLeft !== null && daysLeft < 0 ? 'Days overdue' : 'Days remaining'}
        value={daysLeft !== null ? Math.abs(daysLeft) : '—'}
        tone={daysLeft !== null && daysLeft < 0 ? 'warning' : 'default'}
      />
      <StatCard icon={GroupsSharp} label="Team members" value={stats.teamCount} />
      <StatCard icon={CalendarMonthSharp} label="Project dates" value={projectDates} />
      <StatCard icon={DescriptionSharp} label="Documents" value={stats.documentCount} />
      <StatCard icon={InventorySharp} label="Resources logged" value={stats.resourceCount} />
    </section>
  )
}

export default StatCards
