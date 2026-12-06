'use client'
import LoadingScreen from '../utils/LoadingScreen'
import { useContext, useState } from 'react'
import Payments from './Payments'
import ChangeOrdersRegister from './ChangeOrdersRegister'
import ProjectEmptyState from '../utils/ProjectEmptyState'
import { DakiyStore } from '@/context/context'
import addCommasToMoney from '../utils/addCommasToNos'
import ExpenditureRegistrationModal from './ExpenditureRegistrationModal'
import BudgetRegistrationModal from './BudgettingRegistrationModal'
import BudgetExpenditureChart from './BudgetExpenditureChart.jsx.jsx'
import Alert from '../utils/Alert'
import { usePermissions } from '../utils/usePermissions'
import {
  Add,
  Tune,
  AccountBalanceWallet,
  ReceiptLong,
  TrendingUp,
  Savings,
  HistoryEdu,
} from '@mui/icons-material'

function ProjectFinancePage() {
  const { loading, project, workingProjectSumAndDate, totalBudget, totalExpenditure, expenditures } = useContext(DakiyStore)
  const { expenditure_view, expenditure_add, budget_view, budget_edit, loading: permissionsLoading } = usePermissions()
  const [activeFinanceTab, setActiveFinanceTab] = useState('expenditures')
  const currency = project?.currency || 'USD'
  const contractSum = workingProjectSumAndDate?.workingProjectContractSum || 0
  const spendPercent = contractSum > 0 ? Math.round((totalExpenditure / contractSum) * 100) : 0
  const remaining = contractSum - totalExpenditure

  if (loading || permissionsLoading) {
    return <LoadingScreen />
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

      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-Jakarta text-xs font-semibold uppercase tracking-[0.2em] text-chalk">
            Financial Ledger & Cost Control
          </p>
          <h1 className="mt-1 font-Jakarta text-2xl font-black uppercase text-concrete md:text-3xl">
            Project Finances
          </h1>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {expenditure_add && (
            <button
              className="inline-flex items-center gap-1.5 rounded-xl bg-safety px-4 py-2.5 font-Jakarta text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all hover:opacity-90"
              onClick={() => document.getElementById('payment_form').showModal()}
            >
              <Add fontSize="small" />
              Register Expenditure
            </button>
          )}
          {budget_edit && (
            <button
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-panel px-4 py-2.5 font-Jakarta text-xs font-bold uppercase tracking-wider text-concrete shadow-sm transition-all hover:border-safety hover:text-safety"
              onClick={() => document.getElementById('budget_form').showModal()}
            >
              <Tune fontSize="small" className="text-safety" />
              {totalBudget > 1 ? 'Edit Budget' : 'Set Budget'}
            </button>
          )}
        </div>
      </div>

      <ExpenditureRegistrationModal />
      <BudgetRegistrationModal />

      {/* Executive Financial KPI Cards */}
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-xl border border-line bg-panel p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-Jakarta text-[11px] font-semibold uppercase text-steel">Contract Value</span>
            <AccountBalanceWallet fontSize="small" className="text-steel" />
          </div>
          <p className="mt-2 font-Jakarta text-xl font-bold tabular-nums text-concrete">
            {currency} {addCommasToMoney(contractSum)}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-panel p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-Jakarta text-[11px] font-semibold uppercase text-steel">Approved Budget</span>
            <Savings fontSize="small" className="text-steel" />
          </div>
          <p className="mt-2 font-Jakarta text-xl font-bold tabular-nums text-concrete">
            {currency} {addCommasToMoney(totalBudget)}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-panel p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-Jakarta text-[11px] font-semibold uppercase text-steel">Total Expenditure</span>
            <ReceiptLong fontSize="small" className="text-steel" />
          </div>
          <p className="mt-2 font-Jakarta text-xl font-bold tabular-nums text-concrete">
            {currency} {addCommasToMoney(totalExpenditure)}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-panel p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-Jakarta text-[11px] font-semibold uppercase text-steel">Remaining Balance</span>
            <TrendingUp fontSize="small" className={remaining < 0 ? 'text-red-500' : 'text-emerald-500'} />
          </div>
          <p className={`mt-2 font-Jakarta text-xl font-bold tabular-nums ${
            remaining < 0 ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'
          }`}>
            {currency} {addCommasToMoney(remaining)}
          </p>
        </div>
      </div>

      {/* Spend Progress Bar */}
      {expenditure_view && (
        <section className="mt-5 rounded-xl border border-line bg-panel p-5 shadow-sm">
          <div className="flex items-center justify-between font-Jakarta text-xs font-bold uppercase tracking-wider text-steel">
            <span>Overall Budget Burn</span>
            <span className="font-Jakarta text-sm font-black tabular-nums text-concrete">{spendPercent}%</span>
          </div>
          <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full border border-line/60 bg-canvas">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                spendPercent > 100 ? 'bg-red-500' : spendPercent >= 80 ? 'bg-safety' : 'bg-chalk'
              }`}
              style={{ width: `${Math.min(spendPercent, 100)}%` }}
            />
          </div>
          <div className="mt-3 flex justify-between font-Jakarta text-xs tabular-nums text-steel">
            <span>{currency} {addCommasToMoney(totalExpenditure)} spent to date</span>
            <span>{currency} {addCommasToMoney(contractSum)} target sum</span>
          </div>
        </section>
      )}

      {/* Per-category budget burn chart */}
      {budget_view && (
        <div className="mt-6">
          <BudgetExpenditureChart />
        </div>
      )}

      {/* Finance Navigation Tabs */}
      <div className="mt-8 flex gap-2 border-b border-line">
        {expenditure_view && (
          <button
            onClick={() => setActiveFinanceTab('expenditures')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 font-Jakarta text-xs font-bold uppercase tracking-wider transition-colors ${
              activeFinanceTab === 'expenditures'
                ? 'border-safety bg-safety/5 text-safety'
                : 'border-transparent text-steel hover:bg-canvas/50 hover:text-concrete'
            }`}
          >
            <ReceiptLong fontSize="small" />
            Expenditures Log ({expenditures?.length || 0})
          </button>
        )}

        <button
          onClick={() => setActiveFinanceTab('variations')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 font-Jakarta text-xs font-bold uppercase tracking-wider transition-colors ${
            activeFinanceTab === 'variations'
              ? 'border-safety bg-safety/5 text-safety'
              : 'border-transparent text-steel hover:bg-canvas/50 hover:text-concrete'
          }`}
        >
          <HistoryEdu fontSize="small" />
          Change Orders & Variations
        </button>
      </div>

      {/* Tab 1: Itemized Expenditures Register */}
      {activeFinanceTab === 'expenditures' && expenditure_view && (
        <section className="mt-4">
          <Payments />
        </section>
      )}

      {/* Tab 2: Change Orders Register */}
      {activeFinanceTab === 'variations' && (
        <section className="mt-4">
          <ChangeOrdersRegister />
        </section>
      )}

      {!expenditure_view && !budget_view && (
        <p className="mt-6 rounded-xl border-2 border-safety bg-safety/10 p-6 text-center font-Jakarta text-base font-bold text-safety">
          You don&apos;t have access to this project&apos;s finances.
        </p>
      )}
    </div>
  ) : (
    <ProjectEmptyState
      title="No Project Finances Selected"
      description="Select or create a project to track itemized expenditures, manage category budget burn, and audit client change orders."
    />
  )
}

export default ProjectFinancePage
