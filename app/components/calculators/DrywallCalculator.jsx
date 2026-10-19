'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  FormatPaintRounded,
  ContentCopyRounded,
  CheckRounded,
  PictureAsPdfRounded,
  TrendingUpRounded,
} from '@mui/icons-material'

const SHEET_SIZES = [
  { labelMetric: '1.2m x 2.4m (Standard)', labelImperial: '4ft x 8ft (32 sq ft)', areaM2: 2.88, areaSqFt: 32 },
  { labelMetric: '1.2m x 3.0m (Tall Ceiling)', labelImperial: '4ft x 10ft (40 sq ft)', areaM2: 3.6, areaSqFt: 40 },
  { labelMetric: '1.2m x 3.6m (Commercial)', labelImperial: '4ft x 12ft (48 sq ft)', areaM2: 4.32, areaSqFt: 48 },
]

export default function DrywallCalculator({
  unitSystem = 'metric',
  onLogCalculation,
  onCopySpecs,
  onDownloadPdf,
  onExportToDakiy,
}) {
  const isMetric = unitSystem === 'metric'

  const [length, setLength] = useState(isMetric ? 6 : 20)
  const [width, setWidth] = useState(isMetric ? 4 : 14)
  const [height, setHeight] = useState(isMetric ? 2.7 : 9)
  const [includeCeiling, setIncludeCeiling] = useState(true)
  const [selectedSheetIndex, setSelectedSheetIndex] = useState(0)
  const [doors, setDoors] = useState(1)
  const [windows, setWindows] = useState(2)
  const [wasteMargin, setWasteMargin] = useState(10)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (isMetric) {
      setLength(6)
      setWidth(4)
      setHeight(2.7)
    } else {
      setLength(20)
      setWidth(14)
      setHeight(9)
    }
  }, [isMetric])

  const results = useMemo(() => {
    const l = parseFloat(length) || 0
    const w = parseFloat(width) || 0
    const h = parseFloat(height) || 0
    const numDoors = parseInt(doors) || 0
    const numWindows = parseInt(windows) || 0
    const sheet = SHEET_SIZES[selectedSheetIndex] || SHEET_SIZES[0]
    const wasteMultiplier = 1 + (wasteMargin / 100)

    let wallAreaM2 = 0
    let ceilingAreaM2 = 0
    let openingsAreaM2 = 0

    if (isMetric) {
      const perimeter = 2 * (l + w)
      wallAreaM2 = perimeter * h
      ceilingAreaM2 = includeCeiling ? l * w : 0
      openingsAreaM2 = numDoors * 1.89 + numWindows * 1.44 // 0.9x2.1 door + 1.2x1.2 window
    } else {
      const perimeter = 2 * (l + w)
      const wallAreaSqFt = perimeter * h
      wallAreaM2 = wallAreaSqFt * 0.092903
      ceilingAreaM2 = includeCeiling ? (l * w) * 0.092903 : 0
      openingsAreaM2 = (numDoors * 21 + numWindows * 16) * 0.092903
    }

    const netAreaM2 = Math.max(0, wallAreaM2 + ceilingAreaM2 - openingsAreaM2)
    const netAreaSqFt = netAreaM2 * 10.7639

    // Sheets needed
    const sheetArea = isMetric ? sheet.areaM2 : sheet.areaM2
    const totalSheets = Math.ceil((netAreaM2 / sheetArea) * wasteMultiplier)

    // Drywall Screws: approx 32 screws per 4x8 sheet (or 1.1 screws per sq ft / 12 screws per m2)
    const screwsCount = totalSheets * 36

    // Joint Compound / Mud: ~0.05 gallons per sq ft, or 1 x 4.5 gallon / 20kg bucket per 450 sq ft (42 m2)
    const compoundBuckets = Math.max(1, Math.ceil(netAreaM2 / 42))

    // Joint Tape: ~100 ft (30 m) of tape per 300 sq ft (28 m2)
    const tapeRolls = Math.max(1, Math.ceil(netAreaM2 / 60))

    // Paint & Primer (2 coats, standard coverage 10 m2/liter or 350 sq ft/gallon per coat)
    const paintLiters = Math.ceil((netAreaM2 / 10) * 2)
    const paintGallons = +(paintLiters * 0.264172).toFixed(1)

    return {
      netAreaM2: +netAreaM2.toFixed(1),
      netAreaSqFt: +netAreaSqFt.toFixed(1),
      totalSheets,
      sheetLabel: isMetric ? sheet.labelMetric : sheet.labelImperial,
      screwsCount,
      compoundBuckets,
      tapeRolls,
      paintLiters,
      paintGallons,
    }
  }, [length, width, height, includeCeiling, selectedSheetIndex, doors, windows, wasteMargin, isMetric])

  useEffect(() => {
    if (results.totalSheets > 0) {
      const timer = setTimeout(() => {
        onLogCalculation?.({
          type: 'drywall',
          unit: unitSystem,
          summary: `${results.totalSheets} drywall sheets & ${results.paintLiters}L paint for ${results.netAreaM2} m²`,
          details: { ...results },
        })
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [results, unitSystem, onLogCalculation])

  const copyToClipboard = () => {
    const text = `--- dakiyBuilds Drywall & Paint Estimate ---
Room Dimensions: ${length} x ${width} x ${height} ${isMetric ? 'meters' : 'feet'}
Include Ceiling: ${includeCeiling ? 'Yes' : 'No'}
Net Surface Area: ${results.netAreaM2} m² (${results.netAreaSqFt} sq. ft.)
Drywall Sheets (${results.sheetLabel}): ${results.totalSheets} boards
Drywall Screws (1-1/4"): ${results.screwsCount} screws
Joint Compound / Ready-Mix Mud: ${results.compoundBuckets} buckets (20kg / 4.5 gal)
Joint Mesh/Paper Tape: ${results.tapeRolls} rolls (75m / 250ft)
Paint & Primer (2 Coats): ${results.paintLiters} Liters (${results.paintGallons} Gallons)
Generated on: https://dakiybuilds.online`

    navigator.clipboard?.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    onCopySpecs?.('drywall', text)
  }

  return (
    <div className="rounded-2xl border border-line bg-panel p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-safety/10 text-safety">
              <FormatPaintRounded fontSize="small" />
            </span>
            <h2 className="font-Jakarta text-xl font-bold uppercase tracking-wide text-concrete md:text-2xl">
              Drywall, Plasterboard &amp; Paint Estimator
            </h2>
          </div>
          <p className="mt-1 font-Roboto text-xs text-steel">
            Calculates sheet counts, joint compound mud, screws, tape, and 2-coat paint volume.
          </p>
        </div>

        {/* Ceiling Toggle */}
        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-canvas px-3 py-1.5 font-Roboto text-xs text-concrete hover:border-chalk">
          <input
            type="checkbox"
            checked={includeCeiling}
            onChange={(e) => setIncludeCeiling(e.target.checked)}
            className="accent-safety"
          />
          <span>Include Ceiling</span>
        </label>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Room Length ({isMetric ? 'm' : 'ft'})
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
                Room Width ({isMetric ? 'm' : 'ft'})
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
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Ceiling Height ({isMetric ? 'm' : 'ft'})
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Drywall Sheet Size
              </label>
              <select
                value={selectedSheetIndex}
                onChange={(e) => setSelectedSheetIndex(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
              >
                {SHEET_SIZES.map((s, idx) => (
                  <option key={idx} value={idx}>
                    {isMetric ? s.labelMetric : s.labelImperial}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Cutting Waste Margin
              </label>
              <div className="mt-1.5 flex gap-2">
                {[5, 10, 15].map((val) => (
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Doors Deducted
              </label>
              <input
                type="number"
                min="0"
                value={doors}
                onChange={(e) => setDoors(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Windows Deducted
              </label>
              <input
                type="number"
                min="0"
                value={windows}
                onChange={(e) => setWindows(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-line/70 bg-canvas/60 p-4">
            <h4 className="flex items-center gap-1.5 font-Roboto text-xs font-bold uppercase tracking-wider text-chalk">
              <TrendingUpRounded fontSize="small" className="text-safety" />
              Pro Drywaller Tip
            </h4>
            <p className="mt-1 font-Roboto text-xs leading-relaxed text-steel">
              Hang sheets horizontally across wall studs rather than vertically whenever possible to reduce total linear seam length by ~25% and create stronger structural bracing.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-line bg-canvas p-6 shadow-lg lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Required Sheets
              </span>
              <span className="rounded bg-safety/10 px-2 py-0.5 font-Roboto text-[10px] font-bold text-safety">
                Net: {results.netAreaM2} m² ({results.netAreaSqFt} sq ft)
              </span>
            </div>

            <div className="my-5 text-center">
              <div className="font-Jakarta text-4xl font-black text-concrete md:text-5xl">
                {results.totalSheets}
              </div>
              <div className="mt-1 font-Roboto text-xs uppercase tracking-wider text-safety">
                Drywall Boards Required
              </div>
            </div>

            <div className="space-y-3 font-Roboto text-xs">
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Drywall Screws (1-1/4 in. Bugle)</span>
                <span className="font-bold text-concrete">~{results.screwsCount} pcs</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Joint Compound / Mud Buckets</span>
                <span className="font-bold text-concrete">{results.compoundBuckets} buckets (20kg / 4.5 gal)</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Joint Paper/Fiberglass Tape</span>
                <span className="font-bold text-concrete">{results.tapeRolls} rolls (75m / 250ft)</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Paint &amp; Primer (2 Coats)</span>
                <span className="font-bold text-safety">
                  {results.paintLiters} L ({results.paintGallons} Gallons)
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
                onClick={() => onDownloadPdf?.('Drywall', results)}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-2.5 font-Roboto text-xs font-semibold text-steel transition-colors hover:border-chalk hover:text-chalk"
                title="Download PDF Specification Sheet"
              >
                <PictureAsPdfRounded fontSize="small" />
                <span className="hidden sm:inline">PDF</span>
              </button>
            </div>

            <a
              href={`https://dakiybuilds.app/all-jobs?import=drywall&sheets=${results.totalSheets}&paint=${results.paintLiters}`}
              onClick={() => onExportToDakiy?.('drywall', results)}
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
