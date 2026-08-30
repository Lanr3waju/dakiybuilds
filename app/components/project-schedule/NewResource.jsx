'use client'
import React, { useState } from 'react'
import { addResource } from './supabaseTables'

// Exhaustive-ish list of units used across construction site materials,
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

const TABS = ['Materials', 'Tools', 'Others']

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
  const [activeTab, setActiveTab] = useState('Materials')
  const [formData, setFormData] = useState(emptyForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleTabChange = (tab) => {
    setActiveTab(tab)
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

  return (
    <div>
      <div className="flex w-fit gap-1 rounded-lg border border-line p-1">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => handleTabChange(tab)}
            className={`rounded-lg px-3 py-1.5 font-Roboto text-xs uppercase tracking-widest transition-colors ${
              activeTab === tab ? 'bg-safety text-white' : 'text-steel hover:text-concrete'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <form className="mt-4 flex w-full flex-col gap-3 md:flex-row md:flex-wrap">
        <input
          className="input input-bordered flex-1"
          placeholder={`Enter ${activeTab.toLowerCase().slice(0, -1)} name`}
          aria-label="Resource name"
          type="text"
          name="name"
          value={formData.name}
          onChange={handleInputChange}
        />

        <select
          name="unit"
          value={formData.unit}
          onChange={handleInputChange}
          className="select select-bordered flex-1"
        >
          <option value="" disabled>
            Select unit
          </option>
          {(activeTab === 'Materials' ? MATERIAL_UNITS : TOOL_UNITS).map(
            (unit) => (
              <option key={unit}>{unit}</option>
            )
          )}
        </select>

        <input
          className="input input-bordered flex-1 font-Roboto tabular-nums"
          placeholder="Enter quantity"
          aria-label="Quantity"
          type="number"
          name="quantity"
          value={formData.quantity}
          onChange={handleInputChange}
        />

        {activeTab !== 'Materials' && (
          <input
            className="input input-bordered flex-1 font-Roboto tabular-nums"
            placeholder={formData.isRental ? 'Rate per period' : 'Rate (optional)'}
            aria-label="Rate"
            type="number"
            name="rate"
            value={formData.rate}
            onChange={handleInputChange}
          />
        )}
      </form>

      {activeTab !== 'Materials' && (
        <div className="mt-3 rounded-lg border border-line bg-canvas p-3">
          <label className="flex items-center gap-2 font-Roboto text-sm text-concrete">
            <input
              type="checkbox"
              name="isRental"
              checked={formData.isRental}
              onChange={handleInputChange}
              className="checkbox checkbox-sm"
            />
            This is a rented / leased item — bill it automatically each period
          </label>

          {formData.isRental && (
            <div className="mt-3 flex flex-col gap-3 md:flex-row">
              <div className="flex-1">
                <label className="mb-1 block font-Roboto text-xs uppercase tracking-widest text-steel">
                  Bill every
                </label>
                <select
                  name="ratePeriod"
                  value={formData.ratePeriod}
                  onChange={handleInputChange}
                  className="select select-bordered w-full"
                >
                  <option value="" disabled>
                    Select period
                  </option>
                  {RATE_PERIODS.map((period) => (
                    <option key={period} value={period}>
                      {period}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="mb-1 block font-Roboto text-xs uppercase tracking-widest text-steel">
                  Rental start date
                </label>
                <input
                  type="date"
                  name="rentalStartDate"
                  value={formData.rentalStartDate}
                  onChange={handleInputChange}
                  className="input input-bordered w-full"
                />
              </div>
              <div className="flex-1">
                <label className="mb-1 block font-Roboto text-xs uppercase tracking-widest text-steel">
                  Rental end date (optional)
                </label>
                <input
                  type="date"
                  name="rentalEndDate"
                  value={formData.rentalEndDate}
                  onChange={handleInputChange}
                  className="input input-bordered w-full"
                />
              </div>
            </div>
          )}
          <p className="mt-2 font-Roboto text-xs text-steel">
            Each period, an Equipment expenditure and a site log are created
            automatically for this item until it&apos;s ended or its end date passes.
          </p>
        </div>
      )}

      {error && <p className="mt-2 text-sm text-error">{error}</p>}
      <button
        onClick={handleSubmit}
        className="mt-3 w-full rounded-lg bg-safety px-4 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:cursor-not-allowed disabled:opacity-40"
        type="submit"
        disabled={!formData.name || isSubmitting}
      >
        {isSubmitting ? 'Adding...' : `Add ${activeTab.toLowerCase().slice(0, -1)}`}
      </button>
    </div>
  )
}

export default NewResourceForm
