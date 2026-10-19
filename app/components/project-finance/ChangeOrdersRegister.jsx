'use client'

import { useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import { DakiyStore } from '@/context/context'
import { getProjectsPlus } from '../all-jobs-page/jobDetails/supabaseTables'
import addCommasToMoney from '../utils/addCommasToNos'
import extractDate from '../utils/extractDateFromTimestamp'
import {
  Add,
  HistoryEdu,
  CheckCircleOutline,
  CalendarToday,
  PaymentsOutlined,
  Close,
} from '@mui/icons-material'
import RecordVariationForm from '../project-settings/RecordVariationForm'

export default function ChangeOrdersRegister() {
  const { project, workingProjectSumAndDate } = useContext(DakiyStore)
  const [variations, setVariations] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  const currency = project?.currency || 'USD'
  const baseContract = Number(project?.contract_sum) || 0
  const currentContract =
    Number(workingProjectSumAndDate?.workingProjectContractSum) || baseContract
  const netVariations = currentContract - baseContract

  const loadVariations = async () => {
    if (!project?.id) return
    setIsLoading(true)
    const data = await getProjectsPlus(project.id)
    setVariations(data || [])
    setIsLoading(false)
  }

  useEffect(() => {
    loadVariations()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id, currentContract])

  return (
    <div className="mt-6">
      {/* Top Header & Metrics */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-Jakarta text-xs font-semibold uppercase tracking-[0.2em] text-chalk">
            Scope Governance & Contract Amendments
          </p>
          <h2 className="mt-0.5 font-Jakarta text-lg font-bold uppercase text-concrete">
            Change Orders & Variations Register
          </h2>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-safety px-4 py-2 font-Jakarta text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all hover:opacity-90"
        >
          <Add fontSize="small" />
          Record Change Order
        </button>
      </div>

      {/* Variation Financial Summary */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-panel p-4">
          <span className="font-Jakarta text-[11px] font-semibold uppercase text-steel">
            Original Base Contract
          </span>
          <p className="mt-1 font-Jakarta text-lg font-bold tabular-nums text-concrete">
            {currency} {addCommasToMoney(baseContract)}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-panel p-4">
          <span className="font-Jakarta text-[11px] font-semibold uppercase text-steel">
            Net Approved Variations
          </span>
          <p
            className={`mt-1 font-Jakarta text-lg font-bold tabular-nums ${
              netVariations > 0
                ? 'text-safety'
                : netVariations < 0
                ? 'text-red-400'
                : 'text-concrete'
            }`}
          >
            {netVariations >= 0 ? '+' : ''}
            {currency} {addCommasToMoney(netVariations)}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-panel p-4">
          <span className="font-Jakarta text-[11px] font-semibold uppercase text-steel">
            Revised Current Contract
          </span>
          <p className="mt-1 font-Jakarta text-lg font-bold tabular-nums text-concrete">
            {currency} {addCommasToMoney(currentContract)}
          </p>
        </div>
      </div>

      {/* Change Orders List */}
      <div className="mt-4 rounded-xl border border-line bg-panel p-4 shadow-sm">
        {isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <span className="loading loading-dots loading-md text-safety"></span>
          </div>
        ) : variations.length === 0 ? (
          <div className="py-8 text-center">
            <HistoryEdu className="mx-auto text-steel opacity-50" fontSize="large" />
            <p className="mt-2 font-Jakarta text-sm font-semibold text-concrete">
              No Change Orders or Scope Variations Logged
            </p>
            <p className="mt-1 font-Jakarta text-xs text-steel">
              When client requests or unexpected site conditions change the contract sum,
              deadline, or payment schedule, log them here to protect contractor margins.
            </p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-line">
            {variations.map((v) => (
              <div
                key={v.id}
                className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 md:flex-row md:items-center md:justify-between"
              >
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded bg-safety/10 px-2 py-0.5 font-Mono text-[10px] font-bold text-safety">
                      <CheckCircleOutline fontSize="inherit" /> Approved Variation
                    </span>
                    <span className="font-Mono text-xs text-steel">
                      {extractDate(v.created_at)}
                    </span>
                  </div>
                  <p className="mt-2 font-Jakarta text-sm text-concrete">
                    {v.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-medium md:justify-end">
                  {v.new_contract_sum && (
                    <div className="text-right">
                      <span className="block font-Mono text-[10px] uppercase text-steel">
                        New Contract Sum
                      </span>
                      <span className="font-Roboto font-bold tabular-nums text-concrete">
                        {currency} {addCommasToMoney(v.new_contract_sum)}
                      </span>
                    </div>
                  )}

                  {v.new_finish_date && (
                    <div className="text-right">
                      <span className="block font-Mono text-[10px] uppercase text-steel">
                        Revised Finish Date
                      </span>
                      <span className="flex items-center gap-1 font-Roboto font-bold text-chalk">
                        <CalendarToday fontSize="inherit" />
                        {v.new_finish_date}
                      </span>
                    </div>
                  )}

                  {v.subsequent_payments && (
                    <div className="text-right">
                      <span className="block font-Mono text-[10px] uppercase text-steel">
                        Payment Recorded
                      </span>
                      <span className="flex items-center gap-1 font-Roboto font-bold text-emerald-400">
                        <PaymentsOutlined fontSize="inherit" />
                        {currency} {addCommasToMoney(v.subsequent_payments)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
          <span className="font-Jakarta text-xs text-steel">
            Official Append-Only Variation Ledger
          </span>
          <Link
            href={`/all-jobs/${project?.id}/update-sheet`}
            className="font-Jakarta text-xs font-semibold text-safety hover:underline"
          >
            Open Complete Update Sheet →
          </Link>
        </div>
      </div>

      {/* Modal for Recording Variation */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/70 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-line bg-panel p-6 shadow-2xl">
            <button
              onClick={() => {
                setShowModal(false)
                loadVariations()
              }}
              className="absolute right-4 top-4 text-steel hover:text-concrete"
              aria-label="Close modal"
            >
              <Close />
            </button>
            <RecordVariationForm />
          </div>
        </div>
      )}
    </div>
  )
}
