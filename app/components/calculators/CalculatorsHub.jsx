'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import CalculatorNav from './CalculatorNav'
import ConcreteCalculator from './ConcreteCalculator'
import MasonryCalculator from './MasonryCalculator'
import RebarCalculator from './RebarCalculator'
import DrywallCalculator from './DrywallCalculator'
import ExcavationCalculator from './ExcavationCalculator'
import ProjectCostEstimator from './ProjectCostEstimator'
import CalculatorsSEO from './CalculatorsSEO'
import CalculatorIntentPoll from './CalculatorIntentPoll'
import {
  ViewInArRounded,
  FoundationRounded,
  GridOnRounded,
  FormatPaintRounded,
  LocalShippingRounded,
  AttachMoneyRounded,
} from '@mui/icons-material'

const TABS = [
  { id: 'concrete', label: 'Concrete & Mix', icon: ViewInArRounded },
  { id: 'masonry', label: 'Brick & Block', icon: FoundationRounded },
  { id: 'rebar', label: 'Rebar & Steel', icon: GridOnRounded },
  { id: 'drywall', label: 'Drywall & Paint', icon: FormatPaintRounded },
  { id: 'excavation', label: 'Excavation & Haul', icon: LocalShippingRounded },
  { id: 'cost', label: 'Project Budget', icon: AttachMoneyRounded },
]

export default function CalculatorsHub() {
  const [unitSystem, setUnitSystem] = useState('metric')
  const [activeTab, setActiveTab] = useState('concrete')
  const referralInfoRef = useRef(null)

  // Log events to Supabase via /api/calculator-event
  const logEvent = useCallback((eventType, calculatorType, details = {}) => {
    try {
      const mergedDetails = {
        ...(referralInfoRef.current || {}),
        ...details,
      }
      const payload = JSON.stringify({
        eventType,
        calculatorType,
        unitSystem,
        details: mergedDetails,
      })

      if (typeof window !== 'undefined' && navigator.sendBeacon) {
        navigator.sendBeacon('/api/calculator-event', payload)
      } else {
        fetch('/api/calculator-event', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {})
      }
    } catch {
      // Safe non-blocking telemetry
    }
  }, [unitSystem])

  // Track initial page arrival and external referrer (cached in sessionStorage for session lifetime)
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const searchParams = new URLSearchParams(window.location.search)
        let saved = null
        try {
          const raw = sessionStorage.getItem('dakiy_calc_referrer')
          if (raw) saved = JSON.parse(raw)
        } catch {
          // ignore
        }

        const currentDocRef = document.referrer || ''
        const currentUtmSource = searchParams.get('utm_source') || ''

        if (!saved || (!saved.documentReferrer && currentDocRef) || (!saved.utm_source && currentUtmSource)) {
          saved = {
            documentReferrer: currentDocRef,
            utm_source: currentUtmSource || saved?.utm_source || '',
            utm_medium: searchParams.get('utm_medium') || saved?.utm_medium || '',
            utm_campaign: searchParams.get('utm_campaign') || saved?.utm_campaign || '',
            ref: searchParams.get('ref') || saved?.ref || '',
          }
          try {
            sessionStorage.setItem('dakiy_calc_referrer', JSON.stringify(saved))
          } catch {
            // ignore
          }
        }

        referralInfoRef.current = saved

        // Log page view once per tab session
        const hasLoggedView = sessionStorage.getItem('dakiy_calc_view_logged')
        if (!hasLoggedView) {
          logEvent('page_view', 'calculator_hub', saved)
          try {
            sessionStorage.setItem('dakiy_calc_view_logged', '1')
          } catch {
            // ignore
          }
        }
      }
    } catch {
      // Non-blocking
    }
  }, [logEvent])

  const handleLogCalculation = useCallback((data) => {
    logEvent('calculation', data.type, { summary: data.summary, ...data.details })
  }, [logEvent])

  const handleCopySpecs = useCallback((type, text) => {
    logEvent('copy_summary', type, { length: text?.length })
  }, [logEvent])

  const handleExportToDakiy = useCallback((type, data) => {
    logEvent('cta_click', type, { action: 'export_to_dakiyboard', ...data })
  }, [logEvent])

  const handleTrackCta = useCallback((location) => {
    logEvent('cta_click', activeTab, { location })
  }, [logEvent, activeTab])

  // PDF Generator using jsPDF and jspdf-autotable
  const handleDownloadPdf = async (calcTitle, data) => {
    try {
      logEvent('export', activeTab, { format: 'pdf', title: calcTitle })

      const { default: jsPDF } = await import('jspdf')
      const { default: autoTable } = await import('jspdf-autotable')

      const doc = new jsPDF()

      // Header Bar
      doc.setFillColor(22, 30, 46) // dark slate
      doc.rect(0, 0, 210, 36, 'F')

      doc.setTextColor(255, 106, 19) // safety orange
      doc.setFontSize(16)
      doc.setFont('helvetica', 'bold')
      doc.text('dakiyBuilds // TECHNICAL SPECIFICATION SHEET', 14, 16)

      doc.setTextColor(200, 210, 220)
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      doc.text(`Official Estimation Report • Generated: ${new Date().toLocaleDateString()}`, 14, 25)

      doc.setTextColor(255, 255, 255)
      doc.setFontSize(9)
      doc.text('https://dakiybuilds.online', 150, 25)

      // Title
      doc.setTextColor(20, 30, 45)
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.text(`${calcTitle.toUpperCase()} ESTIMATE BREAKDOWN`, 14, 48)

      // Build Table Data from data object
      const rows = []
      for (const [key, val] of Object.entries(data)) {
        if (typeof val !== 'object' && val !== null) {
          // Format keys cleanly
          const formattedKey = key
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, (str) => str.toUpperCase())
          rows.push([formattedKey, String(val)])
        }
      }

      autoTable(doc, {
        startY: 54,
        head: [['Specification Item', 'Quantity / Value']],
        body: rows,
        theme: 'striped',
        headStyles: { fillColor: [255, 106, 19], textColor: [255, 255, 255], fontStyle: 'bold' },
        styles: { fontSize: 10, cellPadding: 4 },
      })

      // Footer Note
      const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 15 : 200
      doc.setFontSize(8)
      doc.setTextColor(120, 130, 140)
      doc.text(
        'Calculated using dakiyBuilds Online Engineering Suite. Figures include industry waste tolerances.',
        14,
        finalY
      )
      doc.text(
        'For live project schedules, subcontractor team boardrooms, and AI daily briefings, visit https://dakiybuilds.app',
        14,
        finalY + 6
      )

      doc.save(`dakiyBuilds-${calcTitle.toLowerCase()}-estimate.pdf`)
    } catch (err) {
      console.error('Error generating PDF:', err)
    }
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Subtle architectural dot grid styling */}
      <div className="pointer-events-none absolute inset-0 opacity-60 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px]" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <CalculatorNav
          unitSystem={unitSystem}
          setUnitSystem={setUnitSystem}
          onTrackCta={handleTrackCta}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-8 md:py-12">
          {/* Hero Intro */}
          <div className="mb-8 text-center md:mb-12">
            <span className="rounded-full border border-safety/30 bg-safety/10 px-3 py-1 font-Roboto text-xs font-bold uppercase tracking-[0.2em] text-safety">
              [ DAKIYCALCULATOR // OFFICIAL ESTIMATION SUITE ]
            </span>
            <h1 className="mt-4 font-Jakarta text-3xl font-black uppercase tracking-tight text-concrete sm:text-4xl md:text-5xl lg:text-6xl">
              Dakiy<span className="text-safety">Calculator</span>
            </h1>
            <p className="mt-2 font-Roboto text-sm font-semibold uppercase tracking-widest text-chalk md:text-base">
              Free Construction &amp; Contractor Calculators
            </p>
            <p className="mx-auto mt-3 max-w-2xl font-Roboto text-sm leading-relaxed text-steel md:text-base">
              Calculate concrete slabs, rebar tonnage, brick &amp; block masonry, drywall sheets, and project costs in seconds. Accurate, instant, and ready to export.
            </p>
          </div>

          {/* Calculator Tab Switcher Bar */}
          <div className="mb-8 overflow-x-auto pb-2">
            <div className="flex items-center gap-2 rounded-xl border border-line bg-panel/90 p-1.5 backdrop-blur-sm sm:justify-center">
              {TABS.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id
                return (
                  <button
                    key={id}
                    onClick={() => {
                      setActiveTab(id)
                      logEvent('tab_switch', id)
                    }}
                    className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider transition-all ${
                      isActive
                        ? 'bg-safety text-white shadow-md'
                        : 'text-steel hover:bg-canvas hover:text-chalk'
                    }`}
                  >
                    <Icon style={{ fontSize: 16 }} />
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Active Calculator Component */}
          <div className="transition-opacity duration-300">
            {activeTab === 'concrete' && (
              <ConcreteCalculator
                unitSystem={unitSystem}
                onLogCalculation={handleLogCalculation}
                onCopySpecs={handleCopySpecs}
                onDownloadPdf={handleDownloadPdf}
                onExportToDakiy={handleExportToDakiy}
              />
            )}
            {activeTab === 'masonry' && (
              <MasonryCalculator
                unitSystem={unitSystem}
                onLogCalculation={handleLogCalculation}
                onCopySpecs={handleCopySpecs}
                onDownloadPdf={handleDownloadPdf}
                onExportToDakiy={handleExportToDakiy}
              />
            )}
            {activeTab === 'rebar' && (
              <RebarCalculator
                unitSystem={unitSystem}
                onLogCalculation={handleLogCalculation}
                onCopySpecs={handleCopySpecs}
                onDownloadPdf={handleDownloadPdf}
                onExportToDakiy={handleExportToDakiy}
              />
            )}
            {activeTab === 'drywall' && (
              <DrywallCalculator
                unitSystem={unitSystem}
                onLogCalculation={handleLogCalculation}
                onCopySpecs={handleCopySpecs}
                onDownloadPdf={handleDownloadPdf}
                onExportToDakiy={handleExportToDakiy}
              />
            )}
            {activeTab === 'excavation' && (
              <ExcavationCalculator
                unitSystem={unitSystem}
                onLogCalculation={handleLogCalculation}
                onCopySpecs={handleCopySpecs}
                onDownloadPdf={handleDownloadPdf}
                onExportToDakiy={handleExportToDakiy}
              />
            )}
            {activeTab === 'cost' && (
              <ProjectCostEstimator
                unitSystem={unitSystem}
                onLogCalculation={handleLogCalculation}
                onCopySpecs={handleCopySpecs}
                onDownloadPdf={handleDownloadPdf}
                onExportToDakiy={handleExportToDakiy}
              />
            )}
          </div>

          {/* 1-Click Visitor Intent Poll */}
          <CalculatorIntentPoll
            calculatorType={activeTab}
            onLogEvent={(eventType, calcType, details) => logEvent(eventType, calcType, details)}
          />

          {/* SEO Content, FAQs and Upsell */}
          <CalculatorsSEO onTrackCta={handleTrackCta} />
        </main>

        {/* Footer */}
        <footer className="mt-16 border-t border-slate-200 bg-slate-50 px-4 py-8 text-center font-Roboto text-xs text-slate-500">
          <div className="flex flex-wrap items-center justify-center gap-6">
            <a href="https://dakiybuilds.com/#get-started" className="hover:text-chalk font-bold">
              Request a Demo
            </a>
            <span>•</span>
            <a href="https://dakiybuilds.com" className="hover:text-chalk">
              dakiybuilds.com
            </a>
            <span>•</span>
            <a href="https://dakiybuilds.app/login" className="hover:text-chalk">
              dakiybuilds.app
            </a>
            <span>•</span>
            <a href="/analytics" className="hover:text-chalk">
              Live Global Analytics
            </a>
          </div>
          <p className="mt-3 text-[11px] text-steel/70">
            © {new Date().getFullYear()} dakiyBuilds. Precision Construction Management &amp; Free Estimation Tools.
          </p>
        </footer>
      </div>
    </div>
  )
}
