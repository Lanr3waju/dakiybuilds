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
    <div className="pt-3">
      <div role="tablist" className="tabs tabs-boxed w-fit">
        {TABS.map((tab) => (
          <a
            key={tab}
            role="tab"
            className={`tab ${activeTab === tab ? 'tab-active' : ''}`}
            onClick={() => handleTabChange(tab)}
          >
            {tab}
          </a>
        ))}
      </div>

      <form className="flex w-full flex-col justify-between pt-4 font-Poppins text-lg font-bold uppercase md:flex-row">
        <input
          className="input input-bordered input-warning mx-1 mb-3 w-full placeholder:text-xs md:max-w-[25%]"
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
          className="select select-warning mx-1 mb-3 w-full placeholder:text-xs md:max-w-[25%]"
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
          className="input input-bordered input-warning mx-1 mb-3 w-full placeholder:text-xs md:max-w-[25%]"
          placeholder="Enter quantity"
          aria-label="Quantity"
          type="number"
          name="quantity"
          value={formData.quantity}
          onChange={handleInputChange}
        />

        {activeTab !== 'Materials' && (
          <input
            className="input input-bordered input-warning mx-1 mb-3 w-full placeholder:text-xs md:max-w-[25%]"
            placeholder="Rate (optional)"
            aria-label="Rate"
            type="number"
            name="rate"
            value={formData.rate}
            onChange={handleInputChange}
          />
        )}
      </form>
      {error && <p className="mb-2 text-sm text-error">{error}</p>}
      <button
        onClick={handleSubmit}
        className="btn btn-success block w-full"
        type="submit"
        disabled={!formData.name || isSubmitting}
      >
        {isSubmitting ? 'Adding...' : `Add ${activeTab.toLowerCase().slice(0, -1)}`}
      </button>
    </div>
  )
}

export default NewResourceForm
