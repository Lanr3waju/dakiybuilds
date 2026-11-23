'use client'

import { useState } from 'react'
import { AttachMoneyRounded, CalculateRounded } from '@mui/icons-material'

const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  { code: 'NGN', symbol: '₦', label: 'NGN (₦)' },
  { code: 'CAD', symbol: 'C$', label: 'CAD (C$)' },
  { code: 'AUD', symbol: 'A$', label: 'AUD (A$)' },
  { code: 'INR', symbol: '₹', label: 'INR (₹)' },
]

export default function QuickCostEstimator({
  volumeM3 = 0,
  volumeCuYd = 0,
  cementBags50kg = 0,
  sandTonnes = 0,
  gravelTonnes = 0,
  isMetric = true,
  onCostChange,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [currency, setCurrency] = useState('$')
  const [prices, setPrices] = useState({
    cementBag: '', // per 50kg bag
    sandTonne: '', // per tonne
    gravelTonne: '', // per tonne
  })

  const handlePriceChange = (field, value) => {
    const updated = { ...prices, [field]: value }
    setPrices(updated)

    const cBag = parseFloat(updated.cementBag) || 0
    const sTonne = parseFloat(updated.sandTonne) || 0
    const gTonne = parseFloat(updated.gravelTonne) || 0

    const totalCost =
      cBag * cementBags50kg +
      sTonne * sandTonnes +
      gTonne * gravelTonnes

    onCostChange?.({
      currency,
      prices: updated,
      totalCost: Math.round(totalCost * 100) / 100,
      costPerM3: volumeM3 > 0 ? Math.round((totalCost / volumeM3) * 100) / 100 : 0,
    })
  }

  const cBag = parseFloat(prices.cementBag) || 0
  const sTonne = parseFloat(prices.sandTonne) || 0
  const gTonne = parseFloat(prices.gravelTonne) || 0

  const hasAnyPrice = cBag > 0 || sTonne > 0 || gTonne > 0
  const totalCost = cBag * cementBags50kg + sTonne * sandTonnes + gTonne * gravelTonnes
  const volume = isMetric ? volumeM3 : volumeCuYd
  const unitLabel = isMetric ? 'm³' : 'yd³'
  const costPerUnit = volume > 0 ? (totalCost / volume).toFixed(2) : 0

  return (
    <div className="mt-4 rounded-xl border border-line/80 bg-panel/80 p-3.5 transition-all">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex cursor-pointer items-center gap-2 text-left"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-safety/15 text-safety">
            <AttachMoneyRounded style={{ fontSize: 16 }} />
          </span>
          <div>
            <h4 className="font-Roboto text-xs font-bold uppercase tracking-wider text-concrete">
              Quick Material Cost Estimator{' '}
              <span className="font-normal lowercase text-steel">({isOpen ? 'tap to close' : 'optional'})</span>
            </h4>
            <p className="font-Roboto text-[11px] text-steel">
              {hasAnyPrice
                ? `Estimated Total: ${currency}${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                : 'Enter your local rates to preview total budget & cost per unit'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="cursor-pointer rounded border border-line bg-canvas px-2.5 py-1 font-Roboto text-[11px] font-semibold text-chalk hover:border-chalk"
        >
          {isOpen ? 'Done' : hasAnyPrice ? 'Edit Rates' : '+ Add Prices'}
        </button>
      </div>

      {isOpen && (
        <div className="mt-4 border-t border-line/60 pt-3">
          {/* Currency selection row */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-Roboto text-[11px] font-semibold uppercase tracking-wider text-steel">
              Currency
            </span>
            <div className="flex flex-wrap gap-1">
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    setCurrency(c.symbol)
                    handlePriceChange('currency', c.symbol)
                  }}
                  className={`rounded px-2 py-0.5 font-Roboto text-xs font-semibold transition-colors ${
                    currency === c.symbol
                      ? 'bg-safety text-white'
                      : 'border border-line bg-canvas text-steel hover:text-concrete'
                  }`}
                >
                  {c.symbol}
                </button>
              ))}
            </div>
          </div>

          {/* Unit price input fields */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div>
              <label className="block font-Roboto text-[10px] font-semibold uppercase tracking-wider text-steel">
                Cement (per 50kg bag)
              </label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute left-2.5 top-2 font-Roboto text-xs text-steel">
                  {currency}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={prices.cementBag}
                  onChange={(e) => handlePriceChange('cementBag', e.target.value)}
                  className="w-full rounded-lg border border-line bg-canvas py-1.5 pl-6 pr-2.5 font-Roboto text-xs text-chalk focus:border-safety focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-Roboto text-[10px] font-semibold uppercase tracking-wider text-steel">
                Sand (per Tonne)
              </label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute left-2.5 top-2 font-Roboto text-xs text-steel">
                  {currency}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={prices.sandTonne}
                  onChange={(e) => handlePriceChange('sandTonne', e.target.value)}
                  className="w-full rounded-lg border border-line bg-canvas py-1.5 pl-6 pr-2.5 font-Roboto text-xs text-chalk focus:border-safety focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-Roboto text-[10px] font-semibold uppercase tracking-wider text-steel">
                Gravel / Stone (per Tonne)
              </label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute left-2.5 top-2 font-Roboto text-xs text-steel">
                  {currency}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={prices.gravelTonne}
                  onChange={(e) => handlePriceChange('gravelTonne', e.target.value)}
                  className="w-full rounded-lg border border-line bg-canvas py-1.5 pl-6 pr-2.5 font-Roboto text-xs text-chalk focus:border-safety focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Cost Summary Pill (Visible whenever at least one price is typed) */}
      {hasAnyPrice && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-safety/30 bg-safety/10 px-3 py-2 font-Roboto">
          <div className="flex items-center gap-1.5 text-xs text-concrete">
            <CalculateRounded style={{ fontSize: 16 }} className="text-safety" />
            <span className="font-semibold">Estimated Materials:</span>
            <span className="font-bold text-safety">
              {currency}
              {totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="text-[11px] text-steel">
            ≈ <span className="font-bold text-chalk">{currency}{costPerUnit}</span> / {unitLabel}
          </div>
        </div>
      )}
    </div>
  )
}
