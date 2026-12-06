'use client'
import React, { useState, useEffect } from 'react'
import {
  PictureAsPdf,
  Description,
  DateRange,
  Layers,
  AutoAwesome,
  CheckCircle,
} from '@mui/icons-material'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import addCommasToMoney from '../utils/addCommasToNos'
import { getProjectReportData, generateReportSummary } from '../ai/actions'

// Escapes text before it goes into the HTML-as-.doc export below.
// Without this, any real user-typed or AI-generated text containing
// &, <, >, or a stray quote (an expenditure description, a log note,
// the AI briefing paragraph - all free text, all plausible) breaks
// the HTML's tag structure, which is exactly why Word was reporting
// the downloaded file as corrupt: it wasn't a formatting choice, the
// document was genuinely malformed HTML.
const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch])

const SECTIONS = [
  { id: 'overview', label: 'Executive Overview & KPI Snapshot', default: true },
  { id: 'finances', label: 'Financial Performance & Budget Variance', default: true },
  { id: 'schedule', label: 'Schedule Execution & Milestones', default: true },
  { id: 'deliveries', label: 'Site Delivery & Material Consignments', default: true },
  { id: 'logs', label: 'Field Operations & Daily Site Logs', default: false },
  { id: 'forecast', label: 'AI Strategic Risk & Forward Guidance', default: true },
]

export default function ReportGeneratorTab({ projectId }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [report, setReport] = useState(null)

  // Configuration state
  const [datePreset, setDatePreset] = useState('full')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [reportDepth, setReportDepth] = useState('summary') // 'summary' | 'comprehensive'
  const [selectedSections, setSelectedSections] = useState(
    SECTIONS.filter((s) => s.default).map((s) => s.id)
  )
  const [includeAiSummary, setIncludeAiSummary] = useState(true)

  // Load project context
  useEffect(() => {
    async function loadData() {
      if (!projectId) return
      setLoading(true)
      const res = await getProjectReportData(projectId)
      if (res) {
        setData(res)
        const pStart = res.project?.startDate ? res.project.startDate.slice(0, 10) : ''
        const pEnd = res.project?.finishDate ? res.project.finishDate.slice(0, 10) : ''
        setStartDate(pStart)
        setEndDate(pEnd)
      }
      setLoading(false)
    }
    loadData()
  }, [projectId])

  // Handle date presets
  const handlePresetChange = (preset) => {
    setDatePreset(preset)
    const today = new Date()
    const formatDate = (d) => d.toISOString().slice(0, 10)

    if (preset === 'full') {
      setStartDate(data?.project?.startDate ? data.project.startDate.slice(0, 10) : '')
      setEndDate(data?.project?.finishDate ? data.project.finishDate.slice(0, 10) : '')
    } else if (preset === '30d') {
      const past = new Date()
      past.setDate(today.getDate() - 30)
      setStartDate(formatDate(past))
      setEndDate(formatDate(today))
    } else if (preset === '90d') {
      const past = new Date()
      past.setDate(today.getDate() - 90)
      setStartDate(formatDate(past))
      setEndDate(formatDate(today))
    } else if (preset === 'month') {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
      setStartDate(formatDate(firstDay))
      setEndDate(formatDate(today))
    }
  }

  const toggleSection = (sectionId) => {
    setSelectedSections((prev) =>
      prev.includes(sectionId) ? prev.filter((id) => id !== sectionId) : [...prev, sectionId]
    )
  }

  // Generate Report
  const handleGenerate = async () => {
    if (!data) return
    setGenerating(true)

    // Filter items by selected date range
    const startFilter = startDate ? new Date(startDate) : new Date(0)
    const endFilter = endDate ? new Date(`${endDate}T23:59:59`) : new Date(8640000000000000)

    const filteredExpenditures = (data.expenditure?.recentEntries || []).filter((e) => {
      const d = new Date(e.created_at)
      return d >= startFilter && d <= endFilter
    })

    const filteredLogs = (data.logs || []).filter((l) => {
      const d = new Date(l.created_at)
      return d >= startFilter && d <= endFilter
    })

    const filteredTasks = (data.tasks || []).filter((t) => {
      if (!t.startDate && !t.endDate) return true
      const s = t.startDate ? new Date(t.startDate) : null
      const e = t.endDate ? new Date(t.endDate) : null
      if (s && s > endFilter) return false
      if (e && e < startFilter) return false
      return true
    })

    let aiBriefing = null
    if (includeAiSummary) {
      const aiRes = await generateReportSummary(projectId, {
        startDate,
        endDate,
        depth: reportDepth === 'summary' ? 'Executive Summary' : 'Comprehensive Dossier',
      })
      if (aiRes?.data) {
        aiBriefing = aiRes.data
      }
    }

    setReport({
      project: data.project,
      budget: data.budget,
      expenditure: {
        total: filteredExpenditures.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0),
        items: filteredExpenditures,
      },
      tasks: filteredTasks,
      milestones: data.milestones || [],
      deliveries: data.resourcesOnSite || [],
      logs: filteredLogs,
      aiBriefing,
      generatedAt: new Date().toLocaleString(),
      dateRange: { startDate, endDate },
      depth: reportDepth,
      sections: selectedSections,
    })

    setGenerating(false)
  }

  // Export to PDF
  const handleDownloadPDF = () => {
    if (!report) return

    const doc = new jsPDF()
    const currency = report.project.currency || 'USD'
    let currentY = 20

    // Header banner
    doc.setFillColor(18, 59, 98) // brand secondary navy
    doc.rect(0, 0, 210, 28, 'F')

    doc.setTextColor(255, 255, 255)
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text('DAKIYBUILDS EXECUTIVE REPORT', 14, 12)

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.text(
      `Project: ${report.project.name}  |  Generated: ${report.generatedAt}  |  Scope: ${report.dateRange.startDate || 'Start'} to ${report.dateRange.endDate || 'Finish'}`,
      14,
      20
    )

    currentY = 38

    // KPI Summary Table
    if (report.sections.includes('overview')) {
      doc.setTextColor(22, 41, 68)
      doc.setFontSize(13)
      doc.setFont('helvetica', 'bold')
      doc.text('1. Executive Project Summary', 14, currentY)
      currentY += 6

      const totalBudget = report.budget?.total || 0
      const totalSpent = report.expenditure?.total || 0

      const overviewTable = autoTable(doc, {
        startY: currentY,
        head: [['Project Location', 'Contract Sum', 'Budgeted Total', 'Actual Spent', 'Progress']],
        body: [
          [
            report.project.location || 'N/A',
            `${currency} ${addCommasToMoney(report.project.contractSum || 0)}`,
            `${currency} ${addCommasToMoney(totalBudget)}`,
            `${currency} ${addCommasToMoney(totalSpent)}`,
            `${report.project.progressPercent}%`,
          ],
        ],
        theme: 'grid',
        headStyles: { fillColor: [18, 59, 98], textColor: 255, fontStyle: 'bold', fontSize: 9 },
        styles: { fontSize: 9, cellPadding: 3 },
      })

      currentY = (overviewTable?.finalY ?? doc.lastAutoTable?.finalY ?? currentY) + 8

      // AI Briefing narrative if present
      if (report.aiBriefing) {
        doc.setFontSize(10)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(199, 81, 12) // safety orange
        doc.text('AI Executive Verdict & Operational Assessment', 14, currentY)
        currentY += 5

        doc.setFontSize(9)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(50, 50, 50)
        const splitBriefing = doc.splitTextToSize(report.aiBriefing, 180)
        doc.text(splitBriefing, 14, currentY)
        currentY += splitBriefing.length * 4.5 + 8
      }
    }

    // Financial performance table
    if (report.sections.includes('finances')) {
      if (currentY > 230) {
        doc.addPage()
        currentY = 20
      }

      doc.setTextColor(22, 41, 68)
      doc.setFontSize(13)
      doc.setFont('helvetica', 'bold')
      doc.text('2. Financial & Budget Performance', 14, currentY)
      currentY += 6

      const budgetCategories = report.budget?.byCategory
        ? Object.entries(report.budget.byCategory).map(([cat, amount]) => [
            cat,
            `${currency} ${addCommasToMoney(amount)}`,
          ])
        : [['General Budget', `${currency} ${addCommasToMoney(report.budget?.total || 0)}`]]

      const budgetTable = autoTable(doc, {
        startY: currentY,
        head: [['Cost Code / Category', 'Approved Budget Allocation']],
        body: budgetCategories,
        theme: 'striped',
        headStyles: { fillColor: [30, 41, 59], textColor: 255, fontSize: 8.5 },
        styles: { fontSize: 8.5, cellPadding: 2.5 },
      })

      currentY = (budgetTable?.finalY ?? doc.lastAutoTable?.finalY ?? currentY) + 6

      // If comprehensive, include expenditure items
      if (report.depth === 'comprehensive' && report.expenditure.items.length > 0) {
        if (currentY > 220) {
          doc.addPage()
          currentY = 20
        }

        doc.setFontSize(10)
        doc.setFont('helvetica', 'bold')
        doc.text('Itemized Expenditures Log in Scope', 14, currentY)
        currentY += 5

        const expRows = report.expenditure.items.slice(0, 30).map((e) => [
          new Date(e.created_at).toLocaleDateString(),
          e.category || 'General',
          e.description || '—',
          e.beneficiary || '—',
          `${currency} ${addCommasToMoney(e.amount)}`,
        ])

        const expTable = autoTable(doc, {
          startY: currentY,
          head: [['Date', 'Category', 'Description', 'Beneficiary', 'Amount']],
          body: expRows,
          theme: 'grid',
          headStyles: { fillColor: [71, 85, 105], textColor: 255, fontSize: 8 },
          styles: { fontSize: 8, cellPadding: 2 },
        })

        currentY = (expTable?.finalY ?? doc.lastAutoTable?.finalY ?? currentY) + 8
      }
    }

    // Schedule and Milestones
    if (report.sections.includes('schedule')) {
      if (currentY > 230) {
        doc.addPage()
        currentY = 20
      }

      doc.setTextColor(22, 41, 68)
      doc.setFontSize(13)
      doc.setFont('helvetica', 'bold')
      doc.text('3. Schedule Execution & Milestone Health', 14, currentY)
      currentY += 6

      const taskRows = (report.tasks || []).slice(0, 25).map((t) => [
        t.name,
        t.isMilestone ? 'Milestone' : 'Task',
        t.startDate || '—',
        t.endDate || '—',
        `${t.progressPercent || 0}%`,
      ])

      const scheduleTable = autoTable(doc, {
        startY: currentY,
        head: [['Activity / Task Name', 'Type', 'Start Date', 'Target Finish', 'Progress']],
        body: taskRows.length > 0 ? taskRows : [['No tasks found in timeline range', '—', '—', '—', '—']],
        theme: 'striped',
        headStyles: { fillColor: [18, 59, 98], textColor: 255, fontSize: 8.5 },
        styles: { fontSize: 8, cellPadding: 2 },
      })

      currentY = (scheduleTable?.finalY ?? doc.lastAutoTable?.finalY ?? currentY) + 8
    }

    // Site Deliveries Log
    if (report.sections.includes('deliveries') && report.deliveries.length > 0) {
      if (currentY > 230) {
        doc.addPage()
        currentY = 20
      }

      doc.setTextColor(22, 41, 68)
      doc.setFontSize(13)
      doc.setFont('helvetica', 'bold')
      doc.text('4. Site Delivery & Active Resources Register', 14, currentY)
      currentY += 6

      const deliveryRows = report.deliveries.map((d) => [
        d.name,
        d.group || 'Material',
        `${d.quantity} ${d.unit || ''}`,
        'Received & Active',
      ])

      const deliveryTable = autoTable(doc, {
        startY: currentY,
        head: [['Material / Equipment Item', 'Classification', 'Quantity Delivered', 'Site Status']],
        body: deliveryRows,
        theme: 'grid',
        headStyles: { fillColor: [30, 41, 59], textColor: 255, fontSize: 8.5 },
        styles: { fontSize: 8, cellPadding: 2 },
      })

      currentY = (deliveryTable?.finalY ?? doc.lastAutoTable?.finalY ?? currentY) + 8
    }

    // Daily Site Logs
    if (report.sections.includes('logs') && report.logs.length > 0) {
      if (currentY > 230) {
        doc.addPage()
        currentY = 20
      }

      doc.setTextColor(22, 41, 68)
      doc.setFontSize(13)
      doc.setFont('helvetica', 'bold')
      doc.text('5. Daily Field & Incident Logs', 14, currentY)
      currentY += 6

      const logRows = report.logs.slice(0, 20).map((l) => [
        new Date(l.created_at).toLocaleDateString(),
        l.title || 'Daily Log',
        l.note || '—',
      ])

      autoTable(doc, {
        startY: currentY,
        head: [['Date', 'Title', 'Operations Log Note']],
        body: logRows,
        theme: 'striped',
        headStyles: { fillColor: [71, 85, 105], textColor: 255, fontSize: 8 },
        styles: { fontSize: 8, cellPadding: 2 },
      })
    }

    // Page Numbers footer
    const pageCount = doc.internal.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.setTextColor(150, 150, 150)
      doc.text(
        `DakiyBuilds Project Intelligence  •  Page ${i} of ${pageCount}`,
        105,
        290,
        { align: 'center' }
      )
    }

    const safeName = (report.project.name || 'Project').replace(/[^a-z0-9]/gi, '_')
    doc.save(`${safeName}_Executive_Report.pdf`)
  }

  // Export to Word (.doc formatted document)
  const handleDownloadWord = () => {
    if (!report) return

    const currency = report.project.currency || 'USD'
    const safeName = (report.project.name || 'Project').replace(/[^a-z0-9]/gi, '_')

    let htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset="utf-8">
        <title>${escapeHtml(report.project.name)} - Executive Report</title>
        <style>
          body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; color: #162944; line-height: 1.5; margin: 30px; }
          h1 { color: #123b62; font-size: 24pt; border-bottom: 3px solid #c7510c; padding-bottom: 6px; }
          h2 { color: #123b62; font-size: 16pt; margin-top: 24px; border-bottom: 1px solid #d7dee7; padding-bottom: 4px; }
          h3 { color: #c7510c; font-size: 12pt; margin-top: 14px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 20px; }
          th { background-color: #123b62; color: #ffffff; padding: 8px 10px; font-size: 10pt; text-align: left; }
          td { border: 1px solid #d7dee7; padding: 6px 10px; font-size: 9.5pt; }
          .meta { font-size: 10pt; color: #526176; margin-bottom: 20px; }
          .badge { font-weight: bold; color: #c7510c; }
          .kpi-table th { background-color: #f2efe7; color: #123b62; border: 1px solid #d7dee7; }
          .kpi-table td { font-weight: bold; text-align: center; }
          .briefing { background-color: #faf8f2; border-left: 4px solid #c7510c; padding: 12px; margin: 15px 0; font-size: 10pt; }
        </style>
      </head>
      <body>
        <h1>${escapeHtml(report.project.name)}</h1>
        <div class="meta">
          <strong>Document:</strong> ${report.depth === 'summary' ? 'Executive Management Summary' : 'Comprehensive Project Dossier'}<br/>
          <strong>Date Range:</strong> ${report.dateRange.startDate || 'Start'} to ${report.dateRange.endDate || 'Finish'}<br/>
          <strong>Generated:</strong> ${report.generatedAt}<br/>
          <strong>Location:</strong> ${escapeHtml(report.project.location) || 'N/A'} | <strong>Contract Value:</strong> ${currency} ${addCommasToMoney(report.project.contractSum || 0)}
        </div>
    `

    if (report.sections.includes('overview')) {
      htmlContent += `
        <h2>1. Executive Summary & KPIs</h2>
        <table class="kpi-table">
          <tr>
            <th>Current Progress</th>
            <th>Approved Budget</th>
            <th>Actual Expenditure</th>
            <th>Remaining Balance</th>
          </tr>
          <tr>
            <td>${report.project.progressPercent}%</td>
            <td>${currency} ${addCommasToMoney(report.budget?.total || 0)}</td>
            <td>${currency} ${addCommasToMoney(report.expenditure?.total || 0)}</td>
            <td>${currency} ${addCommasToMoney((report.budget?.total || 0) - (report.expenditure?.total || 0))}</td>
          </tr>
        </table>
      `

      if (report.aiBriefing) {
        htmlContent += `
          <div class="briefing">
            <h3>AI Operational Verdict & Executive Insights</h3>
            <p>${escapeHtml(report.aiBriefing).replace(/\n/g, '<br/>')}</p>
          </div>
        `
      }
    }

    if (report.sections.includes('finances')) {
      htmlContent += `
        <h2>2. Budget & Financial Ledger</h2>
        <table>
          <tr><th>Category</th><th>Budget Allocation</th></tr>
          ${
            report.budget?.byCategory
              ? Object.entries(report.budget.byCategory)
                  .map(
                    ([cat, val]) =>
                      `<tr><td>${cat}</td><td>${currency} ${addCommasToMoney(val)}</td></tr>`
                  )
                  .join('')
              : `<tr><td>Total Budget</td><td>${currency} ${addCommasToMoney(report.budget?.total || 0)}</td></tr>`
          }
        </table>
      `

      if (report.depth === 'comprehensive' && report.expenditure.items.length > 0) {
        htmlContent += `
          <h3>Expenditure Line Items</h3>
          <table>
            <tr><th>Date</th><th>Category</th><th>Description</th><th>Beneficiary</th><th>Amount</th></tr>
            ${report.expenditure.items
              .map(
                (e) =>
                  `<tr><td>${new Date(e.created_at).toLocaleDateString()}</td><td>${escapeHtml(e.category) || 'General'}</td><td>${escapeHtml(e.description) || '—'}</td><td>${escapeHtml(e.beneficiary) || '—'}</td><td>${currency} ${addCommasToMoney(e.amount)}</td></tr>`
              )
              .join('')}
          </table>
        `
      }
    }

    if (report.sections.includes('schedule') && report.tasks.length > 0) {
      htmlContent += `
        <h2>3. Schedule & Milestones</h2>
        <table>
          <tr><th>Activity / Task</th><th>Type</th><th>Start</th><th>Finish</th><th>Progress</th></tr>
          ${report.tasks
            .map(
              (t) =>
                `<tr><td>${escapeHtml(t.name)}</td><td>${t.isMilestone ? 'Milestone' : 'Task'}</td><td>${t.startDate || '—'}</td><td>${t.endDate || '—'}</td><td>${t.progressPercent || 0}%</td></tr>`
            )
            .join('')}
        </table>
      `
    }

    if (report.sections.includes('deliveries') && report.deliveries.length > 0) {
      htmlContent += `
        <h2>4. Site Deliveries & Material Register</h2>
        <table>
          <tr><th>Item / Plant Model</th><th>Classification</th><th>Delivered Qty</th><th>Site Status</th></tr>
          ${report.deliveries
            .map(
              (d) =>
                `<tr><td>${escapeHtml(d.name)}</td><td>${escapeHtml(d.group) || 'Material'}</td><td>${escapeHtml(d.quantity)} ${escapeHtml(d.unit) || ''}</td><td>Active on Site</td></tr>`
            )
            .join('')}
        </table>
      `
    }

    if (report.sections.includes('logs') && report.logs.length > 0) {
      htmlContent += `
        <h2>5. Field Operations & Daily Notes</h2>
        <table>
          <tr><th>Date</th><th>Log Title</th><th>Observation / Incident Note</th></tr>
          ${report.logs
            .map(
              (l) =>
                `<tr><td>${new Date(l.created_at).toLocaleDateString()}</td><td>${escapeHtml(l.title) || 'Log'}</td><td>${escapeHtml(l.note) || '—'}</td></tr>`
            )
            .join('')}
        </table>
      `
    }

    htmlContent += `
        <div style="margin-top: 40px; font-size: 8.5pt; color: #888; text-align: center; border-top: 1px solid #ddd; padding-top: 10px;">
          Generated automatically via DakiyBuilds Project Intelligence Platform
        </div>
      </body>
      </html>
    `

    const blob = new Blob(['\ufeff', htmlContent], {
      type: 'application/msword;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${safeName}_Executive_Report.doc`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <span className="loading loading-dots loading-lg text-safety" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Configurator Box */}
      <div className="rounded-xl border border-line bg-canvas/60 p-5 shadow-sm">
        <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="flex items-center gap-2 font-Jakarta text-base font-bold text-concrete">
              <Layers className="text-safety" fontSize="small" />
              Executive Report Configurator
            </h3>
            <p className="font-Jakarta text-xs text-steel">
              Configure parameters, select operational modules, and generate an executive or comprehensive report.
            </p>
          </div>

          <button
            onClick={handleGenerate}
            disabled={generating || selectedSections.length === 0}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-safety px-5 py-2.5 font-Jakarta text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all hover:opacity-90 disabled:opacity-50 md:mt-0"
          >
            {generating ? (
              <>
                <span className="loading loading-spinner loading-xs" />
                Synthesizing Report...
              </>
            ) : (
              <>
                <AutoAwesome fontSize="small" />
                Generate Report
              </>
            )}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Timeline & Date Range */}
          <div className="rounded-xl border border-line bg-panel p-4">
            <label className="flex items-center gap-1.5 font-Jakarta text-xs font-bold uppercase tracking-wider text-steel">
              <DateRange fontSize="small" className="text-safety" />
              Reporting Period
            </label>

            {/* Presets */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[
                { id: 'full', label: 'Full Project' },
                { id: '30d', label: 'Last 30 Days' },
                { id: '90d', label: 'Last 90 Days' },
                { id: 'month', label: 'This Month' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePresetChange(p.id)}
                  className={`rounded-lg px-2.5 py-1 font-Jakarta text-[11px] font-semibold transition-colors ${
                    datePreset === p.id
                      ? 'bg-safety text-white'
                      : 'border border-line bg-canvas text-steel hover:text-concrete'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Date Inputs */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div>
                <span className="font-Jakarta text-[10px] font-semibold uppercase text-steel">From</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value)
                    setDatePreset('custom')
                  }}
                  className="input input-bordered input-sm w-full font-Jakarta text-xs text-concrete"
                />
              </div>
              <div>
                <span className="font-Jakarta text-[10px] font-semibold uppercase text-steel">To</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value)
                    setDatePreset('custom')
                  }}
                  className="input input-bordered input-sm w-full font-Jakarta text-xs text-concrete"
                />
              </div>
            </div>
          </div>

          {/* Report Depth / Format */}
          <div className="rounded-xl border border-line bg-panel p-4">
            <label className="font-Jakarta text-xs font-bold uppercase tracking-wider text-steel">
              Report Depth
            </label>

            <div className="mt-3 space-y-2">
              <label
                className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 transition-colors ${
                  reportDepth === 'summary'
                    ? 'border-safety bg-safety/5'
                    : 'border-line bg-canvas/40 hover:bg-canvas'
                }`}
              >
                <input
                  type="radio"
                  name="depth"
                  checked={reportDepth === 'summary'}
                  onChange={() => setReportDepth('summary')}
                  // eslint-disable-next-line tailwindcss/classnames-order
                  className="radio radio-warning radio-xs mt-0.5"
                />
                <div>
                  <span className="block font-Jakarta text-xs font-bold text-concrete">
                    Executive Summary
                  </span>
                  <span className="block font-Jakarta text-[11px] text-steel">
                    Concise, high-level briefing with primary KPIs, financial health, and AI verdict.
                  </span>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 transition-colors ${
                  reportDepth === 'comprehensive'
                    ? 'border-safety bg-safety/5'
                    : 'border-line bg-canvas/40 hover:bg-canvas'
                }`}
              >
                <input
                  type="radio"
                  name="depth"
                  checked={reportDepth === 'comprehensive'}
                  onChange={() => setReportDepth('comprehensive')}
                  // eslint-disable-next-line tailwindcss/classnames-order
                  className="radio radio-warning radio-xs mt-0.5"
                />
                <div>
                  <span className="block font-Jakarta text-xs font-bold text-concrete">
                    Comprehensive Dossier
                  </span>
                  <span className="block font-Jakarta text-[11px] text-steel">
                    Full operational depth: full task schedule, itemized expenditure log, and site logs.
                  </span>
                </div>
              </label>
            </div>

            <label className="mt-3 flex cursor-pointer items-center gap-2 font-Jakarta text-xs text-concrete">
              <input
                type="checkbox"
                checked={includeAiSummary}
                onChange={(e) => setIncludeAiSummary(e.target.checked)}
                // eslint-disable-next-line tailwindcss/classnames-order
                className="checkbox checkbox-warning checkbox-xs"
              />
              Include AI Executive Strategic Synthesis
            </label>
          </div>

          {/* Module Selector */}
          <div className="rounded-xl border border-line bg-panel p-4">
            <label className="font-Jakarta text-xs font-bold uppercase tracking-wider text-steel">
              Data Modules to Include
            </label>
            <div className="mt-3 space-y-1.5">
              {SECTIONS.map((sec) => (
                <label
                  key={sec.id}
                  className="flex cursor-pointer items-center gap-2 font-Jakarta text-xs text-concrete"
                >
                  <input
                    type="checkbox"
                    checked={selectedSections.includes(sec.id)}
                    onChange={() => toggleSection(sec.id)}
                    // eslint-disable-next-line tailwindcss/classnames-order
                    className="checkbox checkbox-warning checkbox-xs"
                  />
                  <span>{sec.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Generated Report Preview Area */}
      {report ? (
        <div className="space-y-4">
          {/* Action Bar */}
          <div className="flex flex-col gap-3 rounded-xl border border-line bg-panel p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle className="text-emerald-500" />
              <div>
                <p className="font-Jakarta text-sm font-bold text-concrete">
                  Report Generated Successfully
                </p>
                <p className="font-Jakarta text-xs text-steel">
                  Review the preview below or export directly to PDF or Microsoft Word.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleDownloadPDF}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-4 py-2 font-Jakarta text-xs font-bold text-concrete shadow-sm transition-colors hover:border-safety hover:text-safety"
              >
                <PictureAsPdf fontSize="small" className="text-red-500" />
                Download PDF
              </button>
              <button
                onClick={handleDownloadWord}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-4 py-2 font-Jakarta text-xs font-bold text-concrete shadow-sm transition-colors hover:border-safety hover:text-safety"
              >
                <Description fontSize="small" className="text-blue-500" />
                Download Word (.doc)
              </button>
            </div>
          </div>

          {/* Interactive Document Preview Box */}
          <div className="rounded-xl border border-line bg-panel p-6 shadow-md md:p-8">
            {/* Report Header Strip */}
            <div className="border-b-2 border-line pb-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <span className="inline-block rounded-md bg-safety/10 px-2.5 py-1 font-Jakarta text-xs font-bold uppercase tracking-wider text-safety">
                    {report.depth === 'summary' ? 'Executive Management Summary' : 'Comprehensive Project Dossier'}
                  </span>
                  <h2 className="mt-2 font-Jakarta text-2xl font-black uppercase text-concrete md:text-3xl">
                    {report.project.name}
                  </h2>
                  <p className="mt-1 font-Jakarta text-xs text-steel">
                    Location: {report.project.location || 'N/A'} · Contract Value:{' '}
                    {report.project.currency} {addCommasToMoney(report.project.contractSum || 0)}
                  </p>
                </div>
                <div className="text-left font-Jakarta text-xs text-steel md:text-right">
                  <p><strong>Timeline Scope:</strong> {report.dateRange.startDate || 'Start'} to {report.dateRange.endDate || 'Finish'}</p>
                  <p className="mt-0.5"><strong>Date Generated:</strong> {report.generatedAt}</p>
                </div>
              </div>
            </div>

            {/* KPI Metric Grid */}
            {report.sections.includes('overview') && (
              <div className="mt-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-line bg-canvas/60 p-4">
                    <span className="font-Jakarta text-[11px] font-semibold uppercase text-steel">
                      Project Progress
                    </span>
                    <p className="mt-1 font-Jakarta text-2xl font-black text-concrete">
                      {report.project.progressPercent}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-line bg-canvas/60 p-4">
                    <span className="font-Jakarta text-[11px] font-semibold uppercase text-steel">
                      Approved Budget
                    </span>
                    <p className="mt-1 font-Jakarta text-lg font-bold text-concrete">
                      {report.project.currency} {addCommasToMoney(report.budget?.total || 0)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-line bg-canvas/60 p-4">
                    <span className="font-Jakarta text-[11px] font-semibold uppercase text-steel">
                      Actual Spend
                    </span>
                    <p className="mt-1 font-Jakarta text-lg font-bold text-concrete">
                      {report.project.currency} {addCommasToMoney(report.expenditure.total || 0)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-line bg-canvas/60 p-4">
                    <span className="font-Jakarta text-[11px] font-semibold uppercase text-steel">
                      Remaining Variance
                    </span>
                    <p className="mt-1 font-Jakarta text-lg font-bold text-emerald-600 dark:text-emerald-400">
                      {report.project.currency} {addCommasToMoney((report.budget?.total || 0) - (report.expenditure.total || 0))}
                    </p>
                  </div>
                </div>

                {/* AI Briefing Box */}
                {report.aiBriefing && (
                  <div className="mt-5 rounded-xl border border-safety/30 bg-safety/5 p-4">
                    <h4 className="flex items-center gap-1.5 font-Jakarta text-xs font-bold uppercase tracking-wider text-safety">
                      <AutoAwesome fontSize="small" />
                      Executive Operational Verdict & Forward Guidance
                    </h4>
                    <div className="mt-2 whitespace-pre-line font-Jakarta text-xs leading-relaxed text-concrete">
                      {report.aiBriefing}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Financial Breakdown Table */}
            {report.sections.includes('finances') && (
              <div className="mt-8">
                <h4 className="font-Jakarta text-sm font-bold uppercase tracking-wider text-concrete">
                  Financial Performance & Allocations
                </h4>
                <div className="mt-3 overflow-x-auto rounded-xl border border-line">
                  <table className="table w-full">
                    <thead>
                      <tr className="border-b border-line bg-canvas/70 font-Jakarta text-[11px] uppercase tracking-wider text-steel">
                        <th className="p-3 text-left">Cost Code / Category</th>
                        <th className="p-3 text-right">Budget Allocation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/60">
                      {report.budget?.byCategory ? (
                        Object.entries(report.budget.byCategory).map(([cat, val]) => (
                          <tr key={cat} className="hover:bg-canvas/40">
                            <td className="p-3 font-Jakarta text-xs font-medium text-concrete">{cat}</td>
                            <td className="p-3 text-right font-Jakarta text-xs font-semibold tabular-nums text-concrete">
                              {report.project.currency} {addCommasToMoney(val)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td className="p-3 font-Jakarta text-xs text-concrete">General Construction</td>
                          <td className="p-3 text-right font-Jakarta text-xs font-semibold text-concrete">
                            {report.project.currency} {addCommasToMoney(report.budget?.total || 0)}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {report.depth === 'comprehensive' && report.expenditure.items.length > 0 && (
                  <div className="mt-4">
                    <p className="font-Jakarta text-xs font-semibold uppercase text-steel">
                      Itemized Expenditures in Scope ({report.expenditure.items.length})
                    </p>
                    <div className="mt-2 max-h-60 overflow-y-auto rounded-xl border border-line">
                      <table className="table w-full">
                        <thead>
                          <tr className="border-b border-line bg-canvas/70 font-Jakarta text-[10px] uppercase text-steel">
                            <th className="p-2.5">Date</th>
                            <th className="p-2.5">Category</th>
                            <th className="p-2.5">Description</th>
                            <th className="p-2.5 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line/60">
                          {report.expenditure.items.map((e, idx) => (
                            <tr key={idx} className="hover:bg-canvas/40">
                              <td className="p-2.5 font-Jakarta text-xs tabular-nums text-steel">
                                {new Date(e.created_at).toLocaleDateString()}
                              </td>
                              <td className="p-2.5 font-Jakarta text-xs text-concrete">{e.category || 'General'}</td>
                              <td className="p-2.5 font-Jakarta text-xs text-steel">{e.description || '—'}</td>
                              <td className="p-2.5 text-right font-Jakarta text-xs font-semibold tabular-nums text-concrete">
                                {report.project.currency} {addCommasToMoney(e.amount)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Schedule Section */}
            {report.sections.includes('schedule') && (
              <div className="mt-8">
                <h4 className="font-Jakarta text-sm font-bold uppercase tracking-wider text-concrete">
                  Schedule Execution & Milestones
                </h4>
                <div className="mt-3 overflow-x-auto rounded-xl border border-line">
                  <table className="table w-full">
                    <thead>
                      <tr className="border-b border-line bg-canvas/70 font-Jakarta text-[11px] uppercase tracking-wider text-steel">
                        <th className="p-3 text-left">Activity Name</th>
                        <th className="p-3 text-left">Classification</th>
                        <th className="p-3 text-left">Target Dates</th>
                        <th className="p-3 text-right">Completion</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/60">
                      {(report.tasks || []).slice(0, 20).map((t, idx) => (
                        <tr key={idx} className="hover:bg-canvas/40">
                          <td className="p-3 font-Jakarta text-xs font-medium text-concrete">{t.name}</td>
                          <td className="p-3 font-Jakarta text-xs text-steel">
                            {t.isMilestone ? (
                              <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-600">Milestone</span>
                            ) : (
                              'Task'
                            )}
                          </td>
                          <td className="p-3 font-Jakarta text-xs tabular-nums text-steel">
                            {t.startDate || '—'} to {t.endDate || '—'}
                          </td>
                          <td className="p-3 text-right font-Jakarta text-xs font-bold tabular-nums text-concrete">
                            {t.progressPercent || 0}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Site Deliveries */}
            {report.sections.includes('deliveries') && report.deliveries.length > 0 && (
              <div className="mt-8">
                <h4 className="font-Jakarta text-sm font-bold uppercase tracking-wider text-concrete">
                  Site Delivery & Resource Register
                </h4>
                <div className="mt-3 overflow-x-auto rounded-xl border border-line">
                  <table className="table w-full">
                    <thead>
                      <tr className="border-b border-line bg-canvas/70 font-Jakarta text-[11px] uppercase tracking-wider text-steel">
                        <th className="p-3 text-left">Material / Machinery</th>
                        <th className="p-3 text-left">Classification</th>
                        <th className="p-3 text-left">Quantity</th>
                        <th className="p-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/60">
                      {report.deliveries.map((d, idx) => (
                        <tr key={idx} className="hover:bg-canvas/40">
                          <td className="p-3 font-Jakarta text-xs font-medium capitalize text-concrete">{d.name}</td>
                          <td className="p-3 font-Jakarta text-xs text-steel">{d.group || 'Material'}</td>
                          <td className="p-3 font-Jakarta text-xs font-semibold tabular-nums text-concrete">
                            {d.quantity} {d.unit || ''}
                          </td>
                          <td className="p-3 text-right font-Jakarta text-xs text-emerald-600 dark:text-emerald-400">
                            Active on Site
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-line p-10 text-center">
          <Layers className="mx-auto text-steel/60" sx={{ fontSize: 40 }} />
          <p className="mt-2 font-Jakarta text-sm font-medium text-concrete">
            Ready to generate report
          </p>
          <p className="mt-1 font-Jakarta text-xs text-steel">
            Select your desired timeline, depth, and data modules above, then click &quot;Generate Report&quot;.
          </p>
        </div>
      )}
    </div>
  )
}
