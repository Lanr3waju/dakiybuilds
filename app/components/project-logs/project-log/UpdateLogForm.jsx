import { useState } from 'react'
import { updateLog } from '../supabaseTables'
import { useToast } from '../../utils/Toast'

function UpdateLogForm({
  setNewLog,
  setUpdateLog,
  newLog,
  currentLogID,
  log,
  setLog,
}) {
  const [isLoading, setIsLoading] = useState(false)
  const { showToast } = useToast()

  async function submitNewLog(e) {
    e.preventDefault()
    setIsLoading(true)

    const error = await updateLog(currentLogID, newLog)
    if (error) {
      showToast(error, 'error')
      setIsLoading(false)
    } else {
      setLog({ ...log, note: newLog })
      setUpdateLog(false)
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={submitNewLog} className="mt-4">
      <textarea
        className="textarea textarea-bordered w-full text-sm"
        rows={5}
        onChange={(event) => setNewLog(event.target.value)}
        value={newLog}
      ></textarea>
      <button
        disabled={isLoading}
        className="mt-2 rounded-sm bg-safety px-4 py-2 font-Mono text-xs uppercase tracking-widest text-ink disabled:opacity-40"
      >
        {isLoading ? (
          <span className="loading loading-dots loading-sm"></span>
        ) : (
          'Update Log'
        )}
      </button>
    </form>
  )
}

export default UpdateLogForm
