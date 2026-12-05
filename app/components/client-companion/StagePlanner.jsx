'use client'

import { useState } from 'react'
import {
  CheckCircleRounded,
  RadioButtonUncheckedRounded,
  WarningAmberRounded,
  InfoOutlined,
  AddCircleOutlineRounded,
  DeleteOutlineRounded,
  TimerRounded,
  AccountBalanceWalletRounded,
} from '@mui/icons-material'

export default function StagePlanner({ stages, setStages }) {
  const [activeStageId, setActiveStageId] = useState(stages[0]?.id || '')
  const [newChecklistText, setNewChecklistText] = useState('')

  const activeStage = stages.find((s) => s.id === activeStageId) || stages[0]

  const toggleCheckpoint = (stageId, checkpointId) => {
    setStages((prev) =>
      prev.map((stage) => {
        if (stage.id !== stageId) return stage
        return {
          ...stage,
          checkpoints: stage.checkpoints.map((cp) =>
            cp.id === checkpointId ? { ...cp, done: !cp.done } : cp
          ),
        }
      })
    )
  }

  const addCustomCheckpoint = (stageId) => {
    if (!newChecklistText.trim()) return
    const newCp = {
      id: `custom_${Date.now()}`,
      text: newChecklistText.trim(),
      done: false,
      isCustom: true,
    }
    setStages((prev) =>
      prev.map((stage) => {
        if (stage.id !== stageId) return stage
        return {
          ...stage,
          checkpoints: [...stage.checkpoints, newCp],
        }
      })
    )
    setNewChecklistText('')
  }

  const deleteCustomCheckpoint = (stageId, checkpointId) => {
    setStages((prev) =>
      prev.map((stage) => {
        if (stage.id !== stageId) return stage
        return {
          ...stage,
          checkpoints: stage.checkpoints.filter((cp) => cp.id !== checkpointId),
        }
      })
    )
  }

  const updateStageNote = (stageId, note) => {
    setStages((prev) =>
      prev.map((stage) => (stage.id === stageId ? { ...stage, clientNote: note } : stage))
    )
  }

  const totalCheckpoints = stages.reduce((acc, s) => acc + s.checkpoints.length, 0)
  const completedCheckpoints = stages.reduce(
    (acc, s) => acc + s.checkpoints.filter((c) => c.done).length,
    0
  )
  const overallProgress = totalCheckpoints > 0 ? Math.round((completedCheckpoints / totalCheckpoints) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Top Clarity Overview Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-panel p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="font-Roboto text-xs font-bold uppercase tracking-wider text-chalk">
            Step-by-Step Construction Clarity
          </span>
          <h2 className="font-Jakarta text-lg sm:text-xl font-bold text-concrete">
            Stage Checkpoint & Cost-Creep Planner
          </h2>
          <p className="font-Roboto text-xs text-steel mt-0.5">
            Clear instructions on what happens on site, approval checkpoints to verify before releasing funds, and traps to prevent.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <span className="font-Roboto text-[11px] font-semibold text-steel uppercase">Verified Checkpoints</span>
            <p className="font-Jakarta text-lg font-black text-concrete">
              {completedCheckpoints} <span className="text-xs font-normal text-steel">/ {totalCheckpoints}</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chalk/10 border border-chalk/30 font-Jakarta text-sm font-bold text-chalk">
            {overallProgress}%
          </div>
        </div>
      </div>

      {/* Stage Selection Tabs */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stages.map((stage, idx) => {
          const isSelected = stage.id === activeStageId
          const stageDone = stage.checkpoints.filter((c) => c.done).length
          const stageTotal = stage.checkpoints.length

          return (
            <button
              key={stage.id}
              onClick={() => setActiveStageId(stage.id)}
              className={`flex flex-col rounded-xl border p-3 text-left transition-all ${
                isSelected
                  ? 'border-chalk bg-chalk/10 shadow-sm'
                  : 'border-line bg-panel/70 hover:border-steel/60 hover:bg-panel'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className={isSelected ? 'text-chalk' : 'text-steel'}>{stage.phase}</span>
                <span className="text-xs text-steel">
                  {stageDone}/{stageTotal}
                </span>
              </div>
              <span className="mt-1 font-Jakarta text-xs sm:text-sm font-bold text-concrete line-clamp-1">
                {idx + 1}. {stage.name}
              </span>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
                <div
                  className="h-full bg-chalk transition-all"
                  style={{ width: `${stageTotal > 0 ? (stageDone / stageTotal) * 100 : 0}%` }}
                />
              </div>
            </button>
          )
        })}
      </div>

      {/* Active Stage Details Card */}
      {activeStage && (
        <div className="rounded-2xl border border-line bg-panel p-5 sm:p-7 space-y-6">
          {/* Header Info */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-line pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-chalk/15 px-2.5 py-0.5 font-Roboto text-[10px] font-bold uppercase tracking-wider text-chalk">
                  {activeStage.phase}
                </span>
                <h3 className="font-Jakarta text-lg sm:text-2xl font-bold text-concrete">
                  {activeStage.name}
                </h3>
              </div>
              <p className="mt-2 font-Roboto text-xs sm:text-sm text-steel leading-relaxed max-w-3xl">
                {activeStage.summary}
              </p>
            </div>

            <div className="flex sm:flex-col gap-2 shrink-0">
              <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1 font-Roboto text-xs text-steel">
                <TimerRounded fontSize="inherit" className="text-chalk" />
                {activeStage.duration}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1 font-Roboto text-xs text-steel">
                <AccountBalanceWalletRounded fontSize="inherit" className="text-chalk" />
                {activeStage.budgetShare} of Budget
              </span>
            </div>
          </div>

          {/* What Happens On Site */}
          <div className="rounded-xl border border-line/70 bg-canvas/60 p-4">
            <h4 className="flex items-center gap-1.5 font-Jakarta text-xs font-bold uppercase tracking-wider text-concrete">
              <InfoOutlined fontSize="small" className="text-chalk" />
              What Happens on Site During this Phase
            </h4>
            <p className="mt-1.5 font-Roboto text-xs sm:text-sm text-steel leading-relaxed">
              {activeStage.whatHappensOnSite}
            </p>
          </div>

          {/* Red Flag & Cost Creep Traps */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
            <h4 className="flex items-center gap-1.5 font-Jakarta text-xs font-bold uppercase tracking-wider text-amber-400">
              <WarningAmberRounded fontSize="small" />
              Cost-Creep Traps & Red Flags to Watch
            </h4>
            <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-xs font-Roboto text-steel">
              {activeStage.redFlags.map((rf, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-amber-400 shrink-0 font-bold">•</span>
                  <span>{rf}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Mandatory Client Approval Checkpoints */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-Jakarta text-sm font-bold uppercase tracking-wide text-concrete">
                Mandatory Client Approval Checkpoints
              </h4>
              <span className="text-[11px] font-Roboto text-steel">
                Check off each item before approving progress payments
              </span>
            </div>

            <div className="space-y-2">
              {activeStage.checkpoints.map((cp) => (
                <div
                  key={cp.id}
                  onClick={() => toggleCheckpoint(activeStage.id, cp.id)}
                  className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3 transition-colors ${
                    cp.done
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-concrete'
                      : 'border-line bg-canvas hover:border-steel/60 text-steel'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button className="mt-0.5 shrink-0 text-emerald-400">
                      {cp.done ? (
                        <CheckCircleRounded fontSize="small" />
                      ) : (
                        <RadioButtonUncheckedRounded fontSize="small" className="text-steel hover:text-concrete" />
                      )}
                    </button>
                    <span className={`font-Roboto text-xs sm:text-sm leading-relaxed ${cp.done ? 'line-through text-steel/80' : 'text-concrete'}`}>
                      {cp.text}
                    </span>
                  </div>

                  {cp.isCustom && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteCustomCheckpoint(activeStage.id, cp.id)
                      }}
                      className="p-1 text-steel hover:text-red-400 transition-colors"
                      title="Delete custom item"
                    >
                      <DeleteOutlineRounded fontSize="small" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add Custom Checkpoint */}
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                placeholder="Add a custom approval requirement for this stage (e.g. Architect inspection photo)..."
                value={newChecklistText}
                onChange={(e) => setNewChecklistText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addCustomCheckpoint(activeStage.id)
                  }
                }}
                className="flex-1 rounded-xl border border-line bg-canvas px-3.5 py-2 font-Roboto text-xs text-concrete placeholder-steel focus:border-chalk focus:outline-none"
              />
              <button
                onClick={() => addCustomCheckpoint(activeStage.id)}
                className="inline-flex items-center gap-1 rounded-xl bg-chalk/20 px-3.5 py-2 font-Roboto text-xs font-semibold text-chalk hover:bg-chalk/30 transition-colors"
              >
                <AddCircleOutlineRounded fontSize="small" />
                <span>Add Item</span>
              </button>
            </div>
          </div>

          {/* Client Private Stage Notes */}
          <div className="border-t border-line pt-4">
            <label className="block font-Jakarta text-xs font-bold uppercase tracking-wider text-concrete mb-1.5">
              Your Private Notes & Contractor Promises for {activeStage.name}
            </label>
            <textarea
              rows={3}
              placeholder="Record agreed site dates, specific materials ordered, or contractor verbal promises for this stage..."
              value={activeStage.clientNote || ''}
              onChange={(e) => updateStageNote(activeStage.id, e.target.value)}
              className="w-full rounded-xl border border-line bg-canvas p-3 font-Roboto text-xs sm:text-sm text-concrete placeholder-steel focus:border-chalk focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  )
}
