'use client'
import { useContext, useEffect, useState } from 'react'
import AddButon from '../utils/AddButon'
import Link from 'next/link'
import Progress from '../utils/Progress'
import { DakiyStore } from '@/context/context'
import { LocationOnSharp, PersonSharp, EventSharp } from '@mui/icons-material'

function AllJobs() {
  const { projects } = useContext(DakiyStore)
  const [allProjects, setAllProjects] = useState(projects)

  useEffect(() => {
    setAllProjects(projects)
  }, [projects])

  return (
    <div className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
      {allProjects ? (
        <section>
          <p className="font-Roboto text-xs uppercase tracking-[0.2em] text-chalk">
            Every project, one place
          </p>
          <h1 className="mt-1 font-Jakarta text-2xl font-black uppercase text-concrete md:text-3xl">
            Jobs
          </h1>

          <div className="mt-5 max-w-xs">
            <AddButon addText="Add Job" route="add-job" />
          </div>

          {projects.length === 0 ? (
            <p className="mt-6 rounded-lg border border-line bg-panel p-6 text-center font-Roboto text-sm text-steel">
              No projects yet. Add your first job to get started.
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {projects.map(({ id, name, type, progress, start_date, client_name, location }) => (
                <li
                  key={id}
                  className="flex flex-col justify-between rounded-lg border border-line bg-panel p-4"
                >
                  <div>
                    <p className="font-Roboto text-[10px] uppercase tracking-widest text-chalk">
                      {type || 'Project'}
                    </p>
                    <h2 className="mt-1 font-Jakarta text-lg font-bold uppercase text-concrete">
                      {name}
                    </h2>

                    <div className="mt-3 flex flex-col gap-1.5 font-Roboto text-sm text-steel">
                      {location && (
                        <span className="flex items-center gap-1.5">
                          <LocationOnSharp fontSize="inherit" /> {location}
                        </span>
                      )}
                      {client_name && (
                        <span className="flex items-center gap-1.5">
                          <PersonSharp fontSize="inherit" /> {client_name}
                        </span>
                      )}
                      {start_date && (
                        <span className="flex items-center gap-1.5">
                          <EventSharp fontSize="inherit" /> Started {start_date}
                        </span>
                      )}
                    </div>

                    <Progress progress={progress} />
                  </div>

                  <Link
                    href={`/all-jobs/${id}`}
                    className="mt-4 block rounded-lg border border-chalk px-4 py-2 text-center font-Roboto text-xs uppercase tracking-widest text-chalk transition-colors hover:bg-chalk hover:text-white"
                  >
                    Open project
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <h1 className="rounded-lg border-2 border-safety bg-safety/10 p-6 text-center font-Roboto text-lg font-bold text-safety">
          Add or Select a Project to Access the Project&apos;s Logs
        </h1>
      )}
    </div>
  )
}

export default AllJobs
