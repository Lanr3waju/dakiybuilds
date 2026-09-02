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
  if (!date) return ''
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function buildTasks(rows, collapsedIds, criticalIds) {
  const parentIds = new Set(
    rows.filter((row) => row.parent_gantt_id).map((row) => row.parent_gantt_id)
  )

  return rows.map((row) => {
    const isParent = parentIds.has(row.gantt_id)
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
            progressColor: '#991b1b',
            progressSelectedColor: '#7f1d1d',
          }
        : row.is_milestone
          ? { backgroundColor: '#FF6A13', backgroundSelectedColor: '#e65f0f' }
          : isParent
            ? {
                backgroundColor: '#161E2E',
                backgroundSelectedColor: '#2A3648',
                progressColor: '#4FC3E0',
                progressSelectedColor: '#4FC3E0',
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

// Custom list-panel header/table, replacing gantt-task-react's default
// (low-contrast grey) rendering entirely. These two components use a
// fully documented render-prop API (StylingOption.TaskListHeader /
// TaskListTable in the library's README) rather than fighting the
// library's internal CSS module class names, which are hashed and not
// reliably targetable from outside.
function CustomTaskListHeader({ headerHeight, rowWidth }) {
  return (
    <div
      className="flex items-center border-b border-line bg-panel font-Roboto text-xs font-semibold uppercase tracking-widest text-concrete"
      style={{ height: headerHeight, width: rowWidth }}
    >
      <div className="flex-[2] truncate px-3">Task</div>
      <div className="flex-1 truncate px-3">From</div>
      <div className="flex-1 truncate px-3">To</div>
    </div>
  )
}

function CustomTaskListTable({ rowHeight, rowWidth, tasks, selectedTaskId, setSelectedTask, onExpanderToggle, collapsedIds }) {
  return (
    <div style={{ width: rowWidth }}>
      {tasks.map((t) => {
        const isParent = t.type === 'project'
        const isChild = !!t.project
        return (
          <div
            key={t.id}
            className={`flex cursor-pointer items-center border-b border-line/60 font-Roboto text-sm text-concrete hover:bg-canvas ${
              t.id === selectedTaskId ? 'bg-safety/10' : ''
            }`}
            style={{ height: rowHeight }}
            onClick={() => setSelectedTask(t.id)}
          >
            <div className="flex flex-[2] items-center gap-1 truncate px-3" style={{ paddingLeft: isChild ? 24 : 12 }}>
              {isParent && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onExpanderToggle(t.id)
                  }}
                  className="shrink-0 text-steel"
                >
                  {collapsedIds.has(Number(t.id)) ? '\u25B8' : '\u25BE'}
                </button>
              )}
              <span className="truncate font-medium">{t.name}</span>
            </div>
            <div className="flex-1 truncate px-3 font-Roboto text-xs tabular-nums text-steel">
              {formatShortDate(t.start)}
            </div>
            <div className="flex-1 truncate px-3 font-Roboto text-xs tabular-nums text-steel">
              {formatShortDate(t.end)}
            </div>
          </div>
        )
      })}
    </div>
  )
}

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

  // The requirements list currently being edited in the form - only
  // saved to the DB on form submit, same as every other field. Loaded
  // straight from row.required_resources (tasks.required_resources
  // jsonb column) - no separate table/query for this data.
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
    await updateTask(projectId, row.gantt_id, {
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
    }, project?.name)
    await reload()
  }

  const handleProgressChange = async (task) => {
    const row = rowByGanttId(task.id)
    if (!row || !projectId) return
    await updateTask(projectId, row.gantt_id, {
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
    }, project?.name)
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
      <main className="p-4">
        <p className="text-center opacity-70">
          Select a project first to view its schedule.
        </p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-canvas p-4">
      <Link href="/project-schedule" className="btn btn-secondary mb-4 w-fit">
        Back to schedules Page!
      </Link>

      {/* Add / edit task form */}
      <form
        onSubmit={handleFormSubmit}
        className="mb-4 rounded-lg border border-line bg-panel p-4"
      >
        <p className="mb-3 font-Roboto text-xs uppercase tracking-widest text-chalk">
          {isEditing ? `Editing: ${selectedTask?.name}` : 'Add a task'}
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-1 flex-col gap-1">
            <label className="font-Roboto text-xs uppercase tracking-widest text-steel">
              Task name
            </label>
            <input
              className="input input-bordered input-sm"
              placeholder="Task name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-Roboto text-xs uppercase tracking-widest text-steel">
              Start date
            </label>
            <input
              className="input input-bordered input-sm"
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-Roboto text-xs uppercase tracking-widest text-steel">
              End date
            </label>
            <input
              className="input input-bordered input-sm"
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-Roboto text-xs uppercase tracking-widest text-steel">
              % done
            </label>
            <input
              className="input input-bordered input-sm w-24"
              type="number"
              min="0"
              max="100"
              placeholder="% done"
              value={form.progress}
              onChange={(e) => setForm({ ...form, progress: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-Roboto text-xs uppercase tracking-widest text-steel">
              Parent task
            </label>
            <select
              className="select select-bordered"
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
          <div className="flex flex-col justify-end gap-1 pb-1.5">
            <label className="flex items-center gap-2 font-Roboto text-sm text-concrete">
              <input
                type="checkbox"
                className="checkbox checkbox-sm"
                checked={form.isMilestone}
                onChange={(e) => setForm({ ...form, isMilestone: e.target.checked })}
              />
              Mark as milestone
            </label>
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-Roboto text-xs uppercase tracking-widest text-steel">
              Assign to
            </label>
            <select
              className="select select-bordered"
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
        </div>

        {/* Resources REQUIRED for this task - a checklist of what's
            needed (free-text name + unit, tools/materials only, no
            rate/quantity), matching the same pattern as the resource
            sheet on the Schedules page. Distinct from that sheet,
            which documents what's actually been received on site -
            the AI cross-references the two. */}
        <div className="mt-3 rounded-lg border border-line bg-canvas p-3">
          <label className="mb-1 block font-Roboto text-xs uppercase tracking-widest text-steel">
            Resources required for this task
          </label>
          <div className="mb-2 flex w-fit gap-1 rounded-lg border border-line bg-panel p-1">
            {REQUIREMENT_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setNewRequirement({ ...newRequirement, type: tab, unit: '' })}
                className={`rounded-lg px-3 py-1 font-Roboto text-xs uppercase tracking-widest transition-colors ${
                  newRequirement.type === tab ? 'bg-safety text-white' : 'text-steel hover:text-concrete'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              className="input input-bordered input-sm flex-1"
              placeholder={`Enter ${newRequirement.type === 'Materials' ? 'material' : 'work item or tool'} name`}
              value={newRequirement.name}
              onChange={(e) => setNewRequirement({ ...newRequirement, name: e.target.value })}
            />
            <select
              className="select select-bordered select-sm flex-1"
              value={newRequirement.unit}
              onChange={(e) => setNewRequirement({ ...newRequirement, unit: e.target.value })}
            >
              <option value="">Select unit</option>
              {(newRequirement.type === 'Materials' ? MATERIAL_UNITS : TOOL_UNITS).map((unit) => (
                <option key={unit}>{unit}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={addRequirementToList}
              disabled={!newRequirement.name.trim()}
              className="btn btn-primary btn-sm disabled:opacity-40"
            >
              Add
            </button>
          </div>

          {requirementList.length > 0 && (
            <ul className="mt-3 flex flex-col gap-1">
              {requirementList.map((r, i) => (
                <li
                  key={`${r.name}-${i}`}
                  className="flex items-center justify-between rounded-lg bg-panel px-3 py-1.5 font-Roboto text-sm text-concrete"
                >
                  <span>
                    {r.name}
                    {r.unit ? ` \u2014 ${r.unit}` : ''}
                    <span className="ml-2 text-xs uppercase tracking-widest text-steel">{r.type}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => removeRequirementFromList(i)}
                    className="font-Roboto text-xs uppercase tracking-widest text-steel hover:text-red-700"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-3">
          <label className="mb-1 block font-Roboto text-xs uppercase tracking-widest text-steel">
            Depends on (starts after these finish)
          </label>
          <select
            multiple
            className="select select-bordered select-sm h-20 w-full max-w-md"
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
                <option key={r.gantt_id} value={r.gantt_id}>
                  {r.name}
                </option>
              ))}
          </select>
        </div>
        <div className="mt-3 flex gap-2">
          <button className="btn btn-primary btn-sm" type="submit">
            {isEditing ? 'Save changes' : 'Add task'}
          </button>
          {isEditing && (
            <>
              <button type="button" onClick={handleDelete} className="btn btn-error btn-sm">
                Delete task
              </button>
              <button type="button" onClick={resetForm} className="btn btn-ghost btn-sm">
                Cancel
              </button>
            </>
          )}
        </div>
      </form>

      {/* View mode + critical path toggle */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {[
          { label: 'Day', mode: ViewMode.Day },
          { label: 'Week', mode: ViewMode.Week },
          { label: 'Month', mode: ViewMode.Month },
        ].map(({ label, mode }) => (
          <button
            key={label}
            onClick={() => setViewMode(mode)}
            className={`btn btn-xs ${viewMode === mode ? 'btn-primary' : 'btn-ghost'}`}
          >
            {label}
          </button>
        ))}
        <button
          onClick={() => setShowCriticalPath((v) => !v)}
          className={`btn btn-xs ${showCriticalPath ? 'btn-error' : 'btn-ghost'}`}
        >
          {showCriticalPath ? 'Hide critical path' : 'Show critical path'}
        </button>
      </div>
      {showCriticalPath && criticalNames.length > 0 && (
        <div className="mb-3 rounded-lg border border-red-400/40 bg-red-400/10 p-3">
          <p className="mb-1 font-Roboto text-xs uppercase tracking-widest text-red-700">
            {criticalNames.length} task{criticalNames.length === 1 ? '' : 's'} on the critical
            path - a delay to any of these delays the whole project:
          </p>
          <ul className="list-disc pl-5 font-Roboto text-sm text-concrete">
            {criticalNames.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      )}

      {isLoading ? (
        <div className="flex h-96 items-center justify-center">
          <span className="loading loading-dots loading-lg"></span>
        </div>
      ) : tasks.length === 0 ? (
        <p className="rounded-lg border border-line bg-panel p-8 text-center font-Roboto text-sm text-steel">
          No tasks yet. Add your first task above to start building the schedule.
        </p>
      ) : (
        <>
          <p className="mb-2 font-Roboto text-xs uppercase tracking-widest text-steel md:hidden">
            Swipe sideways to view the timeline. Tap a task to edit it.
          </p>
          <div className="gantt-chart w-full rounded-lg border border-line bg-white">
            <Gantt
              tasks={tasks}
              viewMode={viewMode}
              onClick={handleTaskClick}
              onDateChange={handleDateChange}
              onProgressChange={handleProgressChange}
              onExpanderClick={handleExpanderClick}
              listCellWidth="155px"
              // Widened specifically for Month view, where the default
              // width crowded month labels together with no visible
              // gap between them (e.g. "SeptemberOctober").
              columnWidth={viewMode === ViewMode.Month ? 130 : viewMode === ViewMode.Week ? 65 : 45}
              barBackgroundColor="#4FC3E0"
              barProgressColor="#FF6A13"
              barBackgroundSelectedColor="#3aa8c2"
              barProgressSelectedColor="#e65f0f"
              projectBackgroundColor="#161E2E"
              projectProgressColor="#4FC3E0"
              todayColor="rgba(255, 106, 19, 0.1)"
              TaskListHeader={CustomTaskListHeader}
              TaskListTable={(props) => (
                <CustomTaskListTable {...props} onExpanderToggle={toggleCollapse} collapsedIds={collapsedIds} />
              )}
            />
          </div>
        </>
      )}
    </main>
  )
}
export default GanttChart
