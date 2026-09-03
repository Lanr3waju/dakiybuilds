'use client'
import LoadingScreen from '../utils/LoadingScreen'
import { useContext, useEffect, useState } from 'react'
import Progress from '../utils/Progress'
import NewResourceForm from './NewResource'
import Resources from './Resources'
import { DakiyStore } from '@/context/context'
import Link from 'next/link'
import extractDate from '../utils/extractDateFromTimestamp'
import { getResources } from './supabaseTables'

function ProjectSchedulePage() {
  const [resources, setResources] = useState([])
  const { loading, project, workingProjectSumAndDate } = useContext(DakiyStore)
  const projectId = project?.id

  useEffect(() => {
    const loadResources = async () => {
      if (projectId) {
        const data = await getResources(projectId)
        setResources(data)
      }
    }
    loadResources()
  }, [projectId])

  // Loading state
  if (loading) {
    return (
      <LoadingScreen />
    )
  }

  return Object.keys(project).length > 0 ? (
    <div className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
      <p className="font-Roboto text-xs uppercase tracking-[0.2em] text-chalk">
        Timeline & materials
      </p>
      <h1 className="mt-1 font-Jakarta text-2xl font-black uppercase text-concrete md:text-3xl">
        Schedule
      </h1>

      <section className="mt-5 rounded-lg border border-line bg-panel p-4">
        <Progress progress={project.progress} />
        <div className="mt-3 flex w-full justify-between font-Roboto text-xs uppercase tracking-widest text-steel">
          <div>Start: {extractDate(project.start_date)}</div>
          <div>Finish: {extractDate(workingProjectSumAndDate.workingProjectFinishDate)}</div>
        </div>
        <Link
          href="/project-schedule/gantt-chart"
          className="mt-4 block w-full rounded-lg bg-safety px-4 py-2.5 text-center font-Roboto text-xs uppercase tracking-widest text-white md:w-fit"
        >
          Open Gantt chart
        </Link>
      </section>

      {/* Site Delivery & Resource Register Section */}
      <section className="mt-8">
        <div className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-Jakarta text-xs font-semibold uppercase tracking-[0.2em] text-chalk">
              Site Logistics & Receipt
            </p>
            <h2 className="mt-0.5 font-Jakarta text-xl font-bold uppercase text-concrete">
              Site Delivery & Resource Register
            </h2>
            <p className="mt-1 font-Jakarta text-xs text-steel">
              An official ledger documenting materials, equipment, and plant machinery received and actively deployed on site.
            </p>
          </div>

          {/* Delivery Overview Badges */}
          <div className="mt-3 flex flex-wrap items-center gap-2 md:mt-0">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-1.5 font-Jakarta text-xs font-medium text-concrete shadow-sm">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              Materials Received: <strong className="tabular-nums">{resources.filter((r) => r.resource_group === 'Materials').length}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-1.5 font-Jakarta text-xs font-medium text-concrete shadow-sm">
              <span className="h-2 w-2 rounded-full bg-safety" />
              Plant & Equipment: <strong className="tabular-nums">{resources.filter((r) => r.resource_group === 'Tools').length}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-1.5 font-Jakarta text-xs font-medium text-concrete shadow-sm">
              Total Logged: <strong className="tabular-nums">{resources.length}</strong>
            </span>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-line bg-panel p-4 shadow-sm">
          <NewResourceForm
            projectId={projectId}
            onAdded={(newResource) => setResources([...resources, newResource])}
          />
        </div>
        <Resources resources={resources} setResources={setResources} />
      </section>
    </div>
  ) : (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
      <h1 className="max-w-md rounded-lg border-2 border-safety bg-safety/10 p-6 text-center font-Roboto text-lg font-bold text-safety">
        Add and Select a Project{' '}
        <Link className="underline" href="/all-jobs">
          Here
        </Link>{' '}
        to access the Schedules
      </h1>
    </div>
  )
}

export default ProjectSchedulePage
