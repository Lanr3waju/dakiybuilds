'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  FoundationRounded,
  ContentCopyRounded,
  CheckRounded,
  PictureAsPdfRounded,
  TrendingUpRounded,
} from '@mui/icons-material'

export default function MasonryCalculator({
  unitSystem = 'metric',
  onLogCalculation,
  onCopySpecs,
  onDownloadPdf,
  onExportToDakiy,
}) {
  const isMetric = unitSystem === 'metric'

  // Block or Brick
  const [materialType, setMaterialType] = useState('block') // 'block' | 'brick'
  const [wallType, setWallType] = useState('single') // 'single' | 'double'

  // Dimensions
  const [length, setLength] = useState(isMetric ? 15 : 50)
  const [height, setHeight] = useState(isMetric ? 3 : 10)
  const [doors, setDoors] = useState(1)
  const [windows, setWindows] = useState(2)
  const [wasteMargin, setWasteMargin] = useState(10)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (isMetric) {
      setLength(15)
      setHeight(3)
    } else {
      setLength(50)
      setHeight(10)
    }
  }, [isMetric])

  const results = useMemo(() => {
    const l = parseFloat(length) || 0
    const h = parseFloat(height) || 0
    const numDoors = parseInt(doors) || 0
    const numWindows = parseInt(windows) || 0
    const waste = 1 + (wasteMargin / 100)

    let grossAreaM2 = 0
    let doorAreaM2 = 0
    let windowAreaM2 = 0

    if (isMetric) {
      grossAreaM2 = l * h
      doorAreaM2 = numDoors * (0.9 * 2.1) // std door: 0.9m x 2.1m
      windowAreaM2 = numWindows * (1.2 * 1.2) // std window: 1.2m x 1.2m
    } else {
      const grossAreaSqFt = l * h
      grossAreaM2 = grossAreaSqFt * 0.092903
      doorAreaM2 = numDoors * (3 * 7) * 0.092903 // 3ft x 7ft
      windowAreaM2 = numWindows * (4 * 4) * 0.092903 // 4ft x 4ft
    }

    const netAreaM2 = Math.max(0, grossAreaM2 - doorAreaM2 - windowAreaM2)
    const netAreaSqFt = netAreaM2 * 10.7639

    // Standard Coverage Constants
    // CMU concrete blocks (400x200x200mm / 8x8x16 in with 10mm mortar): ~12.5 blocks per m2 (1.125 blocks per sq ft)
    // Standard modular bricks (215x102.5x65mm with 10mm mortar): ~60 bricks per m2 for single leaf (5.5 bricks per sq ft)
    const wallMultiplier = wallType === 'double' ? 2 : 1

    let unitsRequired = 0
    let mortarM3 = 0

    if (materialType === 'block') {
      const baseUnits = netAreaM2 * 12.5 * wallMultiplier
      unitsRequired = Math.ceil(baseUnits * waste)
      // 100 blocks take approx 0.15 m3 of mortar
      mortarM3 = (unitsRequired / 100) * 0.15
    } else {
      const baseUnits = netAreaM2 * 60 * wallMultiplier
      unitsRequired = Math.ceil(baseUnits * waste)
      // 1000 bricks take approx 0.35 m3 of mortar
      mortarM3 = (unitsRequired / 1000) * 0.35
    }

    // Mortar 1:3 mix: 1 m3 mortar ~ 500kg cement (10 x 50kg bags), 1.4 tonnes sand
    const cementBags50kg = Math.ceil(mortarM3 * 10)
    const sandTonnes = +(mortarM3 * 1.4).toFixed(2)
    const wallTies = wallType === 'double' ? Math.ceil(netAreaM2 * 2.5) : 0

    return {
      netAreaM2: +netAreaM2.toFixed(1),
      netAreaSqFt: +netAreaSqFt.toFixed(1),
      unitsRequired,
      mortarM3: +mortarM3.toFixed(2),
      mortarCuFt: +(mortarM3 * 35.3147).toFixed(1),
      cementBags50kg,
      sandTonnes,
      wallTies,
    }
  }, [materialType, wallType, length, height, doors, windows, wasteMargin, isMetric])

  useEffect(() => {
    if (results.unitsRequired > 0) {
      const timer = setTimeout(() => {
        onLogCalculation?.({
          type: 'masonry',
          unit: unitSystem,
          summary: `${results.unitsRequired} ${materialType}s for ${results.netAreaM2} m² wall`,
          details: { materialType, wallType, ...results },
        })
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [results, materialType, wallType, unitSystem, onLogCalculation])

  const copyToClipboard = () => {
    const text = `--- dakiyBuilds Masonry Estimate ---
Material: ${materialType === 'block' ? 'Concrete CMU Blocks' : 'Facing Bricks'}
Wall Type: ${wallType === 'double' ? 'Double Leaf / Cavity Wall' : 'Single Leaf Wall'}
Net Wall Area: ${results.netAreaM2} m² (${results.netAreaSqFt} sq. ft.)
Units Required: ${results.unitsRequired} ${materialType}s (+${wasteMargin}% waste)
Mortar Volume: ${results.mortarM3} m³ (${results.mortarCuFt} cu. ft.)
Masonry Cement (50kg bags): ${results.cementBags50kg} bags
Building Sand: ${results.sandTonnes} Tonnes
${results.wallTies > 0 ? `Wall Ties: ${results.wallTies} pcs\n` : ''}Generated on: https://dakiybuilds.online`

    navigator.clipboard?.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    onCopySpecs?.('masonry', text)
  }

  return (
    <div className="rounded-2xl border border-line bg-panel p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-safety/10 text-safety">
              <FoundationRounded fontSize="small" />
            </span>
            <h2 className="font-Jakarta text-xl font-bold uppercase tracking-wide text-concrete md:text-2xl">
              Brick, Block &amp; Mortar Estimator
            </h2>
          </div>
          <p className="mt-1 font-Roboto text-xs text-steel">
            Calculates exact unit quantities, opening deductions, and mortar cement &amp; sand requirements.
          </p>
        </div>

        {/* Material Selection */}
        <div className="flex items-center rounded-lg border border-line bg-canvas p-1">
          <button
            onClick={() => setMaterialType('block')}
            className={`cursor-pointer rounded-md px-3 py-1 font-Roboto text-xs font-semibold uppercase transition-all ${
              materialType === 'block' ? 'bg-safety text-white shadow' : 'text-steel hover:text-chalk'
            }`}
          >
            Hollow CMU Blocks
          </button>
          <button
            onClick={() => setMaterialType('brick')}
            className={`cursor-pointer rounded-md px-3 py-1 font-Roboto text-xs font-semibold uppercase transition-all ${
              materialType === 'brick' ? 'bg-safety text-white shadow' : 'text-steel hover:text-chalk'
            }`}
          >
            Standard Bricks
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Total Wall Length ({isMetric ? 'meters' : 'feet'})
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
                Wall Height ({isMetric ? 'meters' : 'feet'})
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
                Wall Construction Type
              </label>
              <select
                value={wallType}
                onChange={(e) => setWallType(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
              >
                <option value="single">Single Skin / Half Brick (100mm / 4 in.)</option>
                <option value="double">Double Skin / Cavity Wall (250mm / 10 in.)</option>
              </select>
            </div>
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Cut &amp; Breakage Waste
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
                Doors Deducted (Qty)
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
                Windows Deducted (Qty)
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
              Contractor Rule of Thumb
            </h4>
            <p className="mt-1 font-Roboto text-xs leading-relaxed text-steel">
              Always account for 10% wastage on bricks and blocks due to corner cutting, half bats, and transport chipping. 
              Store bags off the ground covered with tarpaulin to prevent premature moisture curing.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-line bg-canvas p-6 shadow-lg lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Total Material Needed
              </span>
              <span className="rounded bg-safety/10 px-2 py-0.5 font-Roboto text-[10px] font-bold text-safety">
                Net: {results.netAreaM2} m² ({results.netAreaSqFt} sq ft)
              </span>
            </div>

            <div className="my-5 text-center">
              <div className="font-Jakarta text-4xl font-black text-concrete md:text-5xl">
                {results.unitsRequired}
              </div>
              <div className="mt-1 font-Roboto text-xs uppercase tracking-wider text-safety">
                Total {materialType === 'block' ? 'Concrete Blocks' : 'Bricks'}
              </div>
            </div>

            <div className="space-y-3 font-Roboto text-xs">
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Wet Mortar Volume</span>
                <span className="font-bold text-concrete">
                  {results.mortarM3} m³ ({results.mortarCuFt} cu ft)
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Masonry Cement (50kg bags)</span>
                <span className="font-bold text-concrete">{results.cementBags50kg} bags</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Building Sand</span>
                <span className="font-bold text-concrete">{results.sandTonnes} Tonnes</span>
              </div>
              {results.wallTies > 0 && (
                <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                  <span className="text-steel">Stainless Cavity Wall Ties</span>
                  <span className="font-bold text-concrete">{results.wallTies} ties</span>
                </div>
              )}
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
                onClick={() => onDownloadPdf?.('Masonry', results)}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-2.5 font-Roboto text-xs font-semibold text-steel transition-colors hover:border-chalk hover:text-chalk"
                title="Download PDF Specification Sheet"
              >
                <PictureAsPdfRounded fontSize="small" />
                <span className="hidden sm:inline">PDF</span>
              </button>
            </div>

            <a
              href={`https://dakiybuilds.app/all-jobs?import=masonry&units=${results.unitsRequired}&cement=${results.cementBags50kg}`}
              onClick={() => onExportToDakiy?.('masonry', results)}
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
