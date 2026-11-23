'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  ViewInArRounded,
  ContentCopyRounded,
  CheckRounded,
  PictureAsPdfRounded,
  TrendingUpRounded,
  BookmarkAddRounded,
  InfoOutlined,
} from '@mui/icons-material'
import QuickCostEstimator from './QuickCostEstimator'

export default function ConcreteCalculator({
  unitSystem = 'metric',
  onLogCalculation,
  onCopySpecs,
  onDownloadPdf,
  onExportToDakiy,
}) {
  const isMetric = unitSystem === 'metric'

  // Shape: 'slab' | 'footing' | 'column'
  const [shape, setShape] = useState('slab')

  // Inputs
  const [length, setLength] = useState(isMetric ? 10 : 30) // m or ft
  const [width, setWidth] = useState(isMetric ? 6 : 20) // m or ft
  const [thickness, setThickness] = useState(isMetric ? 15 : 6) // cm or inches
  const [diameter, setDiameter] = useState(isMetric ? 30 : 12) // cm or inches (for column)
  const [height, setHeight] = useState(isMetric ? 3 : 10) // m or ft (for column)
  const [quantity, setQuantity] = useState(1)
  const [wasteMargin, setWasteMargin] = useState(10) // percentage
  const [copied, setCopied] = useState(false)
  const [costData, setCostData] = useState(null)

  // Recalibrate default values when unit system toggles
  useEffect(() => {
    if (isMetric) {
      setLength(10)
      setWidth(6)
      setThickness(15)
      setDiameter(30)
      setHeight(3)
    } else {
      setLength(30)
      setWidth(20)
      setThickness(6)
      setDiameter(12)
      setHeight(10)
    }
  }, [isMetric])

  // Calculations
  const results = useMemo(() => {
    let volumeM3 = 0
    let volumeCuYd = 0

    const qty = Math.max(1, parseInt(quantity) || 1)
    const wasteMultiplier = 1 + (wasteMargin / 100)

    if (isMetric) {
      if (shape === 'slab' || shape === 'footing') {
        const l = parseFloat(length) || 0
        const w = parseFloat(width) || 0
        const t = (parseFloat(thickness) || 0) / 100 // cm to m
        volumeM3 = l * w * t * qty * wasteMultiplier
      } else {
        // column: pi * r^2 * h
        const r = (parseFloat(diameter) || 0) / 200 // cm to m radius
        const h = parseFloat(height) || 0
        volumeM3 = Math.PI * r * r * h * qty * wasteMultiplier
      }
      volumeCuYd = volumeM3 * 1.30795
    } else {
      if (shape === 'slab' || shape === 'footing') {
        const l = parseFloat(length) || 0
        const w = parseFloat(width) || 0
        const t = (parseFloat(thickness) || 0) / 12 // inches to ft
        const volumeCuFt = l * w * t * qty * wasteMultiplier
        volumeCuYd = volumeCuFt / 27
      } else {
        const r = (parseFloat(diameter) || 0) / 24 // inches to ft radius
        const h = parseFloat(height) || 0
        const volumeCuFt = Math.PI * r * r * h * qty * wasteMultiplier
        volumeCuYd = volumeCuFt / 27
      }
      volumeM3 = volumeCuYd / 1.30795
    }

    // Material breakdowns (1:2:4 standard C20/C25 concrete mix)
    // 1 m3 concrete ~ 350 kg cement (7 x 50kg bags), 0.5 m3 / ~800 kg sand, 0.85 m3 / ~1200 kg coarse gravel, 175 L water
    const cementBags50kg = Math.ceil(volumeM3 * 7)
    const cementBags25kg = Math.ceil(volumeM3 * 14)
    const sandTonnes = +(volumeM3 * 0.8).toFixed(2)
    const gravelTonnes = +(volumeM3 * 1.25).toFixed(2)
    const waterLiters = Math.round(volumeM3 * 175)

    // Pre-mix bagged concrete (for small DIY or batch pours)
    // 1 yd3 needs ~45 bags of 80 lb or 60 bags of 60 lb
    const premix80lb = Math.ceil(volumeCuYd * 45)
    const premix60lb = Math.ceil(volumeCuYd * 60)

    return {
      volumeM3: +volumeM3.toFixed(2),
      volumeCuYd: +volumeCuYd.toFixed(2),
      cementBags50kg,
      cementBags25kg,
      sandTonnes,
      gravelTonnes,
      waterLiters,
      waterGallons: Math.round(waterLiters * 0.264172),
      premix80lb,
      premix60lb,
    }
  }, [shape, length, width, thickness, diameter, height, quantity, wasteMargin, isMetric])

  // Log calculation changes with debounce
  useEffect(() => {
    if (results.volumeM3 > 0) {
      const timer = setTimeout(() => {
        onLogCalculation?.({
          type: 'concrete',
          unit: unitSystem,
          summary: `${results.volumeM3} m³ (${results.volumeCuYd} cu yd) concrete for ${shape}`,
          details: { shape, ...results },
        })
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [results, shape, unitSystem, onLogCalculation])

  const copyToClipboard = () => {
    let costText = ''
    if (costData?.totalCost > 0) {
      costText = `
Estimated Materials Cost: ${costData.currency}${costData.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (≈ ${costData.currency}${costData.costPerM3} / ${isMetric ? 'm³' : 'yd³'})`
    }

    const text = `--- dakiyBuilds Concrete Estimate ---
Shape: ${shape.toUpperCase()}
Quantity: ${quantity}
Waste Margin: ${wasteMargin}%
Total Volume: ${results.volumeM3} m³ (${results.volumeCuYd} cu. yd.)
Cement (50kg bags): ${results.cementBags50kg} bags (${results.cementBags25kg} x 25kg bags)
Sand: ${results.sandTonnes} Tonnes
Gravel/Aggregate: ${results.gravelTonnes} Tonnes
Water: ${results.waterLiters} Liters (${results.waterGallons} Gallons)
Premix Ready Bags: ${results.premix80lb} bags (80lb) / ${results.premix60lb} bags (60lb)${costText}
Mix Note: Standard 1:2:4 batching (C20/C25, ~3,000 PSI) with +${wasteMargin}% waste buffer.
Generated on: https://dakiybuilds.online`

    navigator.clipboard?.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    onCopySpecs?.('concrete', text)
  }

  const handleSaveCalculation = () => {
    try {
      if (typeof window !== 'undefined') {
        const payload = {
          type: 'concrete',
          shape,
          inputs: { length, width, thickness, diameter, height, quantity, wasteMargin, isMetric },
          results,
          costData,
          savedAt: new Date().toISOString(),
        }
        localStorage.setItem('dakiy_saved_calculation', JSON.stringify(payload))
      }
    } catch {
      // storage quota or unavailable
    }

    const targetVol = isMetric ? results.volumeM3 : results.volumeCuYd
    const unit = isMetric ? 'm3' : 'cuyd'
    // Clean redirect to signup preserving current calculation context in URL query params
    window.location.href = `https://dakiybuilds.app/login?mode=signup&from=calc_save&calc=concrete&shape=${shape}&vol=${targetVol}&unit=${unit}`
  }

  return (
    <div className="rounded-2xl border border-line bg-panel p-5 md:p-8">
      {/* Top Header & Sub-selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-safety/10 text-safety">
              <ViewInArRounded fontSize="small" />
            </span>
            <h2 className="font-Jakarta text-xl font-bold uppercase tracking-wide text-concrete md:text-2xl">
              Concrete Volume &amp; Mix Estimator
            </h2>
          </div>
          <p className="mt-1 font-Roboto text-xs text-steel">
            Calculates exact ready-mix volume, bags of premix, and batching sand/gravel/cement ratios.
          </p>
        </div>

        {/* Shape Tabs */}
        <div className="flex items-center rounded-lg border border-line bg-canvas p-1">
          <button
            onClick={() => setShape('slab')}
            className={`cursor-pointer rounded-md px-3 py-1 font-Roboto text-xs font-semibold uppercase transition-all ${
              shape === 'slab' ? 'bg-safety text-white shadow' : 'text-steel hover:text-chalk'
            }`}
          >
            Slab / Pad
          </button>
          <button
            onClick={() => setShape('footing')}
            className={`cursor-pointer rounded-md px-3 py-1 font-Roboto text-xs font-semibold uppercase transition-all ${
              shape === 'footing' ? 'bg-safety text-white shadow' : 'text-steel hover:text-chalk'
            }`}
          >
            Footing
          </button>
          <button
            onClick={() => setShape('column')}
            className={`cursor-pointer rounded-md px-3 py-1 font-Roboto text-xs font-semibold uppercase transition-all ${
              shape === 'column' ? 'bg-safety text-white shadow' : 'text-steel hover:text-chalk'
            }`}
          >
            Round Column
          </button>
        </div>
      </div>

      {/* Grid: Inputs (Left) and Results (Right) */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Form Inputs (7 cols) */}
        <div className="space-y-5 lg:col-span-7">
          {shape !== 'column' ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                    Length ({isMetric ? 'meters' : 'feet'})
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={length}
                    onChange={(e) => setLength(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                    Width ({isMetric ? 'meters' : 'feet'})
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                    Thickness / Depth ({isMetric ? 'centimeters' : 'inches'})
                  </label>
                  <span className="font-Roboto text-xs font-bold text-safety">
                    {thickness} {isMetric ? 'cm' : 'in'}
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max={isMetric ? 60 : 24}
                  step={isMetric ? 1 : 0.5}
                  value={thickness}
                  onChange={(e) => setThickness(e.target.value)}
                  className="mt-2 w-full accent-safety"
                />
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                    Diameter ({isMetric ? 'centimeters' : 'inches'})
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    value={diameter}
                    onChange={(e) => setDiameter(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                    Height / Depth ({isMetric ? 'meters' : 'feet'})
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Number of Identical Units
              </label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Waste &amp; Spillage Margin
              </label>
              <div className="mt-1.5 flex gap-2">
                {[0, 5, 10, 15].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setWasteMargin(val)}
                    className={`flex-1 rounded-lg border py-2 font-Roboto text-xs font-medium transition-all ${
                      wasteMargin === val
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

          {/* Practical Engineering Guidance Box */}
          <div className="rounded-xl border border-line/70 bg-canvas/60 p-4">
            <h4 className="flex items-center gap-1.5 font-Roboto text-xs font-bold uppercase tracking-wider text-chalk">
              <TrendingUpRounded fontSize="small" className="text-safety" />
              Contractor Recommendation
            </h4>
            <p className="mt-1 font-Roboto text-xs leading-relaxed text-steel">
              {shape === 'slab' &&
                'Standard driveway/patio slabs are typically 10–15cm (4–6 in). Garage and heavy equipment slabs require 15–20cm (6–8 in) with #4 rebar reinforcement.'}
              {shape === 'footing' &&
                'Footings must be poured below your local frost line depth to avoid foundation heaving. Always check local municipal code.'}
              {shape === 'column' &&
                'Round Sonotube forms should be braced before pouring. Vibrate concrete during pour to avoid internal honeycomb pockets.'}
            </p>
          </div>
        </div>

        {/* Right Output Dashboard (5 cols) */}
        <div className="flex flex-col justify-between rounded-xl border border-line bg-canvas p-6 shadow-lg lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Calculated Volume
              </span>
              <span className="rounded bg-safety/10 px-2 py-0.5 font-Roboto text-[10px] font-bold text-safety">
                {wasteMargin}% Margin Added
              </span>
            </div>

            {/* Big Hero Number */}
            <div className="my-5 text-center">
              <div className="font-Jakarta text-4xl font-black text-concrete md:text-5xl">
                {isMetric ? `${results.volumeM3} m³` : `${results.volumeCuYd} yd³`}
              </div>
              <div className="mt-1 font-Roboto text-xs text-steel">
                {isMetric
                  ? `≈ ${results.volumeCuYd} Cubic Yards`
                  : `≈ ${results.volumeM3} Cubic Meters`}
              </div>
            </div>

            {/* Breakdown Cards */}
            <div className="space-y-3 font-Roboto text-xs">
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">50kg Cement Bags (1:2:4 Mix)</span>
                <span className="font-bold text-concrete">{results.cementBags50kg} bags</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Sharp Sand (Fine Aggregate)</span>
                <span className="font-bold text-concrete">{results.sandTonnes} Tonnes</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Gravel / Crushed Granite</span>
                <span className="font-bold text-concrete">{results.gravelTonnes} Tonnes</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Mixing Water Needed</span>
                <span className="font-bold text-concrete">
                  {results.waterLiters} L ({results.waterGallons} gal)
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Pre-mix Bags (80 lb / 36 kg)</span>
                <span className="font-bold text-safety">{results.premix80lb} bags</span>
              </div>
            </div>

            {/* Practical Mix & Waste Sanity Note */}
            <div className="mt-3 rounded-lg border border-line/70 bg-panel/70 p-3 text-left font-Roboto text-[11px] leading-relaxed text-steel">
              <div className="flex items-start gap-1.5">
                <InfoOutlined style={{ fontSize: 15 }} className="mt-0.5 shrink-0 text-chalk" />
                <div className="space-y-1">
                  <p>
                    <strong className="text-concrete">Waste Buffer (+{wasteMargin}%):</strong> Adds{' '}
                    <span className="font-semibold text-safety">
                      +{((results.volumeM3 * (wasteMargin / (100 + wasteMargin))) || 0).toFixed(2)} m³
                    </span>{' '}
                    (~{Math.ceil((results.volumeM3 * (wasteMargin / (100 + wasteMargin))) * 7)} cement bags) for trench irregularities, form deflection &amp; site spillage.
                  </p>
                  <p>
                    <strong className="text-concrete">Mix Ratio:</strong> 1:2:4 standard batching (~20–25 MPa / 3,000 PSI) for foundations, slabs &amp; driveways.
                  </p>
                </div>
              </div>
            </div>

            {/* Optional Inline Quick-Cost Estimator */}
            <QuickCostEstimator
              volumeM3={results.volumeM3}
              volumeCuYd={results.volumeCuYd}
              cementBags50kg={results.cementBags50kg}
              sandTonnes={results.sandTonnes}
              gravelTonnes={results.gravelTonnes}
              isMetric={isMetric}
              onCostChange={setCostData}
            />
          </div>

          {/* Actions & Upsell */}
          <div className="mt-5 space-y-2.5 border-t border-line pt-4">
            <div className="flex gap-2">
              <button
                type="button"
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
                    <span>Copy Formatted Summary</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onDownloadPdf?.('Concrete', results)}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-2.5 font-Roboto text-xs font-semibold text-steel transition-colors hover:border-chalk hover:text-chalk"
                title="Download PDF Specification Sheet"
              >
                <PictureAsPdfRounded fontSize="small" />
                <span className="hidden sm:inline">PDF</span>
              </button>
            </div>

            {/* Save Calculation Free CTA */}
            <button
              type="button"
              onClick={handleSaveCalculation}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-safety px-4 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-safety/20 transition-all hover:bg-safety/90 hover:shadow-safety/30"
            >
              <BookmarkAddRounded fontSize="small" />
              <span>Save Calculation Free →</span>
            </button>
            <p className="text-center font-Roboto text-[11px] text-steel">
              Preserves this calculation &amp; tracks material prices in your free account.
            </p>

            <div className="pt-1 text-center">
              <a
                href="https://dakiybuilds.app/demo?from=calc_export_concrete"
                onClick={() => onExportToDakiy?.('concrete', results)}
                className="font-Roboto text-[11px] text-steel transition-colors hover:text-chalk underline underline-offset-4"
              >
                Test-drive live sample project in sandbox →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
