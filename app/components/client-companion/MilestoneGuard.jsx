'use client'

import { useState } from 'react'
import {
  AddRounded,
  DeleteOutlineRounded,
  WarningRounded,
} from '@mui/icons-material'

export default function MilestoneGuard({
  milestones = [],
  setMilestones,
  variations = [],
  setVariations,
  currency = '₦',
  targetBudget = 0,
}) {
  const [showAddModal, setShowAddModal] = useState(false)
  const [showVariationModal, setShowVariationModal] = useState(false)

  // New Milestone Form State
  const [newMilestone, setNewMilestone] = useState({
    name: '',
    stage: 'Foundation & Substructure',
    percent: 20,
    amount: '',
    deliverables: '',
    verification: '',
    status: 'pending',
  })

  // New Variation Form State
  const [newVariation, setNewVariation] = useState({
    title: '',
    description: '',
    amount: '',
    status: 'pending', // pending | approved | rejected
    requestedDate: new Date().toISOString().slice(0, 10),
  })

  const totalCommitted = milestones.reduce((sum, m) => sum + (parseFloat(m.amount) || 0), 0)
  const totalApproved = milestones
    .filter((m) => m.status === 'approved')
    .reduce((sum, m) => sum + (parseFloat(m.amount) || 0), 0)
  const totalPending = totalCommitted - totalApproved

  const totalVariationsApproved = variations
    .filter((v) => v.status === 'approved')
    .reduce((sum, v) => sum + (parseFloat(v.amount) || 0), 0)

  // Check front-loading warning: if first milestone (or mobilization) > 25%
  const firstMilestonePercent = milestones[0]?.percent || 0
  const isFrontLoaded = firstMilestonePercent > 25

  const updateMilestoneStatus = (id, newStatus) => {
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: newStatus } : m))
    )
  }

  const deleteMilestone = (id) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id))
  }

  const handleAddMilestone = (e) => {
    e.preventDefault()
    if (!newMilestone.name.trim()) return

    const parsedAmount =
      parseFloat(newMilestone.amount) ||
      (parseFloat(targetBudget) * (parseFloat(newMilestone.percent) || 0)) / 100 ||
      0

    const item = {
      ...newMilestone,
      id: `m_${Date.now()}`,
      amount: parsedAmount,
    }

    setMilestones((prev) => [...prev, item])
    setNewMilestone({
      name: '',
      stage: 'Foundation & Substructure',
      percent: 20,
      amount: '',
      deliverables: '',
      verification: '',
      status: 'pending',
    })
    setShowAddModal(false)
  }

  const handleAddVariation = (e) => {
    e.preventDefault()
    if (!newVariation.title.trim()) return

    const item = {
      ...newVariation,
      id: `v_${Date.now()}`,
      amount: parseFloat(newVariation.amount) || 0,
    }

    setVariations((prev) => [...prev, item])
    setNewVariation({
      title: '',
      description: '',
      amount: '',
      status: 'pending',
      requestedDate: new Date().toISOString().slice(0, 10),
    })
    setShowVariationModal(false)
  }

  const updateVariationStatus = (id, newStatus) => {
    setVariations((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v))
    )
  }

  const deleteVariation = (id) => {
    setVariations((prev) => prev.filter((v) => v.id !== id))
  }

  return (
    <div className="space-y-6">
      {/* Front-Loading Protection Summary */}
      <div className="rounded-2xl border border-line bg-panel p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-line pb-5">
          <div>
            <span className="font-Roboto text-xs font-bold uppercase tracking-wider text-chalk">
              Milestone Payment Guard
            </span>
            <h2 className="font-Jakarta text-lg sm:text-xl font-bold text-concrete">
              Contractor Quotes & Milestone Disbursement Lock
            </h2>
            <p className="font-Roboto text-xs text-steel mt-0.5 max-w-2xl">
              Never pay contractors on calendar dates or upfront promises. Tie every single payment strictly to physically inspected site deliverables.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 self-start rounded-xl bg-chalk px-4 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-black shadow-md hover:bg-chalk/90 transition-all shrink-0"
          >
            <AddRounded fontSize="small" />
            <span>Add Milestone</span>
          </button>
        </div>

        {/* Stats Row */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-line/60 bg-canvas/60 p-3.5">
            <span className="font-Roboto text-[11px] font-semibold text-steel uppercase">Total Milestone Budget</span>
            <p className="font-Jakarta text-base sm:text-lg font-black text-concrete mt-0.5">
              {currency} {totalCommitted.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
            <span className="font-Roboto text-[11px] font-semibold text-emerald-400 uppercase">Released to Date</span>
            <p className="font-Jakarta text-base sm:text-lg font-black text-emerald-400 mt-0.5">
              {currency} {totalApproved.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
            <span className="font-Roboto text-[11px] font-semibold text-amber-400 uppercase">Locked in Reserve</span>
            <p className="font-Jakarta text-base sm:text-lg font-black text-amber-400 mt-0.5">
              {currency} {totalPending.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-3.5">
            <span className="font-Roboto text-[11px] font-semibold text-purple-400 uppercase">Approved Variations</span>
            <p className="font-Jakarta text-base sm:text-lg font-black text-purple-400 mt-0.5">
              + {currency} {totalVariationsApproved.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Front-Loading Rule Warning */}
        {isFrontLoaded && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs font-Roboto text-amber-300">
            <WarningRounded fontSize="small" className="mt-0.5 shrink-0 text-amber-400" />
            <div>
              <span className="font-bold uppercase tracking-wider">Warning: Front-Loaded Payment Risk</span>
              <p className="mt-0.5 text-steel leading-relaxed">
                Your first mobilization milestone is {firstMilestonePercent}%. In residential construction, paying more than 15-20% upfront transfers all leverage to the contractor before structural value is created on site. Consider breaking mobilization into delivery batches.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Milestones Table / Cards */}
      <div className="rounded-2xl border border-line bg-panel p-5 sm:p-7 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-Jakarta text-base font-bold text-concrete uppercase tracking-wide">
            Defined Payment Milestones ({milestones.length})
          </h3>
          <span className="text-[11px] font-Roboto text-steel">
            Release funds only when verification evidence is confirmed
          </span>
        </div>

        <div className="space-y-3">
          {milestones.map((m, idx) => {
            const isApproved = m.status === 'approved'
            const isReady = m.status === 'ready_for_inspection'

            return (
              <div
                key={m.id}
                className={`flex flex-col gap-3 rounded-xl border p-4 transition-all sm:flex-row sm:items-center sm:justify-between ${
                  isApproved
                    ? 'border-emerald-500/40 bg-emerald-500/5'
                    : isReady
                    ? 'border-chalk/40 bg-chalk/5'
                    : 'border-line bg-canvas'
                }`}
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-Jakarta text-xs font-bold text-steel">
                      #{idx + 1}
                    </span>
                    <h4 className="font-Jakarta text-sm font-bold text-concrete">
                      {m.name}
                    </h4>
                    <span className="rounded-full bg-panel border border-line px-2 py-0.5 font-Roboto text-[10px] font-medium text-steel">
                      {m.stage}
                    </span>
                  </div>

                  <p className="font-Roboto text-xs text-steel leading-relaxed">
                    <strong className="text-concrete">Deliverables:</strong> {m.deliverables}
                  </p>
                  <p className="font-Roboto text-xs text-chalk">
                    <strong>Proof required:</strong> {m.verification}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-col sm:items-end border-t border-line/60 pt-3 sm:border-t-0 sm:pt-0">
                  <div className="text-right">
                    <span className="font-Jakarta text-sm sm:text-base font-bold text-concrete">
                      {currency} {parseFloat(m.amount).toLocaleString()}
                    </span>
                    <span className="block font-Roboto text-[10px] text-steel">
                      {m.percent}% of quote
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={m.status}
                      onChange={(e) => updateMilestoneStatus(m.id, e.target.value)}
                      className={`rounded-lg border px-2.5 py-1 font-Roboto text-xs font-semibold focus:outline-none ${
                        isApproved
                          ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-400'
                          : isReady
                          ? 'border-chalk/50 bg-chalk/20 text-chalk'
                          : 'border-line bg-canvas text-steel'
                      }`}
                    >
                      <option value="pending">🔒 Locked (Pending)</option>
                      <option value="ready_for_inspection">🔍 Ready for Inspection</option>
                      <option value="approved">✅ Approved & Released</option>
                    </select>

                    <button
                      onClick={() => deleteMilestone(m.id)}
                      className="p-1 text-steel hover:text-red-400 transition-colors"
                      title="Remove milestone"
                    >
                      <DeleteOutlineRounded fontSize="small" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Contractor Scope Variations & Extra Charges Register */}
      <div className="rounded-2xl border border-line bg-panel p-5 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="font-Jakarta text-base font-bold text-concrete uppercase tracking-wide">
              Contractor Variation & Extra Work Claims ({variations.length})
            </h3>
            <p className="font-Roboto text-xs text-steel">
              Never accept surprise charges at project end. Log and approve or reject every extra quote upfront.
            </p>
          </div>

          <button
            onClick={() => setShowVariationModal(true)}
            className="inline-flex items-center gap-1 self-start rounded-xl border border-line bg-canvas px-3.5 py-2 font-Roboto text-xs font-semibold text-concrete hover:border-chalk hover:text-chalk transition-colors"
          >
            <AddRounded fontSize="small" />
            <span>Log Extra Claim</span>
          </button>
        </div>

        {variations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line p-6 text-center text-xs font-Roboto text-steel">
            No unexpected contractor variations logged. That keeps your project strictly on budget!
          </div>
        ) : (
          <div className="space-y-2.5">
            {variations.map((v) => (
              <div
                key={v.id}
                className="flex flex-col gap-2 rounded-xl border border-line bg-canvas p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-Jakarta text-xs font-bold text-concrete">{v.title}</span>
                    <span className="text-[10px] text-steel">Requested: {v.requestedDate}</span>
                  </div>
                  <p className="font-Roboto text-xs text-steel mt-0.5">{v.description}</p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span className="font-Jakarta text-xs font-bold text-concrete">
                    + {currency} {parseFloat(v.amount).toLocaleString()}
                  </span>

                  <select
                    value={v.status}
                    onChange={(e) => updateVariationStatus(v.id, e.target.value)}
                    className="rounded-lg border border-line bg-panel px-2 py-1 font-Roboto text-xs text-concrete"
                  >
                    <option value="pending">Pending Review</option>
                    <option value="approved">Approved (+ Added to Budget)</option>
                    <option value="rejected">Rejected (Contractor Absorbs)</option>
                  </select>

                  <button
                    onClick={() => deleteVariation(v.id)}
                    className="p-1 text-steel hover:text-red-400 transition-colors"
                  >
                    <DeleteOutlineRounded fontSize="small" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Milestone Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-line bg-panel p-6 shadow-2xl">
            <h3 className="font-Jakarta text-base font-bold text-concrete uppercase tracking-wide">
              Add Contractor Milestone
            </h3>
            <form onSubmit={handleAddMilestone} className="mt-4 space-y-3.5">
              <div>
                <label className="block font-Roboto text-xs font-semibold text-steel uppercase mb-1">
                  Milestone Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ground Floor Slab Pour Complete"
                  value={newMilestone.name}
                  onChange={(e) => setNewMilestone({ ...newMilestone, name: e.target.value })}
                  className="w-full rounded-xl border border-line bg-canvas p-2.5 font-Roboto text-xs text-concrete focus:border-chalk focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-Roboto text-xs font-semibold text-steel uppercase mb-1">
                    % of Total Quote
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={newMilestone.percent}
                    onChange={(e) => setNewMilestone({ ...newMilestone, percent: e.target.value })}
                    className="w-full rounded-xl border border-line bg-canvas p-2.5 font-Roboto text-xs text-concrete focus:border-chalk focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-Roboto text-xs font-semibold text-steel uppercase mb-1">
                    Agreed Amount ({currency})
                  </label>
                  <input
                    type="number"
                    placeholder="Auto or manual"
                    value={newMilestone.amount}
                    onChange={(e) => setNewMilestone({ ...newMilestone, amount: e.target.value })}
                    className="w-full rounded-xl border border-line bg-canvas p-2.5 font-Roboto text-xs text-concrete focus:border-chalk focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-Roboto text-xs font-semibold text-steel uppercase mb-1">
                  Physical Deliverables Expected
                </label>
                <input
                  type="text"
                  placeholder="What must be finished on the actual site?"
                  value={newMilestone.deliverables}
                  onChange={(e) => setNewMilestone({ ...newMilestone, deliverables: e.target.value })}
                  className="w-full rounded-xl border border-line bg-canvas p-2.5 font-Roboto text-xs text-concrete focus:border-chalk focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-Roboto text-xs font-semibold text-steel uppercase mb-1">
                  Verification Required Before Release
                </label>
                <input
                  type="text"
                  placeholder="e.g. Video proof of rebar cover blocks + engineer signoff"
                  value={newMilestone.verification}
                  onChange={(e) => setNewMilestone({ ...newMilestone, verification: e.target.value })}
                  className="w-full rounded-xl border border-line bg-canvas p-2.5 font-Roboto text-xs text-concrete focus:border-chalk focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-line px-4 py-2 font-Roboto text-xs text-steel hover:text-concrete"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-chalk px-4 py-2 font-Roboto text-xs font-bold uppercase text-black hover:bg-chalk/90"
                >
                  Save Milestone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Variation Modal */}
      {showVariationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-line bg-panel p-6 shadow-2xl">
            <h3 className="font-Jakarta text-base font-bold text-concrete uppercase tracking-wide">
              Log Contractor Variation / Extra Claim
            </h3>
            <form onSubmit={handleAddVariation} className="mt-4 space-y-3.5">
              <div>
                <label className="block font-Roboto text-xs font-semibold text-steel uppercase mb-1">
                  Variation Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Additional soil backfilling / foundation deepening"
                  value={newVariation.title}
                  onChange={(e) => setNewVariation({ ...newVariation, title: e.target.value })}
                  className="w-full rounded-xl border border-line bg-canvas p-2.5 font-Roboto text-xs text-concrete focus:border-chalk focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-Roboto text-xs font-semibold text-steel uppercase mb-1">
                  Proposed Extra Cost ({currency})
                </label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 2500"
                  value={newVariation.amount}
                  onChange={(e) => setNewVariation({ ...newVariation, amount: e.target.value })}
                  className="w-full rounded-xl border border-line bg-canvas p-2.5 font-Roboto text-xs text-concrete focus:border-chalk focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-Roboto text-xs font-semibold text-steel uppercase mb-1">
                  Reason / Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Why is this requested? Was it unforeseen soil conditions or client design change?"
                  value={newVariation.description}
                  onChange={(e) => setNewVariation({ ...newVariation, description: e.target.value })}
                  className="w-full rounded-xl border border-line bg-canvas p-2.5 font-Roboto text-xs text-concrete focus:border-chalk focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={() => setShowVariationModal(false)}
                  className="rounded-xl border border-line px-4 py-2 font-Roboto text-xs text-steel hover:text-concrete"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-chalk px-4 py-2 font-Roboto text-xs font-bold uppercase text-black hover:bg-chalk/90"
                >
                  Log Claim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
