import { useContext, useState } from 'react'
import { logsTable } from './supabaseTables'
import { DakiyStore } from '@/context/context'
import { useToast } from '../utils/Toast'

const AddLogs = ({ setAddLog, setLog, log }) => {
  const [isLoading, setIsLoading] = useState(false)
  const { project } = useContext(DakiyStore)
  const { showToast } = useToast()

  const handleTextAreaChange = ({ target }) => {
    const { name, value } = target
    setLog({ ...log, [name]: value })
  }

  const validateForm = () => {
    const { logBody, logTitle } = log
    if (logBody && logTitle) {
      return true
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsLoading(true)
    if (validateForm()) {
      const error = await logsTable(log, project.id)
      const errorMessage = error?.message
      if (!errorMessage) {
        setIsLoading(false)
        showToast('Log successfully added', 'success')
        setAddLog(false)
      } else {
        setIsLoading(false)
        showToast(`${errorMessage} Try again!`, 'error')
      }
    }
  }

  return (
    <form className="w-full" onSubmit={handleSubmit}>
      <label className="font-Roboto text-xs uppercase tracking-widest text-steel">
        Log title
      </label>
      <input
        name="logTitle"
        className="input input-bordered mt-1 w-full max-w-md"
        maxLength="30"
        value={log.logTitle}
        placeholder="e.g. Concrete pour, Day 12"
        aria-label="Enter log title"
        onChange={handleTextAreaChange}
      />
      <label className="mt-4 block font-Roboto text-xs uppercase tracking-widest text-steel">
        Notes
      </label>
      <textarea
        name="logBody"
        aria-label="Enter logs"
        className="textarea textarea-bordered mt-1 w-full p-3"
        rows={5}
        value={log.logBody}
        onChange={handleTextAreaChange}
        placeholder="What happened on site today?"
      />
      <button
        disabled={isLoading || !validateForm()}
        className="mt-3 rounded-lg bg-safety px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isLoading ? (
          <span className="loading loading-dots loading-sm"></span>
        ) : (
          'Submit Log'
        )}
      </button>
    </form>
  )
}
export default AddLogs
