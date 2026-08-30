'use client'
import LoadingScreen from '../utils/LoadingScreen'
import { useContext } from 'react'
import Link from 'next/link'
import Payments from './Payments'
import { DakiyStore } from '@/context/context'
import addCommasToMoney from '../utils/addCommasToNos'
import ExpenditureRegistrationModal from './ExpenditureRegistrationModal'
import BudgetRegistrationModal from './BudgettingRegistrationModal'
import BudgetExpenditureChart from './BudgetExpenditureChart.jsx.jsx'
import Alert from '../utils/Alert'
import { usePermissions } from '../utils/usePermissions'

function ProjectFinancePage() {
  const { loading, project, workingProjectSumAndDate, totalBudget, totalExpenditure } = useContext(DakiyStore)
  const { expenditure_view, expenditure_add, budget_view, budget_edit, loading: permissionsLoading } = usePermissions()
  const currency = project?.currency || 'USD'
  const contractSum = workingProjectSumAndDate?.workingProjectContractSum || 0
  const spendPercent = contractSum > 0 ? Math.round((totalExpenditure / contractSum) * 100) : 0

  // Loading state - covers both the project data and the permission
  // check, so gated buttons/sections don't flash visible and then
  // disappear once permissions actually resolve.
  if (loading || permissionsLoading) {
    return (
      <LoadingScreen />
    )
  }

  return Object.keys(project).length > 0 ? (
    <div className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
      {budget_view && totalBudget > contractSum && (
        <Alert
          message={`Your budget exceeds the contract sum by ${currency} ${addCommasToMoney(totalBudget - contractSum)}.`}
        />
      )}
      {expenditure_view && totalExpenditure > contractSum && (
        <Alert
          message={`Your expenditure exceeds the contract sum by ${currency} ${addCommasToMoney(totalExpenditure - contractSum)}.`}
        />
      )}

      <p className="font-Roboto text-xs uppercase tracking-[0.2em] text-chalk">
        Cost tracking
      </p>
      <h1 className="mt-1 font-Jakarta text-2xl font-black uppercase text-concrete md:text-3xl">
        Finances
      </h1>

      <ExpenditureRegistrationModal />
      <BudgetRegistrationModal />

      {/* Overall spend summary - expenditure-focused, so gated by
          expenditure_view rather than budget_view */}
      {expenditure_view && (
        <section className="mt-5 rounded-lg border border-line bg-panel p-4">
          <div className="flex items-baseline justify-between font-Roboto text-xs uppercase tracking-widest text-steel">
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
          <div className="mt-3 flex justify-between font-Roboto text-sm tabular-nums text-concrete">
            <span>{currency} {addCommasToMoney(totalExpenditure)} spent</span>
            <span className="text-steel">{currency} {addCommasToMoney(contractSum)} contract</span>
          </div>

          <div className="mt-4 flex gap-3">
            {expenditure_add && (
              <button
                className="flex-1 rounded-lg bg-safety px-4 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white"
                onClick={() => document.getElementById('payment_form').showModal()}
              >
                Register Expenditure
              </button>
            )}
            {budget_edit && (
              <button
                className="flex-1 rounded-lg border border-chalk px-4 py-2.5 font-Roboto text-xs uppercase tracking-widest text-chalk"
                onClick={() => document.getElementById('budget_form').showModal()}
              >
                {totalBudget > 1 ? 'Edit Budget' : 'Set Budget'}
              </button>
            )}
          </div>
        </section>
      )}

      {/* Per-category budget burn (reused from the dashboard for
          consistency) - explicitly budget data, gated separately */}
      {budget_view && (
        <div className="mt-4">
          <BudgetExpenditureChart />
        </div>
      )}

      {expenditure_view && (
        <section className="mt-5">
          <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
            Expenditure Sheet
          </p>
          <Payments />
        </section>
      )}

      {!expenditure_view && !budget_view && (
        <p className="mt-6 rounded-lg border-2 border-safety bg-safety/10 p-6 text-center font-Roboto text-lg font-bold text-safety">
          You don&apos;t have access to this project&apos;s finances.
        </p>
      )}
    </div>
  ) : (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
      <h1 className="max-w-md rounded-lg border-2 border-safety bg-safety/10 p-6 text-center font-Roboto text-lg font-bold text-safety">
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
