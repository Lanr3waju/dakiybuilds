'use client'
import React, { useState, useContext } from 'react'
import { addResource } from './supabaseTables'
import { DakiyStore } from '@/context/context'

// Exhaustive list of units used across construction site materials,
// covering weight, volume, length, area, and common packaging units.
export const MATERIAL_UNITS = [
  'Kilograms (kg)',
  'Tonnes',
  'Grams (g)',
  'Pounds (lb)',
  'Litres (L)',
  'Gallons',
  'Cubic metres (m³)',
  'Square metres (m²)',
  'Metres (m)',
  'Feet (ft)',
  'Inches (in)',
  'Millimetres (mm)',
  'Centimetres (cm)',
  'Pieces (pcs)',
  'Packets',
  'Bags',
  'Rolls',
  'Sheets',
  'Bundles',
  'Boxes',
  'Crates',
  'Drums',
  'Coils',
  'Pallets',
  'Numbers (No.)',
]

const TOOL_UNITS = ['Pieces (pcs)', 'Sets', 'Units', 'Pairs']
const RATE_PERIODS = ['Hour', 'Day', 'Week', 'Month', 'Year']

const TABS = [
  { key: 'Materials', label: 'Material Delivery' },
  { key: 'Tools', label: 'Plant & Machinery' },
  { key: 'Others', label: 'Site Sundries' },
]

const emptyForm = {
  name: '',
  rate: '',
  quantity: '',
  unit: '',
  isRental: false,
  ratePeriod: '',
  rentalStartDate: '',
  rentalEndDate: '',
}

const NewResourceForm = ({ projectId, onAdded }) => {
  const { isDemo } = useContext(DakiyStore)
  const [activeTab, setActiveTab] = useState('Materials')
  const [formData, setFormData] = useState(emptyForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey)
    setFormData(emptyForm)
    setError('')
  }

  const handleInputChange = (event) => {
    const { name, value, type, checked } = event.target
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!projectId || !formData.name) return

    if (isDemo) {
      window.dispatchEvent(
        new CustomEvent('dakiy-demo-guard', {
          detail: {
            action: 'add equipment or material resource',
            trigger: 'mutation',
          },
        })
      )
      return
    }

    if (formData.isRental && (!formData.ratePeriod || !formData.rentalStartDate)) {
      setError('Set a billing period and a rental start date, or turn off rental billing.')
      return
    }

    setIsSubmitting(true)
    setError('')
    const { data, error } = await addResource(projectId, {
      ...formData,
      resourceGroup: activeTab,
      ratePeriod: formData.isRental ? formData.ratePeriod : null,
      rentalStartDate: formData.isRental ? formData.rentalStartDate : null,
      rentalEndDate: formData.isRental ? formData.rentalEndDate : null,
    })
    setIsSubmitting(false)

    if (error) {
      setError(error)
      return
    }

    onAdded?.(data)
    setFormData(emptyForm)
  }

  const getSubmitLabel = () => {
    if (isSubmitting) return 'Registering...'
    if (activeTab === 'Materials') return 'Log Material Delivery'
    if (activeTab === 'Tools') return 'Register Equipment on Site'
    return 'Record Consumable Delivery'
  }

  const getPlaceholder = () => {
    if (activeTab === 'Materials') return 'Material specification (e.g. 50kg Grade 42.5 Portland Cement)'
    if (activeTab === 'Tools') return 'Equipment / plant model (e.g. 3-Tonne Mini Excavator)'
    return 'Sundry / consumable description (e.g. Diamond cutting discs)'
  }

  return (
    <div>
      {/* Category selector */}
      <div className="flex w-fit gap-1 rounded-xl border border-line bg-canvas p-1">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => handleTabChange(tab.key)}
            className={`rounded-lg px-3.5 py-1.5 font-Jakarta text-xs font-semibold tracking-wide transition-all ${
              activeTab === tab.key
                ? 'bg-safety text-white shadow-sm'
                : 'text-steel hover:text-concrete'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form className="mt-4 flex w-full flex-col gap-3 md:flex-row md:flex-wrap">
        <input
          className="input input-bordered flex-[2] font-Jakarta text-sm text-concrete placeholder:text-steel"
          placeholder={getPlaceholder()}
          aria-label="Item name or specification"
          type="text"
          name="name"
          value={formData.name}
          onChange={handleInputChange}
        />

        <select
          name="unit"
          value={formData.unit}
          onChange={handleInputChange}
          className="select select-bordered flex-1 font-Jakarta text-sm text-concrete"
        >
          <option value="" disabled>
            Select unit
          </option>
          {(activeTab === 'Materials' ? MATERIAL_UNITS : TOOL_UNITS).map((unit) => (
            <option key={unit}>{unit}</option>
          ))}
        </select>

        <input
          className="input input-bordered flex-1 font-Jakarta text-sm tabular-nums text-concrete"
          placeholder="Quantity delivered"
          aria-label="Quantity"
          type="number"
          name="quantity"
          value={formData.quantity}
          onChange={handleInputChange}
        />

        {activeTab !== 'Materials' && (
          <input
            className="input input-bordered flex-1 font-Jakarta text-sm tabular-nums text-concrete"
            placeholder={formData.isRental ? 'Hire rate per period' : 'Purchase / hire rate (optional)'}
            aria-label="Rate"
            type="number"
            name="rate"
            value={formData.rate}
            onChange={handleInputChange}
          />
        )}
      </form>

      {activeTab !== 'Materials' && (
        <div className="mt-3 rounded-xl border border-line bg-canvas/60 p-3.5">
          <label className="flex cursor-pointer items-center gap-2 font-Jakarta text-xs font-medium text-concrete">
            <input
              type="checkbox"
              name="isRental"
              checked={formData.isRental}
              onChange={handleInputChange}
              className="checkbox checkbox-sm accent-safety"
            />
            Plant hire / leased equipment — automatically charge recurring operational cost
          </label>

          {formData.isRental && (
            <div className="mt-3 flex flex-col gap-3 md:flex-row">
              <div className="flex-1">
                <label className="mb-1 block font-Jakarta text-[11px] font-semibold uppercase tracking-wider text-steel">
                  Billing cadence
                </label>
                <select
                  name="ratePeriod"
                  value={formData.ratePeriod}
                  onChange={handleInputChange}
                  className="select select-bordered w-full font-Jakarta text-sm text-concrete"
                >
                  <option value="" disabled>
                    Select period
                  </option>
                  {RATE_PERIODS.map((period) => (
                    <option key={period} value={period}>
                      Per {period}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="mb-1 block font-Jakarta text-[11px] font-semibold uppercase tracking-wider text-steel">
                  Site arrival / hire start
                </label>
                <input
                  type="date"
                  name="rentalStartDate"
                  value={formData.rentalStartDate}
                  onChange={handleInputChange}
                  className="input input-bordered w-full font-Jakarta text-sm text-concrete"
                />
              </div>
              <div className="flex-1">
                <label className="mb-1 block font-Jakarta text-[11px] font-semibold uppercase tracking-wider text-steel">
                  Scheduled demobilization (optional)
                </label>
                <input
                  type="date"
                  name="rentalEndDate"
                  value={formData.rentalEndDate}
                  onChange={handleInputChange}
                  className="input input-bordered w-full font-Jakarta text-sm text-concrete"
                />
              </div>
            </div>
          )}
          <p className="mt-2 font-Jakarta text-[11px] text-steel">
            Each billing cycle, an Equipment expenditure and daily site log are automatically recorded for active machinery.
          </p>
        </div>
      )}

      {error && <p className="mt-2 font-Jakarta text-xs text-error">{error}</p>}
      <button
        onClick={handleSubmit}
        className="mt-3.5 w-full rounded-xl bg-safety px-5 py-2.5 font-Jakarta text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 md:w-fit"
        type="submit"
        disabled={!formData.name || isSubmitting}
      >
        {getSubmitLabel()}
      </button>
    </div>
  )
}

export default NewResourceForm
