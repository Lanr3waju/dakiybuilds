'use client'
import { useState } from 'react'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import PrintIcon from '@mui/icons-material/Print'

const STATUS = { none: 'none', pass: 'pass', flag: 'flagged', fail: 'fail' }

const STATUS_CONFIG = {
  none: { label: 'Not Checked', icon: null, color: 'text-steel/50', bg: 'bg-panel border-line' },
  pass: { label: 'Pass ✓', icon: <CheckCircleOutlineIcon fontSize="small" />, color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/30' },
  flagged: { label: 'Flagged ⚠', icon: <WarningAmberIcon fontSize="small" />, color: 'text-safety', bg: 'bg-safety/10 border-safety/30' },
  flag: { label: 'Flagged ⚠', icon: <WarningAmberIcon fontSize="small" />, color: 'text-safety', bg: 'bg-safety/10 border-safety/30' },
  fail: { label: 'Fail ✗', icon: <CancelOutlinedIcon fontSize="small" />, color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/30' },
}

export default function InspectionChecklist({ checklist = [], onUpdate, projectTitle = 'Site Inspection' }) {
  const [newItemText, setNewItemText] = useState('')
  const [newItemCategory, setNewItemCategory] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [siteDate, setSiteDate] = useState(() => new Date().toISOString().slice(0, 10))

  const categories = [...new Set(checklist.map((i) => i.category))]

  const cycleStatus = (id) => {
    const order = [STATUS.none, STATUS.pass, STATUS.flag, STATUS.fail]
    const updated = checklist.map((item) => {
      if (item.id !== id) return item
      const normalized = item.status === 'flag' ? STATUS.flag : item.status || STATUS.none
      const idx = order.indexOf(normalized)
      return { ...item, status: order[(idx + 1) % order.length] }
    })
    onUpdate(updated)
  }

  const updateNotes = (id, notes) => {
    onUpdate(checklist.map((i) => (i.id === id ? { ...i, notes } : i)))
  }

  const deleteItem = (id) => {
    onUpdate(checklist.filter((i) => i.id !== id))
  }

  const addItem = () => {
    const text = newItemText.trim()
    if (!text) return
    const newItem = {
      id: `custom_${Date.now()}`,
      category: newItemCategory || 'Custom',
      item: text,
      description: '',
      status: STATUS.none,
      notes: '',
      isCustom: true,
    }
    onUpdate([...checklist, newItem])
    setNewItemText('')
    setNewItemCategory('')
    setShowAddForm(false)
  }

  const generateWhatsAppSummary = () => {
    const isFlagged = (s) => s === STATUS.flag || s === 'flag'
    const flags = checklist.filter((i) => isFlagged(i.status) || i.status === STATUS.fail)
    const passes = checklist.filter((i) => i.status === STATUS.pass)
    const unchecked = checklist.filter((i) => !i.status || i.status === STATUS.none)

    let msg = `🏗️ *DakiyBuilds Site Inspection Report*\n`
    msg += `📋 ${projectTitle}\n`
    msg += `📅 Date: ${siteDate}\n\n`
    msg += `✅ Passed: ${passes.length} items\n`
    msg += `⚠️ Flagged / Failed: ${flags.length} items\n`
    msg += `❓ Not Checked: ${unchecked.length} items\n\n`

    if (flags.length > 0) {
      msg += `*🚨 Items Requiring Attention:*\n`
      flags.forEach((item) => {
        const statusEmoji = item.status === STATUS.fail ? '❌' : '⚠️'
        msg += `${statusEmoji} *${item.category}* — ${item.item}\n`
        if (item.notes) msg += `   Note: ${item.notes}\n`
      })
    }

    msg += `\n_Generated via DakiyBuilds.app — Free Landlord & Client Build Companion_`

    const encoded = encodeURIComponent(msg)
    window.open(`https://wa.me/?text=${encoded}`, '_blank')
  }

  const stats = {
    pass: checklist.filter((i) => i.status === STATUS.pass).length,
    flag: checklist.filter((i) => i.status === STATUS.flag || i.status === 'flag').length,
    fail: checklist.filter((i) => i.status === STATUS.fail).length,
    none: checklist.filter((i) => !i.status || i.status === STATUS.none).length,
  }
  const total = checklist.length

  return (
    <div className="space-y-4">
      {/* Stats bar */}
      <div className="grid grid-cols-4 gap-2 rounded-xl border border-line bg-panel p-3 print:hidden">
        {[
          { key: 'pass', label: 'Passed', color: 'text-emerald-500' },
          { key: 'flag', label: 'Flagged', color: 'text-safety' },
          { key: 'fail', label: 'Failed', color: 'text-red-500' },
          { key: 'none', label: 'Pending', color: 'text-steel/50' },
        ].map(({ key, label, color }) => (
          <div key={key} className="text-center">
            <div className={`text-xl font-bold font-Jakarta ${color}`}>{stats[key]}</div>
            <div className="text-xs text-steel">{label}</div>
          </div>
        ))}
      </div>

      {/* Site date */}
      <div className="flex items-center gap-3 print:hidden">
        <label className="text-sm font-medium text-steel">Site visit date:</label>
        <input
          type="date"
          value={siteDate}
          onChange={(e) => setSiteDate(e.target.value)}
          className="rounded-lg border border-line bg-panel px-3 py-1 text-sm text-concrete focus:outline-none focus:ring-2 focus:ring-safety/40"
        />
      </div>

      {/* Checklist items grouped by category */}
      {categories.map((cat) => (
        <div key={cat} className="rounded-xl border border-line bg-panel overflow-hidden">
          <div className="bg-canvas/60 px-4 py-2 border-b border-line">
            <h4 className="font-semibold font-Jakarta text-concrete text-sm uppercase tracking-wide">{cat}</h4>
          </div>
          <div className="divide-y divide-line">
            {checklist.filter((i) => i.category === cat).map((item) => {
              const cfg = STATUS_CONFIG[item.status || STATUS.none] || STATUS_CONFIG.none
              const isFlag = item.status === STATUS.flag || item.status === 'flag'
              return (
                <div key={item.id} className={`p-4 transition-colors ${item.status && item.status !== STATUS.none ? cfg.bg : ''}`}>
                  <div className="flex items-start gap-3">
                    {/* Status cycle button */}
                    <button
                      onClick={() => cycleStatus(item.id)}
                      title="Tap to cycle: Not checked → Pass → Flagged → Fail"
                      className={`mt-0.5 flex-shrink-0 rounded-lg border px-2 py-1 text-xs font-medium transition-all ${cfg.bg} ${cfg.color} print:hidden`}
                    >
                      {cfg.label}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <span className={`font-medium text-sm ${item.status === STATUS.fail ? 'text-red-400' : isFlag ? 'text-safety' : 'text-concrete'}`}>
                          {item.item}
                        </span>
                        {item.isCustom && (
                          <button onClick={() => deleteItem(item.id)} className="text-steel/40 hover:text-red-400 transition-colors print:hidden flex-shrink-0">
                            <DeleteOutlineIcon fontSize="small" />
                          </button>
                        )}
                      </div>
                      {item.description && (
                        <p className="text-xs text-steel mt-0.5">{item.description}</p>
                      )}
                      {/* Notes input */}
                      <input
                        type="text"
                        placeholder="Add a site note… (optional)"
                        value={item.notes || ''}
                        onChange={(e) => updateNotes(item.id, e.target.value)}
                        className="mt-2 w-full rounded-lg border border-line bg-canvas/50 px-3 py-1.5 text-xs text-concrete placeholder-steel/40 focus:outline-none focus:ring-1 focus:ring-safety/40 print:hidden"
                      />
                      {/* Print-only notes */}
                      {item.notes && <p className="hidden print:block text-xs text-steel mt-1 italic">Note: {item.notes}</p>}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}

      {/* Add custom item */}
      <div className="print:hidden">
        {!showAddForm ? (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 text-sm text-safety hover:text-safety/80 transition-colors font-medium"
          >
            <AddCircleOutlineIcon fontSize="small" />
            Add custom checklist item
          </button>
        ) : (
          <div className="rounded-xl border border-safety/30 bg-panel p-4 space-y-3">
            <input
              type="text"
              placeholder="Item description (e.g. 'Check DPC layer is properly laid')"
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-concrete placeholder-steel/40 focus:outline-none focus:ring-2 focus:ring-safety/40"
              onKeyDown={(e) => e.key === 'Enter' && addItem()}
              autoFocus
            />
            <input
              type="text"
              placeholder="Category (e.g. 'Foundation', 'Roofing') — optional"
              value={newItemCategory}
              onChange={(e) => setNewItemCategory(e.target.value)}
              className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-concrete placeholder-steel/40 focus:outline-none focus:ring-2 focus:ring-safety/40"
            />
            <div className="flex gap-2">
              <button onClick={addItem} className="rounded-lg bg-safety px-4 py-2 text-sm font-medium text-canvas hover:bg-safety/90 transition-colors">
                Add Item
              </button>
              <button onClick={() => setShowAddForm(false)} className="rounded-lg border border-line px-4 py-2 text-sm text-steel hover:text-concrete transition-colors">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Export actions */}
      <div className="flex flex-wrap gap-3 pt-2 print:hidden">
        <button
          onClick={generateWhatsAppSummary}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors shadow-sm"
        >
          <WhatsAppIcon fontSize="small" />
          Share via WhatsApp
        </button>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-xl border border-line bg-panel px-4 py-2.5 text-sm font-semibold text-concrete hover:bg-canvas transition-colors"
        >
          <PrintIcon fontSize="small" />
          Print / Save PDF
        </button>
      </div>

      {/* Print header (hidden on screen) */}
      <div className="hidden print:block mb-6">
        <h1 className="text-2xl font-bold">{projectTitle} — Site Inspection Report</h1>
        <p className="text-sm text-gray-500">Date: {siteDate} | Total items: {total} | Pass: {stats.pass} | Flagged: {stats.flag} | Fail: {stats.fail}</p>
        <hr className="mt-3" />
      </div>
    </div>
  )
}
