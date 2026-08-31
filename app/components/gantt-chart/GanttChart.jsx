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
  getResources,
} from '../project-schedule/supabaseTables'
import { getTeamMembers } from '../project-team/supabaseTables'
import { computeCriticalPath } from '../project-schedule/criticalPath'

const emptyForm = {
  name: '',
  startDate: '',
  endDate: '',
  progress: 0,
  parent: '',
  dependsOn: [],
  isMilestone: false,
  assignedTo: '',
  resourceIds: [],
}

function toDate(value, fallback) {
  return value ? new Date(value) : fallback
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
  const [resources, setResources] = useState([])

  const reload = async () => {
    if (!projectId) return
    const [data, progress, members, resourceList] = await Promise.all([
      getTasks(projectId),
      getProjectProgress(projectId),
      getTeamMembers(projectId),
      getResources(projectId),
    ])
    setRows(data)
    setIsLoading(false)
    setTeamMembers(members)
    setResources(resourceList)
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
      resourceIds: (row.resource_ids || []).map(String),
    })
    setIsEditing(true)
  }

  const handleTaskClick = (task) => {
    const row = rowByGanttId(task.id)
    if (!row) return
    openEditForm(row)
  }

  const handleExpanderClick = (task) => {
    const row = rowByGanttId(task.id)
    if (!row) return
    setCollapsedIds((prev) => {
      const next = new Set(prev)
      if (next.has(row.gantt_id)) next.delete(row.gantt_id)
      else next.add(row.gantt_id)
      return next
    })
  }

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
    }, project?.name)
    await reload()
  }

  const resetForm = () => {
    setForm(emptyForm)
    setIsEditing(false)
    setSelectedTask(null)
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
      resourceIds: form.resourceIds.map((id) => parseInt(id, 10)),
    }

    if (isEditing && selectedTask) {
      await updateTask(projectId, parseInt(selectedTask.id, 10), payload, project?.name)
    } else {
      await addTask(projectId, payload, project?.name)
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
              className="select select-bordered select-sm"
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
              className="select select-bordered select-sm"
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
        <div className="mt-3">
          <label className="mb-1 block font-Roboto text-xs uppercase tracking-widest text-steel">
            Resources used on this task
          </label>
          <select
            multiple
            className="select select-bordered select-sm h-20 w-full max-w-md"
            value={form.resourceIds}
            onChange={(e) =>
              setForm({
                ...form,
                resourceIds: Array.from(e.target.selectedOptions, (o) => o.value),
              })
            }
          >
            {resources.map((r) => (
              <option key={r.resource_id} value={r.resource_id}>
                {r.name}
              </option>
            ))}
          </select>
          {resources.length === 0 && (
            <p className="mt-1 font-Roboto text-xs text-steel">
              No resources added to this project yet.
            </p>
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
              barBackgroundColor="#4FC3E0"
              barProgressColor="#FF6A13"
              barBackgroundSelectedColor="#3aa8c2"
              barProgressSelectedColor="#e65f0f"
              projectBackgroundColor="#161E2E"
              projectProgressColor="#4FC3E0"
              todayColor="rgba(255, 106, 19, 0.1)"
            />
          </div>
        </>
      )}
    </main>
  )
}
export default GanttChart
