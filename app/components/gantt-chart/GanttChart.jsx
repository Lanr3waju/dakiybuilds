'use client'
import '../../styles/ganttChart.css'
import {
  GanttComponent,
  EditDialogFieldsDirective,
  DayMarkers,
  EditDialogFieldDirective,
  Inject,
  Edit,
  Selection,
  Toolbar,
  ColumnsDirective,
  ColumnDirective,
} from '@syncfusion/ej2-react-gantt'
import { registerLicense } from '@syncfusion/ej2-base'
import { useState, useEffect, useContext } from 'react'
import { DakiyStore } from '@/context/context'
import {
  getTasks,
  getResources,
  addTask,
  updateTask,
  deleteTask,
} from '../project-schedule/supabaseTables'

registerLicense(process.env.NEXT_PUBLIC_GANTT_LICENSE)

// Maps a Supabase `tasks` row to the shape the Gantt grid expects.
const toGanttRecord = (task) => ({
  TaskID: task.gantt_id,
  TaskName: task.name,
  StartDate: task.start_date ? new Date(task.start_date) : undefined,
  EndDate: task.end_date ? new Date(task.end_date) : undefined,
  Duration: task.duration || undefined,
  Progress: task.progress || 0,
  Predecessor: task.predecessor || undefined,
  parentGanttId: task.parent_gantt_id || undefined,
  info: task.notes || '',
  resources: task.resource_ids || [],
})

// Maps a Gantt grid record back to the shape Supabase expects.
const toTaskPayload = (record) => ({
  parentGanttId: record.parentGanttId ?? record.parentItem?.taskId ?? null,
  name: record.TaskName,
  startDate: record.StartDate
    ? new Date(record.StartDate).toISOString().slice(0, 10)
    : null,
  endDate: record.EndDate
    ? new Date(record.EndDate).toISOString().slice(0, 10)
    : null,
  duration: record.Duration,
  progress: record.Progress,
  predecessor: record.Predecessor,
  notes: record.info,
  resourceIds: record.resources,
})

function GanttChart() {
  const { project } = useContext(DakiyStore)
  const projectId = project?.id

  const [data, setData] = useState([])
  const [resources, setResources] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const reload = async () => {
    if (!projectId) return
    const [tasks, resourceRows] = await Promise.all([
      getTasks(projectId),
      getResources(projectId),
    ])
    setData(tasks.map(toGanttRecord))
    setResources(
      resourceRows.map((r) => ({
        id: r.resource_id,
        name: r.name,
        group: r.resource_group,
        rate: r.rate,
        quantity: r.quantity,
      }))
    )
    setIsLoading(false)
  }

  useEffect(() => {
    reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId])

  const actionComplete = async (args) => {
    if (!projectId) return

    if (args.requestType === 'save') {
      const record = args.data
      const payload = toTaskPayload(record)
      if (record.TaskID && data.some((t) => t.TaskID === record.TaskID)) {
        await updateTask(projectId, record.TaskID, payload)
      } else {
        await addTask(projectId, payload)
      }
      await reload()
    }

    if (args.requestType === 'add') {
      const record = Array.isArray(args.data) ? args.data[0] : args.data
      await addTask(projectId, toTaskPayload(record))
      await reload()
    }

    if (args.requestType === 'delete') {
      const records = Array.isArray(args.data) ? args.data : [args.data]
      await Promise.all(
        records.map((record) => deleteTask(projectId, record.TaskID))
      )
      await reload()
    }
  }

  const taskFields = {
    id: 'TaskID',
    name: 'TaskName',
    startDate: 'StartDate',
    endDate: 'EndDate',
    duration: 'Duration',
    progress: 'Progress',
    dependency: 'Predecessor',
    parentID: 'parentGanttId',
    notes: 'info',
    resourceInfo: 'resources',
  }
  const resourceFields = {
    id: 'id',
    name: 'name',
    group: 'group',
    rate: 'rate',
    quantity: 'quantity',
  }
  const editSettings = {
    allowAdding: true,
    allowEditing: true,
    allowDeleting: true,
    allowTaskbarEditing: true,
    showDeleteConfirmDialog: true,
  }
  const splitterSettings = {
    columnIndex: 2,
  }

  // Frame the default view around the project's own dates when we
  // have them, rather than a hardcoded 2023/2024 window.
  const projectStartDate = project?.start_date
    ? new Date(project.start_date)
    : new Date()
  const projectEndDate = project?.finish_date
    ? new Date(project.finish_date)
    : new Date(new Date().setFullYear(new Date().getFullYear() + 1))

  const gridLines = 'Both'
  const toolbar = [
    'Add',
    'Edit',
    'Update',
    'Delete',
    'Cancel',
    'ExpandAll',
    'CollapseAll',
    'Indent',
    'Outdent',
  ]
  const timelineSettings = {
    topTier: {
      unit: 'Week',
      format: 'MMM dd, y',
    },
    bottomTier: {
      unit: 'Day',
    },
  }
  const labelSettings = {
    leftLabel: 'TaskName',
    rightLabel: 'resources',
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
    <>
      <a
        href="/project-schedule"
        className="btn btn-secondary m-2 w-fit md:w-1/4"
      >
        Back to schedules Page!
      </a>
      <main className="material3 p-4">
        <div className="control-pane">
          <div className="control-section">
            {isLoading ? (
              <div className="flex h-96 items-center justify-center">
                <span className="loading loading-dots loading-lg"></span>
              </div>
            ) : (
              <GanttComponent
                id="Editing"
                actionComplete={actionComplete}
                dataSource={data}
                dateFormat={'MMM dd, y'}
                treeColumnIndex={1}
                allowSelection={true}
                showColumnMenu={false}
                highlightWeekends={true}
                allowUnscheduledTasks={true}
                projectStartDate={projectStartDate}
                projectEndDate={projectEndDate}
                taskFields={taskFields}
                timelineSettings={timelineSettings}
                labelSettings={labelSettings}
                splitterSettings={splitterSettings}
                height="600px"
                editSettings={editSettings}
                gridLines={gridLines}
                toolbar={toolbar}
                resourceFields={resourceFields}
                resources={resources}
              >
                <ColumnsDirective>
                  <ColumnDirective field="TaskID" width="80"></ColumnDirective>
                  <ColumnDirective
                    field="TaskName"
                    headerText="Job Name"
                    width="250"
                    clipMode="EllipsisWithTooltip"
                  ></ColumnDirective>
                  <ColumnDirective field="StartDate"></ColumnDirective>
                  <ColumnDirective field="Duration"></ColumnDirective>
                  <ColumnDirective field="Progress"></ColumnDirective>
                  <ColumnDirective field="Predecessor"></ColumnDirective>
                </ColumnsDirective>
                <EditDialogFieldsDirective>
                  <EditDialogFieldDirective
                    type="General"
                    headerText="General"
                  ></EditDialogFieldDirective>
                  <EditDialogFieldDirective type="Dependency"></EditDialogFieldDirective>
                  <EditDialogFieldDirective type="Resources"></EditDialogFieldDirective>
                  <EditDialogFieldDirective type="Notes"></EditDialogFieldDirective>
                </EditDialogFieldsDirective>
                <Inject services={[Edit, Selection, Toolbar, DayMarkers]} />
              </GanttComponent>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
export default GanttChart
