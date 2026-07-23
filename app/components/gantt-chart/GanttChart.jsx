'use client'
import '../../styles/ganttChart.css'
// KNOWN LIMITATION (backlog): gantt-task-react's chart pane only
// supports mouse-wheel/drag scrolling, not touch swipe - so on mobile
// only the task list is scrollable, not the bar chart itself. We
// tried the @wamra/gantt-task-react fork for better touch support,
// but reverted per product decision to keep the more stable original
// library. Revisit if a good touch-friendly alternative appears.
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

// Maps our Supabase `tasks` rows into the shape gantt-task-react
// expects. A row is treated as a "project" bar (a parent/summary row)
// if any other row references it as a parent.
function toGanttTasks(rows) {
  const parentIds = new Set(
    rows.filter((r) => r.parent_gantt_id).map((r) => r.parent_gantt_id)
  )

  return rows.map((row) => ({
    id: String(row.gantt_id),
    name: row.name,
    start: row.start_date ? new Date(row.start_date) : new Date(),
    end: row.end_date
      ? new Date(row.end_date)
      : new Date(Date.now() + 24 * 60 * 60 * 1000),
    progress: row.progress || 0,
    type: row.is_milestone ? 'milestone' : parentIds.has(row.gantt_id) ? 'project' : 'task',
    project: row.parent_gantt_id ? String(row.parent_gantt_id) : undefined,
    dependencies: row.predecessor
      ? row.predecessor.split(',').map((s) => s.trim()).filter(Boolean)
      : [],
    styles: row.is_milestone
      ? { backgroundColor: '#FF6A13', backgroundSelectedColor: '#e65f0f' }
      : parentIds.has(row.gantt_id)
        ? { backgroundColor: '#161E2E', backgroundSelectedColor: '#2A3648', progressColor: '#4FC3E0', progressSelectedColor: '#4FC3E0' }
        : { backgroundColor: '#4FC3E0', backgroundSelectedColor: '#3aa8c2', progressColor: '#FF6A13', progressSelectedColor: '#e65f0f' },
  }))
}

const emptyForm = { name: '', startDate: '', endDate: '', progress: 0, parent: '', dependsOn: [], isMilestone: false }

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

  const reload = async () => {
    if (!projectId) return
    // These two reads are independent - running them in parallel
    // instead of one after another cuts the wait roughly in half.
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

  const ganttTasks = useMemo(
    () =>
      toGanttTasks(rows).map((t) => ({
        ...t,
        hideChildren: t.type === 'project' ? collapsedIds.has(t.id) : undefined,
      })),
    [rows, collapsedIds]
  )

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

  const handleSelect = (task) => {
    setSelectedTask(task)
    const row = rows.find((r) => String(r.gantt_id) === task.id)
    if (row) {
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
  }

  const handleDelete = async () => {
    if (!selectedTask || !projectId) return
    if (!confirm(`Delete "${selectedTask.name}"?`)) return
    await deleteTask(projectId, parseInt(selectedTask.id, 10))
    resetForm()
    await reload()
  }

  const handleDateChange = async (task) => {
    if (!projectId) return
    const row = rows.find((r) => String(r.gantt_id) === task.id)
    if (!row) return
    await updateTask(projectId, row.gantt_id, {
      name: row.name,
      startDate: task.start.toISOString().slice(0, 10),
      endDate: task.end.toISOString().slice(0, 10),
      progress: row.progress,
      parentGanttId: row.parent_gantt_id,
      predecessor: row.predecessor,
    })
    await reload()
  }

  const handleProgressChange = async (task) => {
    if (!projectId) return
    const row = rows.find((r) => String(r.gantt_id) === task.id)
    if (!row) return
    await updateTask(projectId, row.gantt_id, {
      name: row.name,
      startDate: row.start_date,
      endDate: row.end_date,
      progress: task.progress,
      parentGanttId: row.parent_gantt_id,
      predecessor: row.predecessor,
    })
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

      {/* View mode toggle */}
      <div className="mb-3 flex gap-2">
        {[ViewMode.Day, ViewMode.Week, ViewMode.Month].map((mode) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={`btn btn-xs ${viewMode === mode ? 'btn-primary' : 'btn-ghost'}`}
          >
            {mode}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex h-96 items-center justify-center">
          <span className="loading loading-dots loading-lg"></span>
        </div>
      ) : ganttTasks.length === 0 ? (
        <p className="rounded-sm border border-line bg-panel p-8 text-center font-Plex text-sm text-steel">
          No tasks yet. Add your first task above to start building the schedule.
        </p>
      ) : (
        <>
          <p className="mb-2 font-Mono text-xs uppercase tracking-widest text-steel md:hidden">
            ← Scroll sideways to see the full chart →
          </p>
          <div className="w-full overflow-x-auto rounded-sm border border-line bg-white">
          <Gantt
            tasks={ganttTasks}
            viewMode={viewMode}
            onDateChange={handleDateChange}
            onProgressChange={handleProgressChange}
            onClick={handleSelect}
            onExpanderClick={(task) => {
              setCollapsedIds((prev) => {
                const next = new Set(prev)
                if (next.has(task.id)) {
                  next.delete(task.id)
                } else {
                  next.add(task.id)
                }
                return next
              })
            }}
            listCellWidth="155px"
            columnWidth={viewMode === ViewMode.Month ? 300 : viewMode === ViewMode.Week ? 250 : 65}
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
