import { useState, useContext } from 'react'
import { updateLog } from '../supabaseTables'
import { useToast } from '../../utils/Toast'
import { DakiyStore } from '@/context/context'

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
  const { isDemo } = useContext(DakiyStore)

  async function submitNewLog(e) {
    e.preventDefault()

    if (isDemo) {
      window.dispatchEvent(
        new CustomEvent('dakiy-demo-guard', {
          detail: {
            action: 'update daily site log',
            trigger: 'mutation',
          },
        })
      )
      return
    }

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
        className="mt-2 rounded-lg bg-safety px-4 py-2 font-Roboto text-xs uppercase tracking-widest text-white disabled:opacity-40"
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
