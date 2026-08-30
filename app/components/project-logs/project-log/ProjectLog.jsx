'use client'
import { useContext, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { getLoggerName, getLogs } from '../supabaseTables'
import EditIcon from '@mui/icons-material/Edit'
import UpdateLogForm from './UpdateLogForm'
import { DakiyStore } from '@/context/context'
import extractDate from '../../utils/extractDateFromTimestamp'

function ProjectLog() {
  const { projects, project } = useContext(DakiyStore)
  const [log, setLog] = useState({})
  const [updateLog, setUpdateLog] = useState(false)
  const [newLog, setNewLog] = useState('')
  const [loggerName, setLoggerName] = useState('')
  const currentLogID = usePathname().replace('/project-logs/', '')

  async function loadLog() {
    const logs = await getLogs(project.id)
    const log = logs?.find((log) => log.id === currentLogID)

    if (log) {
      setLog(log)
      const loggerName = await getLoggerName(currentLogID)
      setLoggerName(loggerName)
    } else {
      console.error(`Log with ID ${currentLogID} not found`)
    }
  }

  function editLog() {
    setUpdateLog(true)
    setNewLog(log.note)
  }

  useEffect(() => {
    loadLog()
  }, [projects, project])

  return (
    <div className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
      <section className="mx-auto max-w-2xl rounded-lg border border-line bg-panel p-5">
        <header className="flex items-start justify-between gap-3">
          <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete">
            {log?.title}
          </h2>
          <button
            disabled={updateLog}
            onClick={editLog}
            className="rounded-lg border border-line p-1.5 text-steel transition-colors hover:text-chalk disabled:cursor-not-allowed disabled:opacity-40"
          >
            <EditIcon fontSize="small" />
          </button>
        </header>

        {updateLog ? (
          <UpdateLogForm
            setNewLog={setNewLog}
            setUpdateLog={setUpdateLog}
            newLog={newLog}
            currentLogID={currentLogID}
            log={log}
            setLog={setLog}
          />
        ) : (
          <p className="mt-4 font-Roboto leading-relaxed text-steel">
            {log?.note}
          </p>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-line pt-3 font-Roboto text-xs uppercase tracking-widest text-steel">
          <span>{extractDate(log?.created_at)}</span>
          <span>
            Logged by <span className="text-chalk">{loggerName}</span>
          </span>
        </div>
      </section>
    </div>
  )
}

export default ProjectLog
