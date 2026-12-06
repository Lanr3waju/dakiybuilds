'use client'
import '../../styles/ganttChart.css'
import { Gantt, ViewMode } from 'gantt-task-react'
import Link from 'next/link'
import { useState, useEffect, useContext, useMemo } from 'react'
import { DakiyStore } from '@/context/context'
import {
  getTasks,
  addTask,
  updateTask,
  deleteTask,
  getProjectProgress,
} from '../project-schedule/supabaseTables'
import { getTeamMembers } from '../project-team/supabaseTables'
import { computeCriticalPath } from '../project-schedule/criticalPath'
import { MATERIAL_UNITS } from '../project-schedule/NewResource'
import {
  ArrowBack,
  Add,
  Delete,
  Close,
  WarningAmber,
  CheckCircle,
} from '@mui/icons-material'

const REQUIREMENT_TABS = ['Materials', 'Work/Tool']
const TOOL_UNITS = ['Pieces (pcs)', 'Sets', 'Units', 'Pairs']

const emptyForm = {
  name: '',
  startDate: '',
  endDate: '',
  progress: 0,
  parent: '',
  dependsOn: [],
  isMilestone: false,
  assignedTo: '',
}

const emptyRequirement = { name: '', unit: '', type: 'Materials' }

function toDate(value, fallback) {
  return value ? new Date(value) : fallback
}

function formatShortDate(date) {
  if (!date) return '—'
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' })
}

function buildTasks(rows, collapsedIds, criticalIds) {
  const parentIds = new Set(
    rows.filter((row) => row.parent_gantt_id).map((row) => row.parent_gantt_id)
  )

  return rows.map((row) => {
    const isParent = parentIds.has(row.gantt_id)
    const isChild = !isParent && !!row.parent_gantt_id
    const start = toDate(row.start_date, new Date())
    const end = row.is_milestone ? start : toDate(row.end_date, new Date(Date.now() + 86400000))
    const isCritical = criticalIds.has(row.gantt_id)

    return {
      id: String(row.gantt_id),
      name: row.name,
      start,
      end,
      progress: row.progress || 0,
      type: row.is_milestone ? 'milestone' : isParent ? 'project' : 'task',
      project: row.parent_gantt_id ? String(row.parent_gantt_id) : undefined,
      dependencies: row.predecessor
        ? row.predecessor.split(',').map((s) => s.trim()).filter(Boolean)
        : undefined,
      hideChildren: isParent ? collapsedIds.has(row.gantt_id) : undefined,
      isDisabled: false,
      styles: isCritical
        ? {
            backgroundColor: '#dc2626',
            backgroundSelectedColor: '#b91c1c',
            progressColor: '#ef4444',
            progressSelectedColor: '#991b1b',
          }
        : row.is_milestone
          ? { backgroundColor: '#FF6A13', backgroundSelectedColor: '#e65f0f' }
          : isParent
            ? {
                backgroundColor: '#6366F1',
                backgroundSelectedColor: '#4F46E5',
                progressColor: '#818CF8',
                progressSelectedColor: '#A5B4FC',
              }
            : isChild
              ? {
                  backgroundColor: '#0284C7',
                  backgroundSelectedColor: '#0369A1',
                  progressColor: '#FF6A13',
                  progressSelectedColor: '#e65f0f',
                }
              : {
                  backgroundColor: '#4FC3E0',
                  backgroundSelectedColor: '#3aa8c2',
                  progressColor: '#FF6A13',
                  progressSelectedColor: '#e65f0f',
                },
    }
  })
}

// ─── Shared input class ───────────────────────────────────────────────────────
// All interactive controls share this height and visual weight.
const inputCls =
  'h-9 w-full rounded-lg border border-line bg-panel px-3 font-Roboto text-sm text-concrete placeholder-steel outline-none transition-colors focus:border-safety focus:ring-1 focus:ring-safety'

const selectCls =
  'h-9 rounded-lg border border-line bg-panel px-3 font-Roboto text-sm text-concrete outline-none transition-colors focus:border-safety focus:ring-1 focus:ring-safety'

// ─── Custom task-list header ──────────────────────────────────────────────────
function CustomTaskListHeader({ headerHeight, rowWidth }) {
  return (
    <div
      className="flex items-center border-b-2"
      style={{
        height: headerHeight,
        width: rowWidth,
        background: 'rgb(var(--color-panel))',
        borderBottomColor: 'rgb(var(--color-line))',
      }}
    >
      <div
        className="flex-1 truncate px-3 font-Roboto text-[11px] font-bold uppercase tracking-wider"
        style={{ color: 'rgb(var(--color-concrete))' }}
      >
        Task
      </div>
      <div
        className="w-20 shrink-0 truncate px-2 text-center font-Roboto text-[11px] font-bold uppercase tracking-wider"
        style={{ color: 'rgb(var(--color-steel))' }}
      >
        Start
      </div>
      <div
        className="w-20 shrink-0 truncate px-2 text-center font-Roboto text-[11px] font-bold uppercase tracking-wider"
        style={{ color: 'rgb(var(--color-steel))' }}
      >
        End
      </div>
    </div>
  )
}

// ─── Custom task-list table ───────────────────────────────────────────────────
function CustomTaskListTable({
  rowHeight,
  rowWidth,
  tasks,
  selectedTaskId,
  setSelectedTask,
  onExpanderToggle,
  collapsedIds,
  onTaskSelect,
  activeTaskId,
}) {
  return (
    <div style={{ width: rowWidth, background: 'rgb(var(--color-panel))' }}>
      {tasks.map((t) => {
        const isParent = t.type === 'project'
        const isChild = !!t.project
        const isSelected =
          String(t.id) === String(selectedTaskId) ||
          String(t.id) === String(activeTaskId)
        return (
          <div
            key={t.id}
            className={`flex cursor-pointer items-center transition-colors ${
              isSelected
                ? 'border-l-4 border-l-safety bg-safety/15 font-semibold'
                : 'border-l-4 border-l-transparent hover:bg-canvas/80'
            }`}
            style={{
              height: rowHeight,
              width: rowWidth,
              borderBottom: '1px solid rgb(var(--color-line))',
            }}
            onClick={() => {
              setSelectedTask(t.id)
              if (onTaskSelect) onTaskSelect(t)
            }}
          >
            {/* Task name col */}
            <div
              className="flex flex-1 items-center gap-2 overflow-hidden"
              style={{
                paddingLeft: isChild ? 24 : 12,
                paddingRight: 8,
              }}
            >
              {isParent && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onExpanderToggle(t.id)
                  }}
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-xs transition-colors"
                  style={{ color: 'rgb(var(--color-steel))' }}
                >
                  {collapsedIds.has(Number(t.id)) ? '▸' : '▾'}
                </button>
              )}
              {!isParent && (
                <span
                  className={`h-2 w-2 shrink-0 rounded-full transition-transform ${
                    isSelected ? 'scale-125' : ''
                  }`}
                  style={{ background: 'rgb(var(--color-safety))' }}
                />
              )}
              <span
                className="truncate font-Roboto text-xs"
                style={{
                  color: isSelected
                    ? 'rgb(var(--color-safety))'
                    : 'rgb(var(--color-concrete))',
                  fontWeight: isSelected || isParent ? 700 : 500,
                }}
                title={t.name}
              >
                {t.name}
              </span>
            </div>
            {/* Date cols */}
            <div
              className="w-20 shrink-0 truncate px-2 text-center font-Roboto text-[11px] tabular-nums"
              style={{
                color: isSelected
                  ? 'rgb(var(--color-safety))'
                  : 'rgb(var(--color-steel))',
                fontWeight: isSelected ? 600 : 400,
              }}
            >
              {formatShortDate(t.start)}
            </div>
            <div
              className="w-20 shrink-0 truncate px-2 text-center font-Roboto text-[11px] tabular-nums"
              style={{
                color: isSelected
                  ? 'rgb(var(--color-safety))'
                  : 'rgb(var(--color-steel))',
                fontWeight: isSelected ? 600 : 400,
              }}
            >
              {formatShortDate(t.end)}
            </div>
          </div>
        )
      })}
    </div>
  )
}
// ─── Label component for form fields ─────────────────────────────────────────
function FieldLabel({ children }) {
  return (
    <label className="mb-1 block font-Roboto text-[10px] font-semibold uppercase tracking-widest text-concrete">
      {children}
    </label>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
function GanttChart() {
  const { project, setProject } = useContext(DakiyStore)
  const projectId = project?.id

  const [rows, setRows] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [viewMode, setViewMode] = useState(ViewMode.Week)
  const [selectedTask, setSelectedTask] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [isEditing, setIsEditing] = useState(false)
  const [collapsedIds, setCollapsedIds] = useState(new Set())
  const [showCriticalPath, setShowCriticalPath] = useState(false)
  const [teamMembers, setTeamMembers] = useState([])
  const [requirementList, setRequirementList] = useState([])
  const [newRequirement, setNewRequirement] = useState(emptyRequirement)

  const reload = async () => {
    if (!projectId) return
    const [data, progress, members] = await Promise.all([
      getTasks(projectId),
      getProjectProgress(projectId),
      getTeamMembers(projectId),
    ])
    setRows(data)
    setIsLoading(false)
    setTeamMembers(members)
    if (progress !== null) {
      setProject((prev) => ({ ...prev, progress }))
    }
  }

  useEffect(() => {
    reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId])

  const criticalIds = useMemo(
    () => (showCriticalPath ? computeCriticalPath(rows) : new Set()),
    [rows, showCriticalPath]
  )
  const tasks = useMemo(
    () => buildTasks(rows, collapsedIds, criticalIds),
    [rows, collapsedIds, criticalIds]
  )
  const criticalNames = useMemo(
    () => rows.filter((r) => criticalIds.has(r.gantt_id)).map((r) => r.name),
    [rows, criticalIds]
  )

  const rowByGanttId = (id) => rows.find((r) => String(r.gantt_id) === String(id))

  const openEditForm = (row) => {
    setSelectedTask({ id: row.gantt_id, name: row.name })
    setForm({
      name: row.name,
      startDate: row.start_date || '',
      endDate: row.end_date || '',
      progress: row.progress || 0,
      parent: row.parent_gantt_id ? String(row.parent_gantt_id) : '',
      dependsOn: row.predecessor
        ? row.predecessor.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      isMilestone: row.is_milestone || false,
      assignedTo: row.assigned_to || '',
    })
    setRequirementList(row.required_resources || [])
    setNewRequirement(emptyRequirement)
    setIsEditing(true)
  }

  const handleTaskClick = (task) => {
    const row = rowByGanttId(task.id)
    if (!row) return
    openEditForm(row)
  }

  const toggleCollapse = (ganttId) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev)
      const id = Number(ganttId)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleExpanderClick = (task) => toggleCollapse(task.id)

  const handleDateChange = async (task) => {
    const row = rowByGanttId(task.id)
    if (!row || !projectId) return
    await updateTask(
      projectId,
      row.gantt_id,
      {
        name: row.name,
        startDate: new Date(task.start).toISOString().slice(0, 10),
        endDate: new Date(task.end).toISOString().slice(0, 10),
        progress: row.progress,
        parentGanttId: row.parent_gantt_id,
        predecessor: row.predecessor,
        isMilestone: row.is_milestone,
        assignedTo: row.assigned_to,
        resourceIds: row.resource_ids,
        requiredResources: row.required_resources,
      },
      project?.name
    )
    await reload()
  }

  const handleProgressChange = async (task) => {
    const row = rowByGanttId(task.id)
    if (!row || !projectId) return
    await updateTask(
      projectId,
      row.gantt_id,
      {
        name: row.name,
        startDate: row.start_date,
        endDate: row.end_date,
        progress: task.progress,
        parentGanttId: row.parent_gantt_id,
        predecessor: row.predecessor,
        isMilestone: row.is_milestone,
        assignedTo: row.assigned_to,
        resourceIds: row.resource_ids,
        requiredResources: row.required_resources,
      },
      project?.name
    )
    await reload()
  }

  const resetForm = () => {
    setForm(emptyForm)
    setRequirementList([])
    setNewRequirement(emptyRequirement)
    setIsEditing(false)
    setSelectedTask(null)
  }

  const addRequirementToList = () => {
    if (!newRequirement.name.trim()) return
    setRequirementList([...requirementList, newRequirement])
    setNewRequirement({ ...emptyRequirement, type: newRequirement.type })
  }

  const removeRequirementFromList = (index) => {
    setRequirementList(requirementList.filter((_, i) => i !== index))
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    if (!projectId || !form.name || !form.startDate || !form.endDate) return

    const payload = {
      name: form.name,
      startDate: form.startDate,
      endDate: form.endDate,
      progress: parseInt(form.progress, 10) || 0,
      parentGanttId: form.parent ? parseInt(form.parent, 10) : null,
      predecessor: form.dependsOn.join(','),
      isMilestone: form.isMilestone,
      assignedTo: form.assignedTo || null,
      requiredResources: requirementList,
    }

    if (isEditing && selectedTask) {
      const ganttId = parseInt(selectedTask.id, 10)
      const existingRow = rowByGanttId(ganttId)
      await updateTask(
        projectId,
        ganttId,
        { ...payload, resourceIds: existingRow?.resource_ids || [] },
        project?.name
      )
    } else {
      await addTask(projectId, { ...payload, resourceIds: [] }, project?.name)
    }

    resetForm()
    await reload()
  }

  const handleDelete = async () => {
    if (!selectedTask || !projectId) return
    if (!confirm(`Delete "${selectedTask.name}"?`)) return
    await deleteTask(projectId, parseInt(selectedTask.id, 10))
    resetForm()
    await reload()
  }

  if (!projectId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-base-100 p-4">
        <p className="font-Roboto text-sm text-steel">
          Select a project first to view its schedule.
        </p>
      </main>
    )
  }

  const unitOptions = newRequirement.type === 'Materials' ? MATERIAL_UNITS : TOOL_UNITS

  return (
    <main className="min-h-screen bg-base-100 p-4 md:p-6">

      {/* Back button */}
      <Link
        href="/project-schedule"
        className="mb-5 inline-flex items-center gap-2 rounded-lg border border-line bg-panel px-3 py-2 font-Roboto text-sm font-medium text-concrete shadow-sm transition-colors hover:border-concrete hover:text-concrete"
      >
        <ArrowBack fontSize="small" />
        Back to Schedule
      </Link>

      {/* ── Add / edit task form ─────────────────────────────────────────── */}
      <form
        onSubmit={handleFormSubmit}
        className="mb-5 rounded-xl border border-line bg-panel shadow-sm"
      >
        {/* Form header strip */}
        <div
          className={`flex items-center justify-between border-b border-line px-4 py-3 ${
            isEditing ? 'border-l-4 border-l-safety' : ''
          }`}
        >
          <div>
            <p className="font-Jakarta text-sm font-bold text-concrete">
              {isEditing ? 'Edit Task' : 'Add a Task'}
            </p>
            {isEditing && (
              <p className="font-Roboto text-xs text-steel">{selectedTask?.name}</p>
            )}
          </div>
          {isEditing && (
            <button
              type="button"
              onClick={resetForm}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-steel transition-colors hover:bg-canvas hover:text-concrete"
              aria-label="Cancel editing"
            >
              <Close fontSize="small" />
            </button>
          )}
        </div>

        <div className="p-4">
          {/* Row 1: name + dates + progress */}
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
            <div>
              <FieldLabel>Task name</FieldLabel>
              <input
                className={inputCls}
                placeholder="e.g. Foundation concrete pour"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel>Start date</FieldLabel>
              <input
                className={inputCls}
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel>End date</FieldLabel>
              <input
                className={inputCls}
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </div>
            <div className="w-24">
              <FieldLabel>% Done</FieldLabel>
              <input
                className={inputCls}
                type="number"
                min="0"
                max="100"
                placeholder="0"
                value={form.progress}
                onChange={(e) => setForm({ ...form, progress: e.target.value })}
              />
            </div>
          </div>

          {/* Row 2: parent + assignee + milestone */}
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <div>
              <FieldLabel>Parent task</FieldLabel>
              <select
                className={`${selectCls} w-full`}
                value={form.parent}
                onChange={(e) => setForm({ ...form, parent: e.target.value })}
              >
                <option value="">No parent task</option>
                {rows
                  .filter((r) => !selectedTask || String(r.gantt_id) !== selectedTask.id)
                  .map((r) => (
                    <option key={r.gantt_id} value={r.gantt_id}>
                      Under: {r.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <FieldLabel>Assign to</FieldLabel>
              <select
                className={`${selectCls} w-full`}
                value={form.assignedTo}
                onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
              >
                <option value="">Unassigned</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name || m.email}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end pb-0.5">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-canvas px-3 py-2 font-Roboto text-sm text-concrete transition-colors hover:border-safety has-[:checked]:border-safety has-[:checked]:bg-safety/10">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[#c7510c]"
                  checked={form.isMilestone}
                  onChange={(e) => setForm({ ...form, isMilestone: e.target.checked })}
                />
                <span className="whitespace-nowrap text-sm">Milestone</span>
              </label>
            </div>
          </div>

          {/* Resources section */}
          <div className="mb-4 rounded-lg border border-line bg-canvas p-3">
            <p className="mb-2 font-Roboto text-[10px] font-semibold uppercase tracking-widest text-concrete">
              Resources required for this task
            </p>

            {/* Tab toggle */}
            <div className="mb-3 inline-flex rounded-lg border border-line bg-panel p-0.5">
              {REQUIREMENT_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setNewRequirement({ ...newRequirement, type: tab, unit: '' })}
                  className={`rounded-md px-3 py-1.5 font-Roboto text-xs font-medium transition-colors ${
                    newRequirement.type === tab
                      ? 'bg-safety text-white shadow-sm'
                      : 'text-steel hover:text-concrete'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Input row — all controls same height */}
            <div className="flex flex-wrap items-end gap-2">
              <input
                className={`${inputCls} min-w-[180px] flex-1`}
                placeholder={
                  newRequirement.type === 'Materials'
                    ? 'Material name, e.g. 20MPa concrete'
                    : 'Tool or work item, e.g. Scaffolding'
                }
                value={newRequirement.name}
                onChange={(e) => setNewRequirement({ ...newRequirement, name: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addRequirementToList()
                  }
                }}
              />
              <select
                className={`${selectCls} w-40 shrink-0`}
                value={newRequirement.unit}
                onChange={(e) => setNewRequirement({ ...newRequirement, unit: e.target.value })}
              >
                <option value="">Select unit</option>
                {unitOptions.map((unit) => (
                  <option key={unit}>{unit}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={addRequirementToList}
                disabled={!newRequirement.name.trim()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-safety px-4 font-Roboto text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Add fontSize="small" />
                Add
              </button>
            </div>

            {/* Requirements chips */}
            {requirementList.length > 0 && (
              <ul className="mt-3 flex flex-col gap-1.5">
                {requirementList.map((r, i) => (
                  <li
                    key={`${r.name}-${i}`}
                    className="flex items-center justify-between rounded-lg border border-line bg-panel px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 font-Roboto text-[10px] font-medium uppercase tracking-wide ${
                          r.type === 'Materials'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {r.type === 'Materials' ? 'Mat' : 'Tool'}
                      </span>
                      <span className="font-Roboto text-sm text-concrete">{r.name}</span>
                      {r.unit && (
                        <span className="font-Roboto text-xs text-steel">— {r.unit}</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeRequirementFromList(i)}
                      className="flex h-6 w-6 items-center justify-center rounded text-steel transition-colors hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove"
                    >
                      <Close sx={{ fontSize: 14 }} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Depends on */}
          <div className="mb-4">
            <FieldLabel>Depends on (starts after these finish)</FieldLabel>
            <select
              multiple
              size={6}
              className="w-full max-w-lg rounded-lg border border-line bg-panel p-2 font-Roboto text-sm text-concrete outline-none transition-colors focus:border-safety focus:ring-1 focus:ring-safety"
              style={{
                height: '160px',
                minHeight: '160px',
                backgroundColor: 'rgb(var(--color-panel))',
                color: 'rgb(var(--color-concrete))',
              }}
              value={form.dependsOn}
              onChange={(e) =>
                setForm({
                  ...form,
                  dependsOn: Array.from(e.target.selectedOptions, (o) => o.value),
                })
              }
            >
              {rows
                .filter((r) => !selectedTask || String(r.gantt_id) !== selectedTask.id)
                .map((r) => (
                  <option
                    key={r.gantt_id}
                    value={r.gantt_id}
                    style={{
                      padding: '6px 10px',
                      color: 'rgb(var(--color-concrete))',
                      backgroundColor: 'rgb(var(--color-panel))',
                    }}
                  >
                    {r.name}
                  </option>
                ))}
            </select>
            <p className="mt-1 font-Roboto text-[10px] text-steel">
              Hold Ctrl / ⌘ to select multiple
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-safety px-5 font-Roboto text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-90"
            >
              <CheckCircle fontSize="small" />
              {isEditing ? 'Save changes' : 'Add task'}
            </button>
            {isEditing && (
              <>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 font-Roboto text-sm font-medium text-red-700 transition-colors hover:bg-red-100"
                >
                  <Delete fontSize="small" />
                  Delete
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-canvas px-4 font-Roboto text-sm font-medium text-steel transition-colors hover:border-concrete hover:text-concrete"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      </form>

      {/* ── View controls ───────────────────────────────────────────────── */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {/* Segmented view switcher */}
        <div className="inline-flex rounded-lg border border-line bg-panel p-0.5 shadow-sm">
          {[
            { label: 'Day', mode: ViewMode.Day },
            { label: 'Week', mode: ViewMode.Week },
            { label: 'Month', mode: ViewMode.Month },
          ].map(({ label, mode }) => (
            <button
              key={label}
              onClick={() => setViewMode(mode)}
              className={`rounded-md px-4 py-1.5 font-Roboto text-sm font-medium transition-colors ${
                viewMode === mode
                  ? 'bg-safety text-white shadow-sm'
                  : 'text-steel hover:text-concrete'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Critical path toggle */}
        <button
          onClick={() => setShowCriticalPath((v) => !v)}
          className={`inline-flex h-9 items-center gap-2 rounded-lg border px-4 font-Roboto text-sm font-medium transition-colors ${
            showCriticalPath
              ? 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
              : 'border-line bg-panel text-steel hover:border-concrete hover:text-concrete'
          }`}
        >
          <WarningAmber fontSize="small" />
          {showCriticalPath ? 'Hide critical path' : 'Show critical path'}
        </button>
      </div>

      {/* Critical path banner */}
      {showCriticalPath && criticalNames.length > 0 && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="mb-2 font-Roboto text-xs font-semibold uppercase tracking-widest text-red-700">
            {criticalNames.length} task{criticalNames.length === 1 ? '' : 's'} on the critical
            path — a delay to any of these delays the whole project
          </p>
          <div className="flex flex-wrap gap-2">
            {criticalNames.map((n) => (
              <span
                key={n}
                className="rounded-full bg-red-100 px-3 py-1 font-Roboto text-xs text-red-700"
              >
                {n}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ── Gantt chart ─────────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center rounded-xl border border-line bg-panel">
          <span className="loading loading-dots loading-lg" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-xl border border-line bg-panel p-10 text-center">
          <p className="font-Roboto text-sm text-steel">
            No tasks yet. Add your first task above to start building the schedule.
          </p>
        </div>
      ) : (
        <>
          <p className="mb-2 font-Roboto text-xs text-steel md:hidden">
            Swipe left/right to scroll the timeline · Tap a task row to edit
          </p>
          <div className="gantt-chart w-full overflow-hidden rounded-xl border border-line shadow-sm" style={{ background: 'rgb(var(--color-canvas))' }}>
            <Gantt
              tasks={tasks}
              viewMode={viewMode}
              onClick={handleTaskClick}
              onDateChange={handleDateChange}
              onProgressChange={handleProgressChange}
              onExpanderClick={handleExpanderClick}
              listCellWidth="380px"
              columnWidth={
                viewMode === ViewMode.Month
                  ? 140
                  : viewMode === ViewMode.Week
                    ? 70
                    : 65
              }
              rowHeight={44}
              headerHeight={44}
              barCornerRadius={4}
              barFill={75}
              barBackgroundColor="#4FC3E0"
              barBackgroundSelectedColor="#3aa8c2"
              barProgressColor="#FF6A13"
              barProgressSelectedColor="#e65f0f"
              projectBackgroundColor="#6366F1"
              projectBackgroundSelectedColor="#4F46E5"
              projectProgressColor="#818CF8"
              projectProgressSelectedColor="#A5B4FC"
              milestoneBackgroundColor="#FF6A13"
              milestoneBackgroundSelectedColor="#e65f0f"
              todayColor="rgba(199, 81, 12, 0.08)"
              TaskListHeader={CustomTaskListHeader}
              TaskListTable={(props) => (
                <CustomTaskListTable
                  {...props}
                  onExpanderToggle={toggleCollapse}
                  collapsedIds={collapsedIds}
                  onTaskSelect={(t) => {
                    const row = rowByGanttId(t.id)
                    if (row) openEditForm(row)
                  }}
                  activeTaskId={selectedTask?.id}
                />
              )}
            />
          </div>
        </>
      )}
    </main>
  )
}

export default GanttChart
