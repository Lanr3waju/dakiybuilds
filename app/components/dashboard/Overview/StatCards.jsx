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

function StatCard({ icon: Icon, label, value, tone = 'default', restricted = false }) {
  const toneClass =
    tone === 'warning'
      ? 'text-safety'
      : tone === 'positive'
        ? 'text-chalk'
        : 'text-concrete'

  return (
    <div className="flex flex-col justify-between rounded-sm border border-line bg-panel p-4">
      <div className="flex items-center justify-between">
        <p className="font-Mono text-xs uppercase tracking-widest text-steel">
          {label}
        </p>
        {restricted ? (
          <LockSharp fontSize="small" className="text-steel" />
        ) : (
          <Icon fontSize="small" className="text-steel" />
        )}
      </div>
      {restricted ? (
        <p className="mt-3 font-Plex text-sm text-steel">No access</p>
      ) : (
        <p className={`mt-3 font-Mono text-2xl font-semibold tabular-nums ${toneClass}`}>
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
      <StatCard icon={TrendingUpSharp} label="Progress" value={`${project?.progress || 0}%`} />
      <StatCard icon={DescriptionSharp} label="Documents" value={stats.documentCount} />
      <StatCard icon={InventorySharp} label="Resources logged" value={stats.resourceCount} />
    </section>
  )
}

export default StatCards
