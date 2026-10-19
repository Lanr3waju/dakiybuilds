'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  GridOnRounded,
  ContentCopyRounded,
  CheckRounded,
  PictureAsPdfRounded,
  TrendingUpRounded,
} from '@mui/icons-material'

const REBAR_SIZES = [
  { labelMetric: '8mm', labelImperial: '#2.5 (1/4")', kgPerMeter: 0.395, lbsPerFt: 0.265 },
  { labelMetric: '10mm', labelImperial: '#3 (3/8")', kgPerMeter: 0.617, lbsPerFt: 0.376 },
  { labelMetric: '12mm', labelImperial: '#4 (1/2")', kgPerMeter: 0.888, lbsPerFt: 0.668 },
  { labelMetric: '16mm', labelImperial: '#5 (5/8")', kgPerMeter: 1.58, lbsPerFt: 1.043 },
  { labelMetric: '20mm', labelImperial: '#6 (3/4")', kgPerMeter: 2.47, lbsPerFt: 1.502 },
  { labelMetric: '25mm', labelImperial: '#8 (1")', kgPerMeter: 3.85, lbsPerFt: 2.67 },
]

export default function RebarCalculator({
  unitSystem = 'metric',
  onLogCalculation,
  onCopySpecs,
  onDownloadPdf,
  onExportToDakiy,
}) {
  const isMetric = unitSystem === 'metric'

  const [selectedSizeIndex, setSelectedSizeIndex] = useState(2) // Default 12mm / #4
  const [length, setLength] = useState(isMetric ? 12 : 40)
  const [width, setWidth] = useState(isMetric ? 8 : 26)
  const [spacing, setSpacing] = useState(isMetric ? 200 : 8) // mm or inches
  const [layers, setLayers] = useState(1) // 1 = single mat, 2 = double mat
  const [lapSpliceMargin, setLapSpliceMargin] = useState(10) // 10% for lap splices
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (isMetric) {
      setLength(12)
      setWidth(8)
      setSpacing(200)
    } else {
      setLength(40)
      setWidth(26)
      setSpacing(8)
    }
  }, [isMetric])

  const results = useMemo(() => {
    const l = parseFloat(length) || 0
    const w = parseFloat(width) || 0
    const sp = parseFloat(spacing) || 1
    const size = REBAR_SIZES[selectedSizeIndex] || REBAR_SIZES[2]
    const numLayers = parseInt(layers) || 1
    const lapMultiplier = 1 + (lapSpliceMargin / 100)

    let totalLengthM = 0
    let totalLengthFt = 0
    let numIntersections = 0

    if (isMetric) {
      // spacing in mm converted to m
      const spM = sp / 1000
      const countAlongLength = Math.floor(l / spM) + 1
      const countAlongWidth = Math.floor(w / spM) + 1

      const lengthRuns = countAlongLength * w
      const widthRuns = countAlongWidth * l
      totalLengthM = (lengthRuns + widthRuns) * numLayers * lapMultiplier
      totalLengthFt = totalLengthM * 3.28084
      numIntersections = countAlongLength * countAlongWidth * numLayers
    } else {
      // spacing in inches converted to ft
      const spFt = sp / 12
      const countAlongLength = Math.floor(l / spFt) + 1
      const countAlongWidth = Math.floor(w / spFt) + 1

      const lengthRuns = countAlongLength * w
      const widthRuns = countAlongWidth * l
      totalLengthFt = (lengthRuns + widthRuns) * numLayers * lapMultiplier
      totalLengthM = totalLengthFt / 3.28084
      numIntersections = countAlongLength * countAlongWidth * numLayers
    }

    const weightKg = totalLengthM * size.kgPerMeter
    const weightTonnes = +(weightKg / 1000).toFixed(2)
    const weightLbs = +(totalLengthFt * size.lbsPerFt).toFixed(1)

    // Stock bar counts (standard commercial lengths: 12m in metric, 20ft in imperial)
    const stockBars12m = Math.ceil(totalLengthM / 12)
    const stockBars20ft = Math.ceil(totalLengthFt / 20)

    // Tie wire: 1 roll (approx 3.5 lbs / 1.5 kg of 16-gauge) ties ~200 intersections
    const tieWireRolls = Math.max(1, Math.ceil(numIntersections / 200))

    // Rebar chairs / support spacers: approx 4 per m2
    const areaM2 = isMetric ? l * w : (l * w) * 0.092903
    const chairsCount = Math.ceil(areaM2 * 4 * numLayers)

    return {
      sizeLabel: isMetric ? size.labelMetric : size.labelImperial,
      totalLengthM: Math.round(totalLengthM),
      totalLengthFt: Math.round(totalLengthFt),
      weightKg: Math.round(weightKg),
      weightTonnes,
      weightLbs,
      stockBars12m,
      stockBars20ft,
      tieWireRolls,
      chairsCount,
      numIntersections,
    }
  }, [length, width, spacing, selectedSizeIndex, layers, lapSpliceMargin, isMetric])

  useEffect(() => {
    if (results.totalLengthM > 0) {
      const timer = setTimeout(() => {
        onLogCalculation?.({
          type: 'rebar',
          unit: unitSystem,
          summary: `${results.weightKg} kg (${results.stockBars12m} x 12m bars) ${results.sizeLabel} rebar grid`,
          details: { ...results },
        })
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [results, unitSystem, onLogCalculation])

  const copyToClipboard = () => {
    const text = `--- dakiyBuilds Rebar Grid Estimate ---
Bar Size: ${results.sizeLabel}
Grid Dimensions: ${length} x ${width} ${isMetric ? 'meters' : 'feet'}
Spacing: ${spacing} ${isMetric ? 'mm' : 'inches'} (Layers: ${layers})
Total Rebar Length: ${results.totalLengthM} m (${results.totalLengthFt} ft)
Total Weight: ${results.weightKg} kg (${results.weightTonnes} Tonnes / ${results.weightLbs} lbs)
Commercial Stock Bars (12m / 40ft): ${results.stockBars12m} bars
Commercial Stock Bars (6m / 20ft): ${results.stockBars20ft} bars
16-Gauge Tie Wire: ${results.tieWireRolls} spools
Rebar Chair Spacers: ${results.chairsCount} pcs
Generated on: https://dakiybuilds.online`

    navigator.clipboard?.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    onCopySpecs?.('rebar', text)
  }

  return (
    <div className="rounded-2xl border border-line bg-panel p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-safety/10 text-safety">
              <GridOnRounded fontSize="small" />
            </span>
            <h2 className="font-Jakarta text-xl font-bold uppercase tracking-wide text-concrete md:text-2xl">
              Rebar &amp; Reinforcement Mat Calculator
            </h2>
          </div>
          <p className="mt-1 font-Roboto text-xs text-steel">
            Calculates linear steel lengths, total weight, stock bar counts, tie wire, and spacer chairs.
          </p>
        </div>

        {/* Layer Selector */}
        <div className="flex items-center rounded-lg border border-line bg-canvas p-1">
          <button
            onClick={() => setLayers(1)}
            className={`cursor-pointer rounded-md px-3 py-1 font-Roboto text-xs font-semibold uppercase transition-all ${
              layers === 1 ? 'bg-safety text-white shadow' : 'text-steel hover:text-chalk'
            }`}
          >
            Single Mat
          </button>
          <button
            onClick={() => setLayers(2)}
            className={`cursor-pointer rounded-md px-3 py-1 font-Roboto text-xs font-semibold uppercase transition-all ${
              layers === 2 ? 'bg-safety text-white shadow' : 'text-steel hover:text-chalk'
            }`}
          >
            Double Mat (Top &amp; Bottom)
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          {/* Bar Size Buttons */}
          <div>
            <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
              Rebar Bar Size Selection
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {REBAR_SIZES.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedSizeIndex(idx)}
                  className={`rounded-lg border py-2.5 text-center font-Roboto text-xs font-bold transition-all ${
                    selectedSizeIndex === idx
                      ? 'border-safety bg-safety/20 text-safety shadow'
                      : 'border-line bg-canvas text-steel hover:border-chalk hover:text-chalk'
                  }`}
                >
                  <div>{isMetric ? item.labelMetric : item.labelImperial}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Slab / Mat Length ({isMetric ? 'meters' : 'feet'})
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
                Slab / Mat Width ({isMetric ? 'meters' : 'feet'})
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Grid Spacing Center-to-Center ({isMetric ? 'mm' : 'inches'})
              </label>
              <select
                value={spacing}
                onChange={(e) => setSpacing(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
              >
                {isMetric ? (
                  <>
                    <option value={150}>150 mm (Heavy duty / foundations)</option>
                    <option value={200}>200 mm (Standard floor slab)</option>
                    <option value={250}>250 mm (Light residential)</option>
                    <option value={300}>300 mm (Light driveway mesh)</option>
                  </>
                ) : (
                  <>
                    <option value={6}>6 inches (Heavy duty / foundations)</option>
                    <option value={8}>8 inches (Standard slab)</option>
                    <option value={10}>10 inches (Light residential)</option>
                    <option value={12}>12 inches (Light mesh)</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Lap Splice &amp; Hook Allowance
              </label>
              <div className="mt-1.5 flex gap-2">
                {[5, 10, 15].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setLapSpliceMargin(val)}
                    className={`flex-1 rounded-lg border py-2 font-Roboto text-xs font-medium transition-all ${
                      lapSpliceMargin === val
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
              Structural Code Note
            </h4>
            <p className="mt-1 font-Roboto text-xs leading-relaxed text-steel">
              Standard structural codes require a minimum rebar lap splice of 40 to 50 times the bar diameter (e.g. 12mm rebar needs 480–600mm overlap). 
              Ensure spacer chairs maintain at least 50mm (2 in) of bottom concrete cover to protect against rust.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-line bg-canvas p-6 shadow-lg lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Total Rebar Weight
              </span>
              <span className="rounded bg-safety/10 px-2 py-0.5 font-Roboto text-[10px] font-bold text-safety">
                {results.sizeLabel} Rebar
              </span>
            </div>

            <div className="my-5 text-center">
              <div className="font-Jakarta text-4xl font-black text-concrete md:text-5xl">
                {isMetric ? `${results.weightKg} kg` : `${results.weightLbs} lbs`}
              </div>
              <div className="mt-1 font-Roboto text-xs text-steel">
                {isMetric
                  ? `≈ ${results.weightTonnes} Metric Tonnes (${results.weightLbs} lbs)`
                  : `≈ ${results.weightKg} kg (${(results.weightLbs / 2000).toFixed(2)} US Tons)`}
              </div>
            </div>

            <div className="space-y-3 font-Roboto text-xs">
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Total Linear Steel Length</span>
                <span className="font-bold text-concrete">
                  {results.totalLengthM} m ({results.totalLengthFt} ft)
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Standard 12m (40ft) Stock Bars</span>
                <span className="font-bold text-concrete">{results.stockBars12m} bars</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Standard 6m (20ft) Stock Bars</span>
                <span className="font-bold text-concrete">{results.stockBars20ft} bars</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">16-Gauge Tie Wire Rolls</span>
                <span className="font-bold text-concrete">{results.tieWireRolls} rolls</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Spacer Chairs (Concrete Cover)</span>
                <span className="font-bold text-safety">{results.chairsCount} pcs</span>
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
                onClick={() => onDownloadPdf?.('Rebar', results)}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-2.5 font-Roboto text-xs font-semibold text-steel transition-colors hover:border-chalk hover:text-chalk"
                title="Download PDF Specification Sheet"
              >
                <PictureAsPdfRounded fontSize="small" />
                <span className="hidden sm:inline">PDF</span>
              </button>
            </div>

            <a
              href={`https://dakiybuilds.app/all-jobs?import=rebar&weight=${results.weightKg}&bars=${results.stockBars12m}`}
              onClick={() => onExportToDakiy?.('rebar', results)}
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
