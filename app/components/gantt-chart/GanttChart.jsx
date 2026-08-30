'use client'
import '../../styles/ganttChart.css'
// Third library swap for this chart - see git history for the
// previous two attempts and why they were abandoned:
//   1. gantt-task-react (original): unmaintained since 2023, has an
//      open, unfixed bug where touch scrolling straightforwardly
//      doesn't work (github.com/MaTeMaTuK/gantt-task-react/issues/51).
//   2. frappe-gantt: actively maintained but rewritten with a very
//      different internal structure than what was assumed when
//      integrating it, which is what caused the broken/misaligned UI.
//   3. @svar-ui/react-gantt (this one): actively maintained (v2.7.1),
//      MIT licensed (relicensed from GPLv3 in v2.4, Dec 2025 - this
//      package name and license were verified directly against its
//      GitHub license file and official Next.js integration guide
//      before writing this, not assumed from memory).
//
// Native features this library provides out of the box (no custom
// workaround needed, unlike the frappe-gantt version of this file):
//   - milestones (type: 'milestone') and parent/summary rows
//     (type: 'summary', auto progress rollup) with real diamond/bar
//     shapes, not CSS hacks
//   - dependency links, drag-and-drop rescheduling, pinch-zoom
//   - advertised mobile-friendly UI as a built-in design goal
//
// One real trade-off from switching libraries again: critical-path
// highlighting is NOT rendered as a colored bar this time. This
// library's per-type bar colors are set via global CSS theme
// variables (one color for all "task" bars, one for all "summary"
// bars), not a documented per-individual-task color override - so
// highlighting just the tasks on the critical path would mean
// guessing at undocumented internals again, which is exactly what
// broke the previous version. The critical path is instead shown as
// a clear text list above the chart, using the same CPM math as
// before (criticalPath.js is unchanged and library-independent).
import { Gantt, Willow } from '@svar-ui/react-gantt'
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
import { computeCriticalPath } from '../project-schedule/criticalPath'

const SCALES = [
  { unit: 'month', step: 1, format: 'MMMM yyy' },
  { unit: 'day', step: 1, format: 'd' },
]

function toDate(value, fallback) {
  return value ? new Date(value) : fallback
}

// Converts our Supabase `tasks` rows into this library's task/link
// shape. Tasks and dependencies are two separate arrays here (unlike
// our single `predecessor` column per row), so predecessor CSVs get
// expanded into individual link objects.
function buildGanttData(rows) {
  const parentIds = new Set(
    rows.filter((r) => r.parent_gantt_id).map((r) => r.parent_gantt_id)
  )

  const tasks = rows.map((row) => {
    const start = toDate(row.start_date, new Date())
    const end = toDate(row.end_date, new Date(Date.now() + 86400000))
    const duration = Math.max(1, Math.round((end - start) / 86400000) + 1)

    return {
      id: row.gantt_id,
      text: row.name,
      start,
      end,
      duration,
      progress: row.progress || 0,
      parent: row.parent_gantt_id || 0,
      type: row.is_milestone ? 'milestone' : parentIds.has(row.gantt_id) ? 'summary' : 'task',
      open: true,
    }
  })

  let linkId = 1
  const links = []
  for (const row of rows) {
    if (!row.predecessor) continue
    for (const predRaw of row.predecessor.split(',')) {
      const predId = parseInt(predRaw.trim(), 10)
      if (!predId) continue
      links.push({ id: linkId++, source: predId, target: row.gantt_id, type: 'e2s' })
    }
  }

  return { tasks, links }
}

const emptyForm = { name: '', startDate: '', endDate: '', progress: 0, parent: '', dependsOn: [], isMilestone: false }

function GanttChart() {
  const { project, setProject } = useContext(DakiyStore)
  const projectId = project?.id

  const [rows, setRows] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedTask, setSelectedTask] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [isEditing, setIsEditing] = useState(false)
  const [showCriticalPath, setShowCriticalPath] = useState(false)
  const [api, setApi] = useState(null)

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

  const { tasks, links } = useMemo(() => buildGanttData(rows), [rows])

  const criticalIds = useMemo(
    () => (showCriticalPath ? computeCriticalPath(rows) : new Set()),
    [rows, showCriticalPath]
  )
  const criticalNames = useMemo(
    () => rows.filter((r) => criticalIds.has(r.gantt_id)).map((r) => r.name),
    [rows, criticalIds]
  )

  const rowByGanttId = (id) => rows.find((r) => r.gantt_id === id)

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

  // Wire the Gantt's own drag interactions (reschedule, progress
  // drag) back to Supabase via the library's documented action
  // events - "update-task" and "move-task" are explicitly listed as
  // real, confirmed action names in their "Working with server"
  // guide, unlike a couple of things I guessed at and then had to
  // walk back while building this integration.
  useEffect(() => {
    if (!api || !projectId) return

    const handleUpdate = async ({ id, task }) => {
      const row = rowByGanttId(id)
      if (!row) return
      await updateTask(projectId, id, {
        name: task.text ?? row.name,
        startDate: task.start ? new Date(task.start).toISOString().slice(0, 10) : row.start_date,
        endDate: task.end ? new Date(task.end).toISOString().slice(0, 10) : row.end_date,
        progress: task.progress ?? row.progress,
        parentGanttId: row.parent_gantt_id,
        predecessor: row.predecessor,
        isMilestone: row.is_milestone,
      })
      await reload()
    }

    api.on('update-task', handleUpdate)
    api.on('move-task', handleUpdate)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, projectId, rows])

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
      await updateTask(projectId, selectedTask.id, payload)
    } else {
      await addTask(projectId, payload)
    }
    resetForm()
    await reload()
  }

  const handleDelete = async () => {
    if (!selectedTask || !projectId) return
    if (!confirm(`Delete "${selectedTask.name}"?`)) return
    await deleteTask(projectId, selectedTask.id)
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
                .filter((r) => !selectedTask || r.gantt_id !== selectedTask.id)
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
              .filter((r) => !selectedTask || r.gantt_id !== selectedTask.id)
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

      {/* Critical path toggle - shown as a text list rather than
          highlighted bars; see the top-of-file comment for why. */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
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
            ← Pinch to zoom, swipe to pan →
          </p>
          <div className="gantt-scroll-wrapper w-full overflow-hidden rounded-sm border border-line bg-white">
            <Willow>
              <Gantt init={setApi} tasks={tasks} links={links} scales={SCALES} />
            </Willow>
          </div>

          {/* Plain task list with Edit buttons - deliberately not
              relying on clicking bars inside the chart to open our
              form, since that would mean guessing at another
              unconfirmed click-event API. This works regardless of
              whatever the chart library does internally, on any
              device. */}
          <div className="mt-3 overflow-x-auto rounded-sm border border-line">
            <table className="w-full text-left font-Plex text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-widest text-steel">
                  <th className="p-2">Task</th>
                  <th className="p-2">Start</th>
                  <th className="p-2">End</th>
                  <th className="p-2">% done</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.gantt_id} className="border-b border-line/50 text-concrete">
                    <td className="p-2">
                      {row.parent_gantt_id ? '↳ ' : ''}
                      {row.name}
                      {row.is_milestone ? ' 🔶' : ''}
                    </td>
                    <td className="p-2">{row.start_date}</td>
                    <td className="p-2">{row.end_date}</td>
                    <td className="p-2">{row.progress || 0}%</td>
                    <td className="p-2">
                      <button
                        onClick={() => openEditForm(row)}
                        className="btn btn-ghost btn-xs"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </main>
  )
}
export default GanttChart
