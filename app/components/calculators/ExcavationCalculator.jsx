'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  LocalShippingRounded,
  ContentCopyRounded,
  CheckRounded,
  PictureAsPdfRounded,
  TrendingUpRounded,
} from '@mui/icons-material'

const SOIL_TYPES = [
  { label: 'Common Earth / Topsoil (20% Swell)', swell: 1.2, densityKgPerM3: 1600 },
  { label: 'Heavy Wet Clay (30% Swell)', swell: 1.3, densityKgPerM3: 1800 },
  { label: 'Sand & Gravel (15% Swell)', swell: 1.15, densityKgPerM3: 1900 },
  { label: 'Fractured Rock / Caliche (50% Swell)', swell: 1.5, densityKgPerM3: 2200 },
]

const TRUCK_CAPACITIES = [
  { label: 'Standard Tandem (10 m³ / 13 cu yd)', m3: 10, cuYd: 13 },
  { label: 'Tri-Axle Commercial (14 m³ / 18 cu yd)', m3: 14, cuYd: 18 },
  { label: 'Light 6-Wheeler (6 m³ / 8 cu yd)', m3: 6, cuYd: 8 },
]

export default function ExcavationCalculator({
  unitSystem = 'metric',
  onLogCalculation,
  onCopySpecs,
  onDownloadPdf,
  onExportToDakiy,
}) {
  const isMetric = unitSystem === 'metric'

  const [length, setLength] = useState(isMetric ? 15 : 50)
  const [width, setWidth] = useState(isMetric ? 8 : 25)
  const [depth, setDepth] = useState(isMetric ? 1.5 : 5)
  const [selectedSoilIndex, setSelectedSoilIndex] = useState(0)
  const [selectedTruckIndex, setSelectedTruckIndex] = useState(0)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (isMetric) {
      setLength(15)
      setWidth(8)
      setDepth(1.5)
    } else {
      setLength(50)
      setWidth(25)
      setDepth(5)
    }
  }, [isMetric])

  const results = useMemo(() => {
    const l = parseFloat(length) || 0
    const w = parseFloat(width) || 0
    const d = parseFloat(depth) || 0
    const soil = SOIL_TYPES[selectedSoilIndex] || SOIL_TYPES[0]
    const truck = TRUCK_CAPACITIES[selectedTruckIndex] || TRUCK_CAPACITIES[0]

    let bankVolumeM3 = 0
    let bankVolumeCuYd = 0

    if (isMetric) {
      bankVolumeM3 = l * w * d
      bankVolumeCuYd = bankVolumeM3 * 1.30795
    } else {
      const volumeCuFt = l * w * d
      bankVolumeCuYd = volumeCuFt / 27
      bankVolumeM3 = bankVolumeCuYd / 1.30795
    }

    const looseVolumeM3 = bankVolumeM3 * soil.swell
    const looseVolumeCuYd = bankVolumeCuYd * soil.swell

    // Weight in tonnes
    const totalTonnes = +((bankVolumeM3 * soil.densityKgPerM3) / 1000).toFixed(1)
    const totalUSTons = +(totalTonnes * 1.10231).toFixed(1)

    // Haul truck trips required
    const truckCap = isMetric ? truck.m3 : truck.cuYd
    const volumeToHaul = isMetric ? looseVolumeM3 : looseVolumeCuYd
    const truckTrips = Math.ceil(volumeToHaul / truckCap)

    return {
      bankVolumeM3: +bankVolumeM3.toFixed(1),
      bankVolumeCuYd: +bankVolumeCuYd.toFixed(1),
      looseVolumeM3: +looseVolumeM3.toFixed(1),
      looseVolumeCuYd: +looseVolumeCuYd.toFixed(1),
      totalTonnes,
      totalUSTons,
      truckTrips,
      truckName: truck.label,
      soilName: soil.label,
    }
  }, [length, width, depth, selectedSoilIndex, selectedTruckIndex, isMetric])

  useEffect(() => {
    if (results.bankVolumeM3 > 0) {
      const timer = setTimeout(() => {
        onLogCalculation?.({
          type: 'excavation',
          unit: unitSystem,
          summary: `${results.bankVolumeM3} m³ (${results.truckTrips} truck loads) excavation`,
          details: { ...results },
        })
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [results, unitSystem, onLogCalculation])

  const copyToClipboard = () => {
    const text = `--- dakiyBuilds Earthwork & Excavation Estimate ---
Excavation Dimensions: ${length} x ${width} x ${depth} ${isMetric ? 'meters' : 'feet'}
Soil Type: ${results.soilName}
In-Situ Bank Volume: ${results.bankVolumeM3} m³ (${results.bankVolumeCuYd} cu. yd.)
Loose Haulage Volume: ${results.looseVolumeM3} m³ (${results.looseVolumeCuYd} cu. yd.)
Estimated Weight: ${results.totalTonnes} Metric Tonnes (${results.totalUSTons} US Tons)
Haulage Trips (${results.truckName}): ${results.truckTrips} loads
Generated on: https://dakiybuilds.online`

    navigator.clipboard?.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    onCopySpecs?.('excavation', text)
  }

  return (
    <div className="rounded-2xl border border-line bg-panel p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-safety/10 text-safety">
              <LocalShippingRounded fontSize="small" />
            </span>
            <h2 className="font-Jakarta text-xl font-bold uppercase tracking-wide text-concrete md:text-2xl">
              Excavation, Trenching &amp; Haulage Calculator
            </h2>
          </div>
          <p className="mt-1 font-Roboto text-xs text-steel">
            Calculates in-situ bank volume, loose swell volume, total soil tonnage, and haul truck roundtrips.
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Length ({isMetric ? 'm' : 'ft'})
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
                Width ({isMetric ? 'm' : 'ft'})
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
                Depth ({isMetric ? 'm' : 'ft'})
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={depth}
                onChange={(e) => setDepth(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
              Soil &amp; Ground Formation Type
            </label>
            <select
              value={selectedSoilIndex}
              onChange={(e) => setSelectedSoilIndex(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
            >
              {SOIL_TYPES.map((s, idx) => (
                <option key={idx} value={idx}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
              Haul Truck Body Size
            </label>
            <select
              value={selectedTruckIndex}
              onChange={(e) => setSelectedTruckIndex(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-chalk focus:border-safety focus:outline-none"
            >
              {TRUCK_CAPACITIES.map((t, idx) => (
                <option key={idx} value={idx}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-line/70 bg-canvas/60 p-4">
            <h4 className="flex items-center gap-1.5 font-Roboto text-xs font-bold uppercase tracking-wider text-chalk">
              <TrendingUpRounded fontSize="small" className="text-safety" />
              Soil Swell Principle
            </h4>
            <p className="mt-1 font-Roboto text-xs leading-relaxed text-steel">
              When natural compact ground is dug up, air voids expand the volume by 20% to 50% depending on soil composition. 
              Always quote disposal trucking based on <strong>Loose Volume</strong>, not in-ground hole dimensions!
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-line bg-canvas p-6 shadow-lg lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                Total Truck Loads
              </span>
              <span className="rounded bg-safety/10 px-2 py-0.5 font-Roboto text-[10px] font-bold text-safety">
                {results.totalTonnes} Tonnes Spoil
              </span>
            </div>

            <div className="my-5 text-center">
              <div className="font-Jakarta text-4xl font-black text-concrete md:text-5xl">
                {results.truckTrips}
              </div>
              <div className="mt-1 font-Roboto text-xs uppercase tracking-wider text-safety">
                Haulage Truck Loads
              </div>
            </div>

            <div className="space-y-3 font-Roboto text-xs">
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Bank Volume (Hole Size)</span>
                <span className="font-bold text-concrete">
                  {results.bankVolumeM3} m³ ({results.bankVolumeCuYd} yd³)
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Loose Haul Volume (Expanded)</span>
                <span className="font-bold text-safety">
                  {results.looseVolumeM3} m³ ({results.looseVolumeCuYd} yd³)
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel/70 p-2.5">
                <span className="text-steel">Total Spoil Mass</span>
                <span className="font-bold text-concrete">
                  {results.totalTonnes} Tonnes ({results.totalUSTons} US Tons)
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
                onClick={() => onDownloadPdf?.('Excavation', results)}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-2.5 font-Roboto text-xs font-semibold text-steel transition-colors hover:border-chalk hover:text-chalk"
                title="Download PDF Specification Sheet"
              >
                <PictureAsPdfRounded fontSize="small" />
                <span className="hidden sm:inline">PDF</span>
              </button>
            </div>

            <a
              href={`https://dakiybuilds.app/all-jobs?import=excavation&volume=${results.bankVolumeM3}&loads=${results.truckTrips}`}
              onClick={() => onExportToDakiy?.('excavation', results)}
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
