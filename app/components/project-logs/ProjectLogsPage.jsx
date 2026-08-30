'use client'
import LoadingScreen from '../utils/LoadingScreen'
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
      <LoadingScreen />
    )
  }

  return (
    <>
      {Object.keys(project).length > 0 ? (
        <div className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-Roboto text-xs uppercase tracking-[0.2em] text-chalk">
                Site record
              </p>
              <h1 className="mt-1 font-Jakarta text-2xl font-black uppercase text-concrete md:text-3xl">
                Logs
              </h1>
            </div>
            <button
              onClick={handleAddLog}
              className="rounded-lg bg-safety px-4 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white"
            >
              {addLog ? 'Close form' : '+ Add new log'}
            </button>
          </div>

          {addLog && (
            <div className="mt-4 rounded-lg border border-line bg-panel p-4">
              <AddLogs setAddLog={setAddLog} log={log} setLog={setLog} />
            </div>
          )}

          <ProjectLogByTitles />
        </div>
      ) : (
        <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
          <h1 className="max-w-md rounded-lg border-2 border-safety bg-safety/10 p-6 text-center font-Roboto text-lg font-bold text-safety">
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
