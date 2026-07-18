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

const TABS = ['Materials', 'Tools', 'Others']

const emptyForm = { name: '', rate: '', quantity: '', unit: '' }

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
    const { name, value } = event.target
    setFormData({ ...formData, [name]: value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!projectId || !formData.name) return

    setIsSubmitting(true)
    setError('')
    const { data, error } = await addResource(projectId, {
      ...formData,
      resourceGroup: activeTab,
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
      <div className="flex w-fit gap-1 rounded-sm border border-line p-1">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => handleTabChange(tab)}
            className={`rounded-sm px-3 py-1.5 font-Mono text-xs uppercase tracking-widest transition-colors ${
              activeTab === tab ? 'bg-safety text-ink' : 'text-steel hover:text-concrete'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <form className="mt-4 flex w-full flex-col gap-3 md:flex-row">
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
          className="input input-bordered flex-1"
          placeholder="Enter quantity"
          aria-label="Quantity"
          type="number"
          name="quantity"
          value={formData.quantity}
          onChange={handleInputChange}
        />

        {activeTab !== 'Materials' && (
          <input
            className="input input-bordered flex-1"
            placeholder="Rate (optional)"
            aria-label="Rate"
            type="number"
            name="rate"
            value={formData.rate}
            onChange={handleInputChange}
          />
        )}
      </form>
      {error && <p className="mt-2 text-sm text-error">{error}</p>}
      <button
        onClick={handleSubmit}
        className="mt-3 w-full rounded-sm bg-safety px-4 py-2.5 font-Mono text-xs uppercase tracking-widest text-ink disabled:cursor-not-allowed disabled:opacity-40"
        type="submit"
        disabled={!formData.name || isSubmitting}
      >
        {isSubmitting ? 'Adding...' : `Add ${activeTab.toLowerCase().slice(0, -1)}`}
      </button>
    </div>
  )
}

export default NewResourceForm
