'use client'
import '../../styles/ganttChart.css'
// Reverted back to gantt-task-react after two failed attempts at
// replacing it (frappe-gantt: broke the build, then broke the UI;
// @svar-ui/react-gantt: hard client-side crash in production). This
// is the original, stable library this app used before any of that -
// restoring it now to get a working schedule page back immediately.
//
// gantt-task-react's one real limitation - the reason this whole
// chain of attempts started - is an open, unfixed bug where touch
// scrolling doesn't work at all
// (github.com/MaTeMaTuK/gantt-task-react/issues/51). Rather than
// trust another unfamiliar library's internals again, the fix below
// is a manual touch-pan handler built from plain DOM touch events and
// `scrollLeft`/`scrollTop` - standard, well-understood browser APIs,
// not dependent on gantt-task-react's (or any Gantt library's)
// internal behavior. It's registered in the capture phase specifically
// because the library's own internal handlers likely call
// preventDefault() during pointer interactions in a way that blocks
// native touch-scroll as a side effect - capturing first means our
// handler runs before that happens.
import { Gantt, ViewMode } from 'gantt-task-react'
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

const emptyForm = { name: '', startDate: '', endDate: '', progress: 0, parent: '', dependsOn: [], isMilestone: false }

function toDate(value, fallback) {
  return value ? new Date(value) : fallback
}

// Converts our Supabase `tasks` rows into gantt-task-react's Task
// shape. Parent rows (referenced by others via parent_gantt_id) get
// type 'project' with progress computed as the average of their
// children - not relying on the library to auto-calculate this,
// since that specific behavior isn't something worth assuming
// without testing.
function buildTasks(rows, collapsedIds) {
  const childrenByParent = new Map()
  for (const row of rows) {
    if (!row.parent_gantt_id) continue
    if (!childrenByParent.has(row.parent_gantt_id)) childrenByParent.set(row.parent_gantt_id, [])
    childrenByParent.get(row.parent_gantt_id).push(row)
  }

  const visible = rows.filter(
    (r) => !r.parent_gantt_id || !collapsedIds.has(r.parent_gantt_id)
  )

  return visible.map((row) => {
    const isParent = childrenByParent.has(row.gantt_id)
    const start = toDate(row.start_date, new Date())
    const end = row.is_milestone ? start : toDate(row.end_date, new Date(Date.now() + 86400000))

    let progress = row.progress || 0
    if (isParent) {
      const children = childrenByParent.get(row.gantt_id)
      progress = Math.round(
        children.reduce((sum, c) => sum + (c.progress || 0), 0) / children.length
      )
    }

    return {
      id: String(row.gantt_id),
      name: row.name,
      start,
      end,
      progress,
      type: row.is_milestone ? 'milestone' : isParent ? 'project' : 'task',
      project: row.parent_gantt_id ? String(row.parent_gantt_id) : undefined,
      dependencies: row.predecessor
        ? row.predecessor.split(',').map((s) => s.trim()).filter(Boolean)
        : undefined,
      hideChildren: isParent ? collapsedIds.has(row.gantt_id) : undefined,
      isDisabled: false,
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

  const scrollWrapperRef = useRef(null)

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

  const tasks = useMemo(() => buildTasks(rows, collapsedIds), [rows, collapsedIds])

  const criticalIds = useMemo(
    () => (showCriticalPath ? computeCriticalPath(rows) : new Set()),
    [rows, showCriticalPath]
  )
  const criticalNames = useMemo(
    () => rows.filter((r) => criticalIds.has(r.gantt_id)).map((r) => r.name),
    [rows, criticalIds]
  )

  const rowByGanttId = (id) => rows.find((r) => String(r.gantt_id) === String(id))

  // Manual touch-pan: converts single-finger drag on the chart area
  // into scrollLeft/scrollTop changes on our own wrapper div. This
  // has no dependency on gantt-task-react's internals at all - it
  // works purely on the wrapper element we control.
  useEffect(() => {
    const wrapper = scrollWrapperRef.current
    if (!wrapper) return

    let isPanning = false
    let startX = 0
    let startY = 0
    let scrollLeftStart = 0
    let scrollTopStart = 0

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return
      isPanning = true
      startX = e.touches[0].clientX
      startY = e.touches[0].clientY
      scrollLeftStart = wrapper.scrollLeft
      scrollTopStart = wrapper.scrollTop
    }

    const onTouchMove = (e) => {
      if (!isPanning || e.touches.length !== 1) return
      const dx = e.touches[0].clientX - startX
      const dy = e.touches[0].clientY - startY
      wrapper.scrollLeft = scrollLeftStart - dx
      wrapper.scrollTop = scrollTopStart - dy
      e.preventDefault()
    }

    const onTouchEnd = () => {
      isPanning = false
    }

    wrapper.addEventListener('touchstart', onTouchStart, { passive: true, capture: true })
    wrapper.addEventListener('touchmove', onTouchMove, { passive: false, capture: true })
    wrapper.addEventListener('touchend', onTouchEnd, { passive: true, capture: true })

    return () => {
      wrapper.removeEventListener('touchstart', onTouchStart, { capture: true })
      wrapper.removeEventListener('touchmove', onTouchMove, { capture: true })
      wrapper.removeEventListener('touchend', onTouchEnd, { capture: true })
    }
  }, [tasks])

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
    })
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
    })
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
        <div className="mb-3 rounded-sm border border-red-400/40 bg-red-400/10 p-3">
          <p className="mb-1 font-Mono text-xs uppercase tracking-widest text-red-400">
            {criticalNames.length} task{criticalNames.length === 1 ? '' : 's'} on the critical
            path - a delay to any of these delays the whole project:
          </p>
          <ul className="list-disc pl-5 font-Plex text-sm text-concrete">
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
        <p className="rounded-sm border border-line bg-panel p-8 text-center font-Plex text-sm text-steel">
          No tasks yet. Add your first task above to start building the schedule.
        </p>
      ) : (
        <>
          <p className="mb-2 font-Mono text-xs uppercase tracking-widest text-steel md:hidden">
            ← Swipe sideways to see the full chart →
          </p>
          <div ref={scrollWrapperRef} className="gantt-scroll-wrapper w-full rounded-sm border border-line bg-white">
            <Gantt
              tasks={tasks}
              viewMode={viewMode}
              onClick={handleTaskClick}
              onDateChange={handleDateChange}
              onProgressChange={handleProgressChange}
              onExpanderClick={handleExpanderClick}
              listCellWidth="155px"
              columnWidth={viewMode === ViewMode.Month ? 60 : viewMode === ViewMode.Week ? 40 : 30}
            />
          </div>
        </>
      )}
    </main>
  )
}
export default GanttChart
