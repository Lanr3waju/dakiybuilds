'use client'
import Link from 'next/link'
import { getAppTheme, getProjects } from '@/context/supabaseTables.js'
import Greeting from './greeting/Greeting.jsx'
import Weather from './getCurrentWeather/Weather.jsx'
import GetDate from './greeting/GetDate.jsx'
import ProjectDetails from './Overview/ProjectDetails.jsx'
import ProgressGauge from './Overview/ProgressGauge.jsx'
import StatCards from './Overview/StatCards.jsx'
import ActivityFeed from './Overview/ActivityFeed.jsx'
import BudgetExpenditureChart from '../project-finance/BudgetExpenditureChart.jsx.jsx'
import SpendOverTimeChart from './Overview/SpendOverTimeChart.jsx'
import BudgetAllocationChart from './Overview/BudgetAllocationChart.jsx'
import { useContext, useEffect } from 'react'
import { DakiyStore } from '@/context/context.js'
import { usePathname } from 'next/navigation.js'
import addCommasToMoney from '../utils/addCommasToNos.js'
import Alert from '../utils/Alert.jsx'

export default function DashboardComponent() {
  const {
    project,
    setProjects,
    setSelectedTheme,
    loading,
    workingProjectSumAndDate,
    totalExpenditure,
    totalBudget,
  } = useContext(DakiyStore)
  const pathname = usePathname()
  const currency = project?.currency || 'USD'

  useEffect(() => {
    const appTheme = async () => {
      const savedAppTheme = await getAppTheme()
      if (savedAppTheme) {
        setSelectedTheme(savedAppTheme)
      }
    }
    appTheme()
  }, [project])

  useEffect(() => {
    const fetchProjects = async () => {
      const projects = await getProjects()
      if (projects) setProjects(projects)
    }
    fetchProjects()
  }, [pathname, setProjects])

  // Loading state
  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-transparent">
        <span className="loading loading-dots loading-lg"></span>
        <p className="mt-4 text-lg">Fetching your project data, please hold on...</p>
      </div>
    )
  }

  return Object.keys(project).length > 0 ? (
    <div className="bg-blueprint-grid min-h-screen bg-ink p-4 md:p-6">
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
          <ProjectDetails />
        </div>
      </div>
    </div>
  ) : (
    <div className="flex min-h-screen items-center justify-center bg-ink p-4">
      <h1 className="max-w-md rounded-sm border-2 border-safety bg-safety/10 p-6 text-center font-Plex text-lg font-bold text-safety">
        Add and Select a Project{' '}
        <Link className="underline" href="/all-jobs">
          Here
        </Link>{' '}
        to access the Dashboard
      </h1>
    </div>
  )
}
