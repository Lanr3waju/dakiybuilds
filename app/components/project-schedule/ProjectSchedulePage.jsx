'use client'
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
      <div className="flex h-screen flex-col items-center justify-center bg-transparent">
        <span className="loading loading-dots loading-lg"></span>
        <p className="mt-4 text-lg">Fetching your project schedule, please hold on...</p>
      </div>
    )
  }

  return Object.keys(project).length > 0 ? (
    <div className="bg-blueprint-grid min-h-screen bg-ink p-4 md:p-6">
      <p className="font-Mono text-xs uppercase tracking-[0.2em] text-chalk">
        Timeline & materials
      </p>
      <h1 className="mt-1 font-Shoulders text-2xl font-black uppercase text-concrete md:text-3xl">
        Schedule
      </h1>

      <section className="mt-5 rounded-sm border border-line bg-panel p-4">
        <Progress progress={project.progress} />
        <div className="mt-3 flex w-full justify-between font-Mono text-xs uppercase tracking-widest text-steel">
          <div>Start: {extractDate(project.start_date)}</div>
          <div>Finish: {extractDate(workingProjectSumAndDate.workingProjectFinishDate)}</div>
        </div>
        <Link
          href="/project-schedule/gantt-chart"
          className="mt-4 block w-full rounded-sm bg-safety px-4 py-2.5 text-center font-Mono text-xs uppercase tracking-widest text-ink md:w-fit"
        >
          Open Gantt chart
        </Link>
      </section>

      <section className="mt-6">
        <p className="font-Mono text-xs uppercase tracking-widest text-chalk">
          Resource Sheet
        </p>
        <div className="mt-3 rounded-sm border border-line bg-panel p-4">
          <NewResourceForm
            projectId={projectId}
            onAdded={(newResource) => setResources([...resources, newResource])}
          />
        </div>
        <Resources resources={resources} setResources={setResources} />
      </section>
    </div>
  ) : (
    <div className="flex min-h-screen items-center justify-center bg-ink p-4">
      <h1 className="max-w-md rounded-sm border-2 border-safety bg-safety/10 p-6 text-center font-Plex text-lg font-bold text-safety">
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
