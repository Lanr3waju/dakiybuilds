'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  AttachMoneyRounded,
  ContentCopyRounded,
  CheckRounded,
  PictureAsPdfRounded,
  TrendingUpRounded,
} from '@mui/icons-material'

export default function ProjectCostEstimator({
  unitSystem = 'metric',
  onLogCalculation,
  onCopySpecs,
  onDownloadPdf,
  onExportToDakiy,
}) {
  const [currencySymbol, setCurrencySymbol] = useState('$')
  const [materialsCost, setMaterialsCost] = useState(15000)
  const [laborDays, setLaborDays] = useState(14)
  const [crewDailyRate, setCrewDailyRate] = useState(850)
  const [equipmentRental, setEquipmentRental] = useState(2500)
  const [contingencyPct, setContingencyPct] = useState(10)
  const [markupPct, setMarkupPct] = useState(18)
  const [copied, setCopied] = useState(false)

  const results = useMemo(() => {
    const mat = parseFloat(materialsCost) || 0
    const days = parseFloat(laborDays) || 0
    const rate = parseFloat(crewDailyRate) || 0
    const equip = parseFloat(equipmentRental) || 0
    const contPct = parseFloat(contingencyPct) || 0
    const markPct = parseFloat(markupPct) || 0

    const totalLabor = days * rate
    const subtotalDirectCost = mat + totalLabor + equip

    const contingencyAmount = subtotalDirectCost * (contPct / 100)
    const baseWithContingency = subtotalDirectCost + contingencyAmount

    const contractorProfit = baseWithContingency * (markPct / 100)
    const totalClientPrice = baseWithContingency + contractorProfit

    // Gross profit margin percentage: (Profit / TotalClientPrice) * 100
    const grossMarginPct = totalClientPrice > 0 ? (contractorProfit / totalClientPrice) * 100 : 0

    return {
      totalLabor,
      subtotalDirectCost: Math.round(subtotalDirectCost),
      contingencyAmount: Math.round(contingencyAmount),
      contractorProfit: Math.round(contractorProfit),
      totalClientPrice: Math.round(totalClientPrice),
      grossMarginPct: +grossMarginPct.toFixed(1),
    }
  }, [materialsCost, laborDays, crewDailyRate, equipmentRental, contingencyPct, markupPct])

  useEffect(() => {
    if (results.totalClientPrice > 0) {
      const timer = setTimeout(() => {
        onLogCalculation?.({
          type: 'cost',
          unit: unitSystem,
          summary: `${currencySymbol}${results.totalClientPrice.toLocaleString()} total project budget estimate`,
          details: { ...results, currencySymbol },
        })
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [results, currencySymbol, unitSystem, onLogCalculation])

  const copyToClipboard = () => {
    const text = `--- dakiyBuilds Project Budget & Markup Estimate ---
Currency: ${currencySymbol}
Direct Materials: ${currencySymbol}${materialsCost.toLocaleString()}
Trade Labor (${laborDays} days @ ${currencySymbol}${crewDailyRate}/day): ${currencySymbol}${results.totalLabor.toLocaleString()}
Equipment & Plant Hire: ${currencySymbol}${equipmentRental.toLocaleString()}
Direct Subtotal: ${currencySymbol}${results.subtotalDirectCost.toLocaleString()}
Contingency (+${contingencyPct}%): ${currencySymbol}${results.contingencyAmount.toLocaleString()}
Contractor Markup (+${markupPct}%): ${currencySymbol}${results.contractorProfit.toLocaleString()} (Gross Margin: ${results.grossMarginPct}%)
Total Client Quotation: ${currencySymbol}${results.totalClientPrice.toLocaleString()}
Generated on: https://dakiybuilds.online`

    navigator.clipboard?.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    onCopySpecs?.('cost', text)
  }

  return (
    <div className="rounded-2xl border border-line bg-panel p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-safety/10 text-safety">
              <AttachMoneyRounded fontSize="small" />
            </span>
            <h2 className="font-Jakarta text-xl font-bold uppercase tracking-wide text-concrete md:text-2xl">
              Project Budget, Labor &amp; Markup Estimator
            </h2>
          </div>
          <p className="mt-1 font-Roboto text-xs text-steel">
            Calculates labor crew burn, plant rentals, contingency cushions, contractor markup, and gross profit margin.
          </p>
        </div>

        {/* Currency Switcher */}
        <div className="flex items-center rounded-lg border border-line bg-canvas p-1">
          {['$', '£', '€', '₦', 'R'].map((sym) => (
            <button
              key={sym}
              onClick={() => setCurrencySymbol(sym)}
              className={`cursor-pointer rounded-md px-3 py-1 font-Roboto text-xs font-semibold transition-all ${
                currencySymbol === sym ? 'bg-safety text-white shadow' : 'text-steel hover:text-chalk'
              }`}
            >
              {sym}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Materials Subtotal ({currencySymbol})
              </label>
              <input
                type="number"
                step="100"
                min="0"
                value={materialsCost}
                onChange={(e) => setMaterialsCost(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Equipment &amp; Scaffolding Hire ({currencySymbol})
              </label>
              <input
                type="number"
                step="100"
                min="0"
                value={equipmentRental}
                onChange={(e) => setEquipmentRental(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Estimated Work Days
              </label>
              <input
                type="number"
                min="1"
                value={laborDays}
                onChange={(e) => setLaborDays(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Crew Daily Burn Rate ({currencySymbol}/day)
              </label>
              <input
                type="number"
                step="50"
                min="0"
                value={crewDailyRate}
                onChange={(e) => setCrewDailyRate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Contingency Reserve
              </label>
              <div className="mt-1.5 flex gap-2">
                {[5, 10, 15, 20].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setContingencyPct(val)}
                    className={`flex-1 rounded-lg border py-2 font-Roboto text-xs font-medium transition-all ${
                      contingencyPct === val
                        ? 'border-safety bg-safety/20 text-safety'
                        : 'border-line bg-canvas text-steel hover:border-chalk'
                    }`}
                  >
                    +{val}%
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Contractor Markup / Profit
              </label>
              <div className="mt-1.5 flex gap-2">
                {[10, 15, 20, 25].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setMarkupPct(val)}
                    className={`flex-1 rounded-lg border py-2 font-Roboto text-xs font-medium transition-all ${
                      markupPct === val
                        ? 'border-safety bg-safety/20 text-safety'
                        : 'border-line bg-canvas text-steel hover:border-chalk'
                    }`}
                  >
                    +{val}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-line/70 bg-canvas/60 p-4">
            <h4 className="flex items-center gap-1.5 font-Roboto text-xs font-bold uppercase tracking-wider text-chalk">
              <TrendingUpRounded fontSize="small" className="text-safety" />
              Markup vs. Margin Formula
            </h4>
            <p className="mt-1 font-Roboto text-xs leading-relaxed text-steel">
              A <strong>20% markup</strong> on direct costs yields a <strong>16.7% gross profit margin</strong> on the final invoice. 
              Always track change orders and weather delays in your live dashboard to protect your project margin from erosion.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-line bg-canvas p-6 shadow-lg lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Total Quotation Price
              </span>
              <span className="rounded bg-safety/10 px-2 py-0.5 font-Roboto text-[10px] font-bold text-safety">
                {results.grossMarginPct}% Margin
              </span>
            </div>

            <div className="my-5 text-center">
              <div className="font-Jakarta text-3xl font-black text-concrete md:text-4xl">
                {currencySymbol}
                {results.totalClientPrice.toLocaleString()}
              </div>
              <div className="mt-1 font-Roboto text-xs uppercase tracking-wider text-safety">
                Total Client Bid / Proposal
              </div>
            </div>

            <div className="space-y-3 font-Roboto text-xs">
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Direct Materials Cost</span>
                <span className="font-bold text-concrete">
                  {currencySymbol}{materialsCost.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Direct Trade Labor ({laborDays} days)</span>
                <span className="font-bold text-concrete">
                  {currencySymbol}{results.totalLabor.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Equipment &amp; Plant Hire</span>
                <span className="font-bold text-concrete">
                  {currencySymbol}{equipmentRental.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Contingency Buffer (+{contingencyPct}%)</span>
                <span className="font-bold text-concrete">
                  {currencySymbol}{results.contingencyAmount.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Contractor Overhead &amp; Profit</span>
                <span className="font-bold text-safety">
                  +{currencySymbol}{results.contractorProfit.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-line pt-4">
            <div className="flex gap-2">
              <button
                onClick={copyToClipboard}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-line bg-panel py-2.5 font-Roboto text-xs font-semibold text-concrete transition-colors hover:border-chalk hover:text-chalk"
              >
                {copied ? (
                  <>
                    <CheckRounded fontSize="small" className="text-safety" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <ContentCopyRounded fontSize="small" />
                    <span>Copy Specs</span>
                  </>
                )}
              </button>

              <button
                onClick={() => onDownloadPdf?.('Budget', results)}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-2.5 font-Roboto text-xs font-semibold text-steel transition-colors hover:border-chalk hover:text-chalk"
                title="Download PDF Specification Sheet"
              >
                <PictureAsPdfRounded fontSize="small" />
                <span className="hidden sm:inline">PDF</span>
              </button>
            </div>

            <a
              href={`https://dakiybuilds.app/all-jobs?import=budget&total=${results.totalClientPrice}&margin=${results.grossMarginPct}`}
              onClick={() => onExportToDakiy?.('cost', results)}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-safety/15 border border-safety/40 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-safety transition-all hover:bg-safety hover:text-white"
            >
              <span>Import into dakiyBuilds Project Plan →</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
