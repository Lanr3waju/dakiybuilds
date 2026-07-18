'use client'
import { useContext } from 'react'
import Link from 'next/link'
import Payments from './Payments'
import { DakiyStore } from '@/context/context'
import addCommasToMoney from '../utils/addCommasToNos'
import ExpenditureRegistrationModal from './ExpenditureRegistrationModal'
import BudgetRegistrationModal from './BudgettingRegistrationModal'
import BudgetExpenditureChart from './BudgetExpenditureChart.jsx.jsx'
import Alert from '../utils/Alert'

function ProjectFinancePage() {
  const { loading, project, workingProjectSumAndDate, totalBudget, totalExpenditure } = useContext(DakiyStore)
  const currency = project?.currency || 'USD'
  const contractSum = workingProjectSumAndDate?.workingProjectContractSum || 0
  const spendPercent = contractSum > 0 ? Math.round((totalExpenditure / contractSum) * 100) : 0

  // Loading state
  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-transparent">
        <span className="loading loading-dots loading-lg"></span>
        <p className="mt-4 text-lg">Fetching your project finances, please hold on...</p>
      </div>
    )
  }

  return Object.keys(project).length > 0 ? (
    <div className="bg-blueprint-grid min-h-screen bg-ink p-4 md:p-6">
      {totalBudget > contractSum && (
        <Alert
          message={`Your budget exceeds the contract sum by ${currency} ${addCommasToMoney(totalBudget - contractSum)}.`}
        />
      )}
      {totalExpenditure > contractSum && (
        <Alert
          message={`Your expenditure exceeds the contract sum by ${currency} ${addCommasToMoney(totalExpenditure - contractSum)}.`}
        />
      )}

      <p className="font-Mono text-xs uppercase tracking-[0.2em] text-chalk">
        Cost tracking
      </p>
      <h1 className="mt-1 font-Shoulders text-2xl font-black uppercase text-concrete md:text-3xl">
        Finances
      </h1>

      <ExpenditureRegistrationModal />
      <BudgetRegistrationModal />

      {/* Overall spend summary */}
      <section className="mt-5 rounded-sm border border-line bg-panel p-4">
        <div className="flex items-baseline justify-between font-Mono text-xs uppercase tracking-widest text-steel">
          <span>Overall spend</span>
          <span className="tabular-nums text-concrete">{spendPercent}%</span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-line">
          <div
            className={`h-full rounded-full transition-[width] duration-500 ${
              spendPercent > 100 ? 'bg-red-500' : spendPercent >= 75 ? 'bg-safety' : 'bg-chalk'
            }`}
            style={{ width: `${Math.min(spendPercent, 100)}%` }}
          />
        </div>
        <div className="mt-3 flex justify-between font-Mono text-sm tabular-nums text-concrete">
          <span>{currency} {addCommasToMoney(totalExpenditure)} spent</span>
          <span className="text-steel">{currency} {addCommasToMoney(contractSum)} contract</span>
        </div>

        <div className="mt-4 flex gap-3">
          <button
            className="flex-1 rounded-sm bg-safety px-4 py-2.5 font-Mono text-xs uppercase tracking-widest text-ink"
            onClick={() => document.getElementById('payment_form').showModal()}
          >
            Register Expenditure
          </button>
          <button
            className="flex-1 rounded-sm border border-chalk px-4 py-2.5 font-Mono text-xs uppercase tracking-widest text-chalk disabled:cursor-not-allowed disabled:opacity-40"
            disabled={totalBudget > 1}
            onClick={() => document.getElementById('budget_form').showModal()}
          >
            Set Budget
          </button>
        </div>
      </section>

      {/* Per-category budget burn (reused from the dashboard for consistency) */}
      <div className="mt-4">
        <BudgetExpenditureChart />
      </div>

      <section className="mt-5">
        <p className="font-Mono text-xs uppercase tracking-widest text-chalk">
          Expenditure Sheet
        </p>
        <Payments />
      </section>
    </div>
  ) : (
    <div className="flex min-h-screen items-center justify-center bg-ink p-4">
      <h1 className="max-w-md rounded-sm border-2 border-safety bg-safety/10 p-6 text-center font-Plex text-lg font-bold text-safety">
        Add and Select a Project{' '}
        <Link className="underline" href="/all-jobs">
          Here
        </Link>{' '}
        to access the Project&apos;s Finances
      </h1>
    </div>
  )
}

export default ProjectFinancePage
