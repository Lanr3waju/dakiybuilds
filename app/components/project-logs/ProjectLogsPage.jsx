'use client'
import { useContext, useEffect, useState } from 'react'
import AddLogs from './AddLogs'
import { getLogs } from './supabaseTables'
import Link from 'next/link'
import { DakiyStore } from '@/context/context'
import ProjectLogByTitles from './ProjectLogByTitles'

function ProjectLogsPage() {
  const initialLogData = { logBody: '', logTitle: '' }
  const [addLog, setAddLog] = useState(false)
  const [log, setLog] = useState(initialLogData)
  const { project, loading, setLogs } = useContext(DakiyStore)

  const handleAddLog = () => {
    setAddLog(!addLog)
  }

  // Updates the logs state in the context state when a new log is added
  async function updateLogs() {
    if (project) {
      const logs = await getLogs(project.id)
      setLogs(logs)
    }
  }

  useEffect(() => {
    updateLogs()
  }, [addLog, project])

  // Loading state
  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-transparent">
        <span className="loading loading-dots loading-lg"></span>
        <p className="mt-4 text-lg">Fetching your project logs, please hold on...</p>
      </div>
    )
  }

  return (
    <>
      {Object.keys(project).length > 0 ? (
        <div className="bg-blueprint-grid min-h-screen bg-ink p-4 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-Mono text-xs uppercase tracking-[0.2em] text-chalk">
                Site record
              </p>
              <h1 className="mt-1 font-Shoulders text-2xl font-black uppercase text-concrete md:text-3xl">
                Logs
              </h1>
            </div>
            <button
              onClick={handleAddLog}
              className="rounded-sm bg-safety px-4 py-2.5 font-Mono text-xs uppercase tracking-widest text-ink"
            >
              {addLog ? 'Close form' : '+ Add new log'}
            </button>
          </div>

          {addLog && (
            <div className="mt-4 rounded-sm border border-line bg-panel p-4">
              <AddLogs setAddLog={setAddLog} log={log} setLog={setLog} />
            </div>
          )}

          <ProjectLogByTitles />
        </div>
      ) : (
        <div className="flex min-h-screen items-center justify-center bg-ink p-4">
          <h1 className="max-w-md rounded-sm border-2 border-safety bg-safety/10 p-6 text-center font-Plex text-lg font-bold text-safety">
            Add and Select a Project{' '}
            <Link className="underline" href="/all-jobs">
              Here
            </Link>{' '}
            to access the Logs
          </h1>
        </div>
      )}
    </>
  )
}

export default ProjectLogsPage
