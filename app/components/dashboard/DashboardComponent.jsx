'use client'
import LoadingScreen from '../utils/LoadingScreen'
import Link from 'next/link'
import Greeting from './greeting/Greeting.jsx'
import Weather from './getCurrentWeather/Weather.jsx'
import GetDate from './greeting/GetDate.jsx'
import ProjectDetails from './Overview/ProjectDetails.jsx'
import ProgressGauge from './Overview/ProgressGauge.jsx'
import Milestones from './Overview/Milestones.jsx'
import StatCards from './Overview/StatCards.jsx'
import ActivityFeed from './Overview/ActivityFeed.jsx'
import AIInsightsSummary from './Overview/AIInsightsSummary.jsx'
import BudgetExpenditureChart from '../project-finance/BudgetExpenditureChart.jsx.jsx'
import SpendOverTimeChart from './Overview/SpendOverTimeChart.jsx'
import BudgetAllocationChart from './Overview/BudgetAllocationChart.jsx'
import { useContext, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { DakiyStore } from '@/context/context.js'
import { usePathname } from 'next/navigation.js'
import addCommasToMoney from '../utils/addCommasToNos.js'
import Alert from '../utils/Alert.jsx'
import getTimelineUrgency from '../utils/getTimelineUrgency.js'
import { useToast } from '../utils/Toast.jsx'

export default function DashboardComponent() {
  const {
    project,
    loading,
    workingProjectSumAndDate,
    totalExpenditure,
    totalBudget,
  } = useContext(DakiyStore)
  const pathname = usePathname()
  const currency = project?.currency || 'USD'
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  // Refreshes the shared ['projects'] cache (the same one Context
  // itself reads from) whenever this page is landed on, so a project
  // added elsewhere shows up here without a full reload. Previously
  // this ran its own separate, uncached getProjects() call on every
  // visit; invalidating the shared query instead means Context's own
  // subscription refetches once and both places see the same result,
  // rather than two independent requests racing each other.
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ['projects'] })
  }, [pathname, queryClient])

  const timelineUrgency = getTimelineUrgency(
    project?.start_date,
    workingProjectSumAndDate?.workingProjectFinishDate,
    project?.progress || 0
  )

  // Toast fires once per project/urgency-level combo (not on every
  // re-render) so landing on the dashboard while a project is
  // overdue or falling behind schedule actually gets the visitor's
  // attention, on top of the persistent banner below.
  useEffect(() => {
    if (timelineUrgency) {
      showToast(timelineUrgency.message, timelineUrgency.level === 'overdue' ? 'error' : 'info')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id, timelineUrgency?.level, timelineUrgency?.message])

  // Loading state
  if (loading) {
    return (
      <LoadingScreen />
    )
  }

  return Object.keys(project).length > 0 ? (
    <div className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
      {totalBudget > workingProjectSumAndDate?.workingProjectContractSum && (
        <Alert
          message={`Your budget exceeds the contract sum by ${currency} ${addCommasToMoney(totalBudget - workingProjectSumAndDate?.workingProjectContractSum)}.`}
        />
      )}
      {totalExpenditure > workingProjectSumAndDate?.workingProjectContractSum && (
        <Alert
          message={`Your expenditure exceeds the contract sum by ${currency} ${addCommasToMoney(totalExpenditure - workingProjectSumAndDate?.workingProjectContractSum)}.`}
        />
      )}
      {timelineUrgency && <Alert message={timelineUrgency.message} />}

      <div className="mb-6">
        <AIInsightsSummary projectId={project?.id} />
      </div>

      {/* Greeting row */}
      <section className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Greeting />
        <div className="flex items-center gap-4">
          <GetDate />
          <Weather />
        </div>
      </section>

      {/* KPI stat cards */}
      <StatCards />

      {/* Main grid */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <BudgetExpenditureChart />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <SpendOverTimeChart />
            <BudgetAllocationChart />
          </div>
          <ActivityFeed />
        </div>

        <div className="flex flex-col gap-4">
          <ProgressGauge progress={project?.progress || 0} />
          <Milestones />
          <ProjectDetails />
        </div>
      </div>
    </div>
  ) : (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
      <h1 className="max-w-md rounded-lg border-2 border-safety bg-safety/10 p-6 text-center font-Roboto text-lg font-bold text-safety">
        Add and Select a Project{' '}
        <Link className="underline" href="/all-jobs">
          Here
        </Link>{' '}
        to access the Dashboard
      </h1>
    </div>
  )
}
