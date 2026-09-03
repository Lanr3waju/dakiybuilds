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

  // Strip markdown symbols from AI-generated text before rendering in PDF
  const stripMarkdown = (text) => {
    if (!text) return ''
    return text
      .replace(/#{1,6}\s*/g, '')      // headings
      .replace(/\*\*(.+?)\*\*/g, '$1') // bold
      .replace(/\*(.+?)\*/g, '$1')     // italic
      .replace(/__(.+?)__/g, '$1')     // bold alt
      .replace(/_(.+?)_/g, '$1')       // italic alt
      .replace(/`(.+?)`/g, '$1')       // inline code
      .replace(/^\s*[-*+]\s+/gm, '• ') // bullet lists → bullet char
      .replace(/\n{3,}/g, '\n\n')      // collapse excess newlines
      .trim()
  }

  // App brand colour palette (mirrors dakiy DaisyUI theme)
  const BRAND = {
    navy:       [18,  59,  98],   // #123b62 — primary dark
    navyDark:   [14,  42,  71],   // #0e2a47 — banner bg
    orange:     [199, 81,  12],   // #c7510c — safety accent
    orangeLight:[255, 106, 19],   // #ff6a13 — dark-mode safety
    slate:      [30,  41,  59],   // #1e293b — table head alt
    steel:      [100, 116, 139],  // #64748b — muted text
    canvas:     [245, 247, 250],  // #f5f7fa — alternating row bg
    white:      [255, 255, 255],
    text:       [22,  41,  68],   // #162944 — body text
    rule:       [215, 222, 231],  // #d7dee7 — divider
  }

  // Export to PDF
  const handleDownloadPDF = async () => {
    if (!report) return

    const doc = new jsPDF({ unit: 'mm', format: 'a4' })
    const PW = 210  // page width mm
    const ML = 14   // left margin
    const MR = 14   // right margin
    const TW = PW - ML - MR  // text width
    const currency = report.project.currency || 'USD'
    let currentY = 0

    // ── Helper: section heading ──────────────────────────────────
    const sectionHeading = (num, title, y) => {
      // Orange left accent bar
      doc.setFillColor(...BRAND.orange)
      doc.rect(ML, y, 2.5, 6, 'F')
      doc.setTextColor(...BRAND.navy)
      doc.setFontSize(12)
      doc.setFont('times', 'bold')
      doc.text(`${num}. ${title}`, ML + 5, y + 4.5)
      // Thin rule under heading
      doc.setDrawColor(...BRAND.rule)
      doc.setLineWidth(0.3)
      doc.line(ML, y + 7, PW - MR, y + 7)
      return y + 12
    }

    // ── Shared autoTable theme ────────────────────────────────────
    const tableDefaults = (headFill = BRAND.navy) => ({
      styles: {
        font: 'times',
        fontSize: 8.5,
        cellPadding: 2.8,
        textColor: BRAND.text,
        lineColor: BRAND.rule,
        lineWidth: 0.25,
      },
      headStyles: {
        fillColor: headFill,
        textColor: BRAND.white,
        fontStyle: 'bold',
        fontSize: 8.5,
      },
      alternateRowStyles: { fillColor: BRAND.canvas },
      tableLineColor: BRAND.rule,
      tableLineWidth: 0.3,
    })

    // ── Load logo as base64 ───────────────────────────────────────
    let logoDataUrl = null
    try {
      const resp = await fetch('/logo.png')
      const blob = await resp.blob()
      logoDataUrl = await new Promise((res) => {
        const reader = new FileReader()
        reader.onloadend = () => res(reader.result)
        reader.readAsDataURL(blob)
      })
    } catch {
      // Logo load failed — proceed without it
    }

    // ══════════════════════════════════════════════════════════════
    // HEADER BANNER
    // ══════════════════════════════════════════════════════════════
    const BANNER_H = 32

    // Dark navy gradient-like banner (two overlapping rects for depth)
    doc.setFillColor(...BRAND.navyDark)
    doc.rect(0, 0, PW, BANNER_H, 'F')
    doc.setFillColor(...BRAND.navy)
    doc.rect(0, BANNER_H - 6, PW, 6, 'F')

    // Orange accent strip at very bottom of banner
    doc.setFillColor(...BRAND.orange)
    doc.rect(0, BANNER_H, PW, 1.5, 'F')

    // Logo (top-right of banner)
    if (logoDataUrl) {
      try {
        doc.addImage(logoDataUrl, 'PNG', PW - 44, 4, 30, 14)
      } catch { /* ignore */ }
    }

    // Report title
    doc.setTextColor(...BRAND.white)
    doc.setFontSize(15)
    doc.setFont('times', 'bold')
    doc.text('Executive Project Report', ML, 13)

    // Sub-line: company brand name
    doc.setFontSize(8)
    doc.setFont('times', 'normal')
    doc.setTextColor(199, 200, 210)
    doc.text('DAKIYBUILDS  ·  Project Intelligence Platform', ML, 19)

    // Project name + meta on second line
    doc.setFontSize(8)
    doc.setTextColor(220, 225, 235)
    const metaLine = [
      `Project: ${report.project.name || 'Unnamed'}`,
      `Generated: ${report.generatedAt}`,
      `Scope: ${report.dateRange.startDate || 'Project Start'} — ${report.dateRange.endDate || 'Project Finish'}`,
    ].join('   |   ')
    doc.text(metaLine, ML, 26)

    currentY = BANNER_H + 10

    // ══════════════════════════════════════════════════════════════
    // SECTION 1 — Executive Overview
    // ══════════════════════════════════════════════════════════════
    if (report.sections.includes('overview')) {
      currentY = sectionHeading(1, 'Executive Project Overview', currentY)

      const totalBudget = report.budget?.total || 0
      const totalSpent  = report.expenditure?.total || 0
      const remaining   = totalBudget - totalSpent
      const burnPct     = totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : '—'

      const overviewTable = autoTable(doc, {
        startY: currentY,
        head: [['Field', 'Value', 'Field', 'Value']],
        body: [
          ['Project Name',     report.project.name || '—',              'Location',      report.project.location || '—'],
          ['Contract Sum',     `${currency} ${addCommasToMoney(report.project.contractSum || 0)}`, 'Approved Budget', `${currency} ${addCommasToMoney(totalBudget)}`],
          ['Total Expenditure',`${currency} ${addCommasToMoney(totalSpent)}`,   'Remaining Balance', `${currency} ${addCommasToMoney(remaining)}`],
          ['Budget Burn',      `${burnPct}%`,                           'Progress',      `${report.project.progressPercent || 0}%`],
        ],
        ...tableDefaults(),
        columnStyles: {
          0: { fontStyle: 'bold', cellWidth: 42, fillColor: BRAND.canvas },
          2: { fontStyle: 'bold', cellWidth: 42, fillColor: BRAND.canvas },
        },
        showHead: false, // key-value style — no header row
      })

      currentY = (overviewTable?.finalY ?? doc.lastAutoTable?.finalY ?? currentY) + 8

      // AI Executive Briefing
      if (report.aiBriefing) {
        // Box background
        doc.setFillColor(254, 247, 241) // warm tinted bg
        doc.setDrawColor(...BRAND.orange)
        doc.setLineWidth(0.4)
        doc.roundedRect(ML, currentY, TW, 8, 1.5, 1.5, 'FD')

        doc.setTextColor(...BRAND.orange)
        doc.setFontSize(9)
        doc.setFont('times', 'bold')
        doc.text('AI Executive Briefing & Operational Assessment', ML + 3, currentY + 5.5)
        currentY += 11

        const cleaned = stripMarkdown(report.aiBriefing)
        doc.setFontSize(8.5)
        doc.setFont('times', 'normal')
        doc.setTextColor(...BRAND.text)
        const splitBriefing = doc.splitTextToSize(cleaned, TW)

        // Check if briefing fits — if not, add page
        if (currentY + splitBriefing.length * 4.5 > 275) {
          doc.addPage()
          currentY = 20
        }

        // Light box around text
        doc.setFillColor(254, 250, 246)
        doc.setDrawColor(...BRAND.rule)
        doc.setLineWidth(0.25)
        const briefH = splitBriefing.length * 4.5 + 6
        doc.roundedRect(ML, currentY, TW, briefH, 1, 1, 'FD')
        doc.text(splitBriefing, ML + 3, currentY + 5)
        currentY += briefH + 10
      }
    }

    // ══════════════════════════════════════════════════════════════
    // SECTION 2 — Financial Performance
    // ══════════════════════════════════════════════════════════════
    if (report.sections.includes('finances')) {
      if (currentY > 240) { doc.addPage(); currentY = 20 }
      currentY = sectionHeading(2, 'Financial & Budget Performance', currentY)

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
        ...tableDefaults(BRAND.slate),
      })

      currentY = (budgetTable?.finalY ?? doc.lastAutoTable?.finalY ?? currentY) + 6

      if (report.depth === 'comprehensive' && report.expenditure.items.length > 0) {
        if (currentY > 230) { doc.addPage(); currentY = 20 }

        doc.setFont('times', 'bold')
        doc.setFontSize(9.5)
        doc.setTextColor(...BRAND.slate)
        doc.text('Itemized Expenditures Log', ML, currentY)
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
          ...tableDefaults(BRAND.slate),
          columnStyles: { 4: { halign: 'right', fontStyle: 'bold' } },
        })

        currentY = (expTable?.finalY ?? doc.lastAutoTable?.finalY ?? currentY) + 8
      }
    }

    // ══════════════════════════════════════════════════════════════
    // SECTION 3 — Schedule
    // ══════════════════════════════════════════════════════════════
    if (report.sections.includes('schedule')) {
      if (currentY > 240) { doc.addPage(); currentY = 20 }
      currentY = sectionHeading(3, 'Schedule Execution & Milestone Health', currentY)

      const taskRows = (report.tasks || []).slice(0, 25).map((t) => [
        t.name,
        t.isMilestone ? '◆ Milestone' : 'Task',
        t.startDate || '—',
        t.endDate || '—',
        `${t.progressPercent || 0}%`,
      ])

      const scheduleTable = autoTable(doc, {
        startY: currentY,
        head: [['Activity / Task Name', 'Type', 'Start', 'Target Finish', 'Progress']],
        body: taskRows.length > 0 ? taskRows : [['No tasks in this date range', '—', '—', '—', '—']],
        ...tableDefaults(),
        columnStyles: {
          4: { halign: 'center', fontStyle: 'bold' },
          1: { halign: 'center' },
        },
      })

      currentY = (scheduleTable?.finalY ?? doc.lastAutoTable?.finalY ?? currentY) + 8
    }

    // ══════════════════════════════════════════════════════════════
    // SECTION 4 — Site Deliveries
    // ══════════════════════════════════════════════════════════════
    if (report.sections.includes('deliveries') && report.deliveries.length > 0) {
      if (currentY > 240) { doc.addPage(); currentY = 20 }
      currentY = sectionHeading(4, 'Site Delivery & Active Resources Register', currentY)

      const deliveryRows = report.deliveries.map((d) => [
        d.name,
        d.group || 'Material',
        `${d.quantity} ${d.unit || ''}`.trim(),
        'Active on Site',
      ])

      const deliveryTable = autoTable(doc, {
        startY: currentY,
        head: [['Material / Equipment Item', 'Classification', 'Qty Delivered', 'Site Status']],
        body: deliveryRows,
        ...tableDefaults(BRAND.slate),
        columnStyles: { 3: { textColor: [21, 128, 61], fontStyle: 'bold' } }, // emerald for status
      })

      currentY = (deliveryTable?.finalY ?? doc.lastAutoTable?.finalY ?? currentY) + 8
    }

    // ══════════════════════════════════════════════════════════════
    // SECTION 5 — Daily Site Logs
    // ══════════════════════════════════════════════════════════════
    if (report.sections.includes('logs') && report.logs.length > 0) {
      if (currentY > 240) { doc.addPage(); currentY = 20 }
      currentY = sectionHeading(5, 'Daily Field & Incident Logs', currentY)

      const logRows = report.logs.slice(0, 20).map((l) => [
        new Date(l.created_at).toLocaleDateString(),
        l.title || 'Daily Log',
        l.note || '—',
      ])

      autoTable(doc, {
        startY: currentY,
        head: [['Date', 'Log Title', 'Operations Note']],
        body: logRows,
        ...tableDefaults(),
        columnStyles: { 2: { cellWidth: 'auto' } },
      })
    }

    // ══════════════════════════════════════════════════════════════
    // FOOTER — page numbers on every page
    // ══════════════════════════════════════════════════════════════
    const pageCount = doc.internal.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i)

      // Footer rule
      doc.setDrawColor(...BRAND.rule)
      doc.setLineWidth(0.3)
      doc.line(ML, 284, PW - MR, 284)

      // Left: brand
      doc.setFontSize(7.5)
      doc.setFont('times', 'normal')
      doc.setTextColor(...BRAND.steel)
      doc.text('DakiyBuilds Project Intelligence  ·  Confidential', ML, 289)

      // Right: page number
      doc.text(`Page ${i} of ${pageCount}`, PW - MR, 289, { align: 'right' })

      // Orange dot accent on footer left
      doc.setFillColor(...BRAND.orange)
      doc.circle(ML - 4, 288.5, 0.9, 'F')
    }

    const safeName = (report.project.name || 'Project').replace(/[^a-z0-9]/gi, '_')
    doc.save(`${safeName}_Executive_Report.pdf`)
  }


  // Export to Word (.doc formatted document)
  const handleDownloadWord = () => {
    if (!report) return

    const currency = report.project.currency || 'USD'
    const safeName = (report.project.name || 'Project').replace(/[^a-z0-9]/gi, '_')
    const cleanedBriefing = stripMarkdown(report.aiBriefing)

    let htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset="utf-8">
        <title>${report.project.name} - Executive Report</title>
        <style>
          body { font-family: 'Cambria', 'Georgia', serif; color: #162944; line-height: 1.5; margin: 30px; }
          h1 { color: #123b62; font-size: 22pt; border-bottom: 3px solid #c7510c; padding-bottom: 6px; }
          h2 { color: #123b62; font-size: 15pt; margin-top: 24px; border-bottom: 1px solid #d7dee7; padding-bottom: 4px; }
          h3 { color: #c7510c; font-size: 12pt; margin-top: 14px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 20px; font-family: 'Cambria', 'Georgia', serif; }
          th { background-color: #123b62; color: #ffffff; padding: 8px 10px; font-size: 10pt; text-align: left; }
          td { border: 1px solid #d7dee7; padding: 6px 10px; font-size: 9.5pt; }
          .meta { font-size: 10pt; color: #526176; margin-bottom: 20px; }
          .badge { font-weight: bold; color: #c7510c; }
          .kpi-table th { background-color: #f2efe7; color: #123b62; border: 1px solid #d7dee7; }
          .kpi-table td { font-weight: bold; text-align: center; }
          .briefing { background-color: #faf8f2; border-left: 4px solid #c7510c; padding: 12px; margin: 15px 0; font-size: 10pt; line-height: 1.6; }
        </style>
      </head>
      <body>
        <div style="background-color: #0e2a47; color: white; padding: 14px 20px; margin: -30px -30px 20px -30px; border-bottom: 3px solid #c7510c;">
          <h1 style="color: white; border: none; margin: 0; font-size: 18pt;">DAKIYBUILDS EXECUTIVE REPORT</h1>
          <p style="color: #cbd5e1; font-size: 9pt; margin: 4px 0 0 0;">Project Intelligence Platform · ${report.generatedAt}</p>
        </div>
        <h1>${report.project.name}</h1>
        <div class="meta">
          <strong>Document:</strong> ${report.depth === 'summary' ? 'Executive Management Summary' : 'Comprehensive Project Dossier'}<br/>
          <strong>Date Range:</strong> ${report.dateRange.startDate || 'Start'} to ${report.dateRange.endDate || 'Finish'}<br/>
          <strong>Generated:</strong> ${report.generatedAt}<br/>
          <strong>Location:</strong> ${report.project.location || 'N/A'} | <strong>Contract Value:</strong> ${currency} ${addCommasToMoney(report.project.contractSum || 0)}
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

      if (cleanedBriefing) {
        htmlContent += `
          <div class="briefing">
            <h3>AI Operational Verdict & Executive Insights</h3>
            <p>${cleanedBriefing.replace(/\n/g, '<br/>')}</p>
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
                  `<tr><td>${new Date(e.created_at).toLocaleDateString()}</td><td>${e.category || 'General'}</td><td>${e.description || '—'}</td><td>${e.beneficiary || '—'}</td><td>${currency} ${addCommasToMoney(e.amount)}</td></tr>`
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
                `<tr><td>${t.name}</td><td>${t.isMilestone ? 'Milestone' : 'Task'}</td><td>${t.startDate || '—'}</td><td>${t.endDate || '—'}</td><td>${t.progressPercent || 0}%</td></tr>`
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
                `<tr><td>${d.name}</td><td>${d.group || 'Material'}</td><td>${d.quantity} ${d.unit || ''}</td><td>Active on Site</td></tr>`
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
                `<tr><td>${new Date(l.created_at).toLocaleDateString()}</td><td>${l.title || 'Log'}</td><td>${l.note || '—'}</td></tr>`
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
                <div className="flex items-start gap-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo.png"
                    alt="DakiyBuilds Logo"
                    className="h-10 w-auto object-contain"
                  />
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
                      {stripMarkdown(report.aiBriefing)}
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
