'use client'

import { usePathname } from 'next/navigation'
import { useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import { getProjectsPlus } from '../supabaseTables'
import { DakiyStore } from '@/context/context'
import addCommasToMoney from '@/app/components/utils/addCommasToNos'
import extractDate from '@/app/components/utils/extractDateFromTimestamp'

function ProjectUpdateComponent() {
  const pathname = usePathname()
  const [projectUpates, setProjectUpdates] = useState([])
  const {
    projectSumAndDate: { projectContractSum, projectFinishDate },
    setCurrentProjectId,
    project,
  } = useContext(DakiyStore)
  const currency = project?.currency || 'USD'

  useEffect(() => {
    const getProjectUpdates = async () => {
      const parts = pathname.split('/')
      const projectId = parts[parts.length - 2]
      setCurrentProjectId(projectId)
      const results = await getProjectsPlus(projectId)
      if (results) {
        setProjectUpdates(results)
      }
    }
    getProjectUpdates()
  }, [pathname])

  return (
    <div className="bg-blueprint-grid min-h-screen bg-ink p-4 md:p-6">
      <Link
        href={`/all-jobs/${project?.id}`}
        className="font-Mono text-xs uppercase tracking-widest text-steel underline hover:text-chalk"
      >
        ← Back to project
      </Link>

      <p className="mt-4 font-Mono text-xs uppercase tracking-[0.2em] text-chalk">
        Revision history
      </p>
      <h1 className="mt-1 font-Shoulders text-2xl font-black uppercase text-concrete md:text-3xl">
        Progress Updates
      </h1>

      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-sm border border-line bg-panel p-4">
          <p className="font-Mono text-xs uppercase tracking-widest text-steel">
            Latest Contract Sum
          </p>
          <p className="mt-1 font-Mono text-2xl tabular-nums text-concrete">
            {currency} {addCommasToMoney(projectContractSum)}
          </p>
        </div>
        <div className="rounded-sm border border-line bg-panel p-4">
          <p className="font-Mono text-xs uppercase tracking-widest text-steel">
            Latest Finish Date
          </p>
          <p className="mt-1 font-Mono text-2xl tabular-nums text-concrete">
            {projectFinishDate}
          </p>
        </div>
      </div>

      <ul className="mt-6 flex flex-col gap-4">
        {projectUpates?.length === 0 ? (
          <p className="rounded-sm border border-line bg-panel p-6 text-center font-Plex text-sm text-steel">
            No variations recorded yet. Use &quot;Record a Variation&quot; on the Project
            Settings page to log the first one.
          </p>
        ) : (
          projectUpates?.map(
            ({
              id,
              subsequent_payments,
              description,
              new_contract_sum,
              new_finish_date,
              created_at,
            }) => (
              <li
                key={id}
                className="rounded-sm border border-line bg-panel p-4"
              >
                <p className="font-Mono text-xs uppercase tracking-widest text-steel">
                  {extractDate(created_at)}
                </p>
                {subsequent_payments && subsequent_payments !== '0' && (
                  <p className="mt-2 font-Plex text-sm text-concrete">
                    <span className="block font-Mono text-xs uppercase tracking-widest text-chalk">
                      Payment made by the client
                    </span>
                    {currency} {addCommasToMoney(subsequent_payments)}
                  </p>
                )}
                {new_contract_sum && new_contract_sum !== '0' && (
                  <p className="mt-2 font-Plex text-sm text-concrete">
                    <span className="block font-Mono text-xs uppercase tracking-widest text-chalk">
                      New contract sum agreed
                    </span>
                    {currency} {addCommasToMoney(new_contract_sum)}
                  </p>
                )}
                {new_finish_date && (
                  <p className="mt-2 font-Plex text-sm text-concrete">
                    <span className="block font-Mono text-xs uppercase tracking-widest text-chalk">
                      New finish date agreed
                    </span>
                    {new_finish_date}
                  </p>
                )}
                {description && (
                  <p className="mt-2 font-Plex text-sm text-steel">{description}</p>
                )}
              </li>
            )
          )
        )}
      </ul>
    </div>
  )
}
export default ProjectUpdateComponent
