'use client'
import '../../styles/ganttChart.css'
// Swapped from gantt-task-react to frappe-gantt for real touch/mobile
// support - gantt-task-react's chart pane only responded to
// mouse-wheel/drag panning, not touch swipe, which made it
// effectively unusable on a phone (the actual bug report this file
// used to carry as a comment). frappe-gantt renders as plain SVG
// inside a normal scrollable div, so native touch-swipe panning just
// works without any special handling.
//
// Trade-off worth knowing: frappe-gantt has no built-in parent/child
// summary-bar hierarchy the way gantt-task-react did. That's
// replicated here manually - see `buildFrappeTasks` below - rather
// than being a library feature, so it's a bit more fragile than
// before if the data shape changes.
//
// VERSION NOTE: written against frappe-gantt's long-stable core API
// (constructor args, the on_click / on_date_change /
// on_progress_change callbacks, and custom_class per task). These
// have held across major versions, but this wasn't build-tested
// against the exact version npm resolves at deploy time - if
// something doesn't render, check the installed version's README
// against the option names used below first.
import Gantt from 'frappe-gantt'
import Link from 'next/link'
import { useState, useEffect, useContext, useMemo, useRef } from 'react'
import { DakiyStore } from '@/context/context'
import {
  getTasks,
  addTask,
  updateTask,
  deleteTask,
  getProjectProgress,
} from '../project-schedule/supabaseTables'
import { computeCriticalPath } from '../project-schedule/criticalPath'

const VIEW_MODES = ['Day', 'Week', 'Month']

// Converts our Supabase `tasks` rows into frappe-gantt's flat task
// shape, folding in:
//  - collapse/expand (frappe-gantt has no native hierarchy, so
//    collapsed children are just filtered out of the array entirely)
//  - a fabricated "summary" look for parent rows via custom_class
//  - critical-path highlighting via custom_class
//  - a text indent on child task names, since there's no indentation
//    concept in a flat SVG task list otherwise
function buildFrappeTasks(rows, { collapsedIds, criticalIds }) {
  const parentIds = new Set(
    rows.filter((r) => r.parent_gantt_id).map((r) => r.parent_gantt_id)
  )

  const visible = rows.filter(
    (r) => !r.parent_gantt_id || !collapsedIds.has(r.parent_gantt_id)
  )

  return visible.map((row) => {
    const isParent = parentIds.has(row.gantt_id)
    const isCritical = criticalIds.has(row.gantt_id)
    const classes = []
    if (row.is_milestone) classes.push('bar-milestone')
    else if (isParent) classes.push('bar-summary')
    if (isCritical) classes.push('bar-critical')

    const isCollapsed = collapsedIds.has(row.gantt_id)
    const prefix = isParent ? (isCollapsed ? '▸ ' : '▾ ') : row.parent_gantt_id ? '    ' : ''

    return {
      id: String(row.gantt_id),
      name: `${prefix}${row.name}`,
      start: row.start_date || new Date().toISOString().slice(0, 10),
      end:
        row.end_date ||
        new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      progress: row.progress || 0,
      dependencies: row.predecessor || '',
      custom_class: classes.join(' ') || undefined,
    }
  })
}

const emptyForm = { name: '', startDate: '', endDate: '', progress: 0, parent: '', dependsOn: [], isMilestone: false }

function GanttChart() {
  const { project, setProject } = useContext(DakiyStore)
  const projectId = project?.id

  const [rows, setRows] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [viewMode, setViewMode] = useState('Week')
  const [selectedTask, setSelectedTask] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [isEditing, setIsEditing] = useState(false)
  const [collapsedIds, setCollapsedIds] = useState(new Set())
  const [showCriticalPath, setShowCriticalPath] = useState(false)

  const containerRef = useRef(null)
  const ganttInstanceRef = useRef(null)

  const reload = async () => {
    if (!projectId) return
    const [data, progress] = await Promise.all([
      getTasks(projectId),
      getProjectProgress(projectId),
    ])
    setRows(data)
    setIsLoading(false)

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

  const frappeTasks = useMemo(
    () => buildFrappeTasks(rows, { collapsedIds, criticalIds }),
    [rows, collapsedIds, criticalIds]
  )

  const rowByGanttId = (id) => rows.find((r) => String(r.gantt_id) === String(id))

  const handleSelectRow = (row) => {
    setSelectedTask({ id: String(row.gantt_id), name: row.name })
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
    })
    setIsEditing(true)
  }

  const toggleCollapse = (ganttId) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev)
      if (next.has(ganttId)) next.delete(ganttId)
      else next.add(ganttId)
      return next
    })
  }

  // Mount/rebuild the chart whenever the task list, view mode, or
  // critical-path/collapse state changes. Always tearing down and
  // re-instantiating (rather than calling frappe-gantt's `.refresh()`
  // to patch data in place) is deliberate: on_click/on_date_change/
  // on_progress_change close over `rows`, `projectId`, and
  // `toggleCollapse` from this render - refresh() only swaps the
  // task data, it doesn't re-register those callbacks, so the chart
  // would keep acting on stale state after the very first edit.
  // Full reinstantiation costs a bit more per update but is the only
  // way to guarantee the callbacks are never stale.
  useEffect(() => {
    if (!containerRef.current || frappeTasks.length === 0) return

    const parentIds = new Set(
      rows.filter((r) => r.parent_gantt_id).map((r) => r.parent_gantt_id)
    )

    const options = {
      view_mode: viewMode,
      date_format: 'YYYY-MM-DD',
      header_height: 50,
      bar_height: 20,
      bar_corner_radius: 3,
      arrow_curve: 5,
      padding: 18,
      column_width: viewMode === 'Month' ? 60 : viewMode === 'Week' ? 40 : 30,
      on_click: (task) => {
        const row = rowByGanttId(task.id)
        if (!row) return
        if (parentIds.has(row.gantt_id)) {
          toggleCollapse(row.gantt_id)
          return
        }
        handleSelectRow(row)
      },
      on_date_change: async (task, start, end) => {
        const row = rowByGanttId(task.id)
        if (!row || !projectId) return
        await updateTask(projectId, row.gantt_id, {
          name: row.name,
          startDate: new Date(start).toISOString().slice(0, 10),
          endDate: new Date(end).toISOString().slice(0, 10),
          progress: row.progress,
          parentGanttId: row.parent_gantt_id,
          predecessor: row.predecessor,
          isMilestone: row.is_milestone,
        })
        await reload()
      },
      on_progress_change: async (task, progress) => {
        const row = rowByGanttId(task.id)
        if (!row || !projectId) return
        await updateTask(projectId, row.gantt_id, {
          name: row.name,
          startDate: row.start_date,
          endDate: row.end_date,
          progress,
          parentGanttId: row.parent_gantt_id,
          predecessor: row.predecessor,
          isMilestone: row.is_milestone,
        })
        await reload()
      },
    }

    try {
      containerRef.current.innerHTML = ''
      ganttInstanceRef.current = new Gantt(containerRef.current, frappeTasks, options)
    } catch (err) {
      console.error('GanttChart: frappe-gantt failed to initialize', err)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frappeTasks, viewMode])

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
    }

    if (isEditing && selectedTask) {
      await updateTask(projectId, parseInt(selectedTask.id, 10), payload)
    } else {
      await addTask(projectId, payload)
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
    <main className="min-h-screen bg-ink p-4">
      <Link href="/project-schedule" className="btn btn-secondary mb-4 w-fit">
        Back to schedules Page!
      </Link>

      {/* Add / edit task form */}
      <form
        onSubmit={handleFormSubmit}
        className="mb-4 rounded-sm border border-line bg-panel p-4"
      >
        <p className="mb-3 font-Mono text-xs uppercase tracking-widest text-chalk">
          {isEditing ? `Editing: ${selectedTask?.name}` : 'Add a task'}
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-1 flex-col gap-1">
            <label className="font-Mono text-xs uppercase tracking-widest text-steel">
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
            <label className="font-Mono text-xs uppercase tracking-widest text-steel">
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
            <label className="font-Mono text-xs uppercase tracking-widest text-steel">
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
            <label className="font-Mono text-xs uppercase tracking-widest text-steel">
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
            <label className="font-Mono text-xs uppercase tracking-widest text-steel">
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
            <label className="flex items-center gap-2 font-Plex text-sm text-concrete">
              <input
                type="checkbox"
                className="checkbox checkbox-sm"
                checked={form.isMilestone}
                onChange={(e) => setForm({ ...form, isMilestone: e.target.checked })}
              />
              Mark as milestone
            </label>
          </div>
        </div>
        <div className="mt-3">
          <label className="mb-1 block font-Mono text-xs uppercase tracking-widest text-steel">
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
              <button
                type="button"
                onClick={handleDelete}
                className="btn btn-error btn-sm"
              >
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
        {VIEW_MODES.map((mode) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={`btn btn-xs ${viewMode === mode ? 'btn-primary' : 'btn-ghost'}`}
          >
            {mode}
          </button>
        ))}
        <button
          onClick={() => setShowCriticalPath((v) => !v)}
          className={`btn btn-xs ${showCriticalPath ? 'btn-error' : 'btn-ghost'}`}
        >
          {showCriticalPath ? 'Hide critical path' : 'Show critical path'}
        </button>
        {showCriticalPath && criticalIds.size > 0 && (
          <span className="font-Mono text-xs uppercase tracking-widest text-steel">
            {criticalIds.size} task{criticalIds.size === 1 ? '' : 's'} on the critical path -
            a delay to any of these delays the whole project
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="flex h-96 items-center justify-center">
          <span className="loading loading-dots loading-lg"></span>
        </div>
      ) : frappeTasks.length === 0 ? (
        <p className="rounded-sm border border-line bg-panel p-8 text-center font-Plex text-sm text-steel">
          No tasks yet. Add your first task above to start building the schedule.
        </p>
      ) : (
        <>
          <p className="mb-2 font-Mono text-xs uppercase tracking-widest text-steel md:hidden">
            ← Swipe sideways to see the full chart →
          </p>
          <div className="gantt-scroll-wrapper w-full overflow-x-auto rounded-sm border border-line bg-white">
            <div ref={containerRef} />
          </div>
        </>
      )}
    </main>
  )
}
export default GanttChart
