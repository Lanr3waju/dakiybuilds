'use client'

import { useContext, useState } from 'react'
import { logsTable } from './supabaseTables'
import { DakiyStore } from '@/context/context'
import { useToast } from '../utils/Toast'
import { Groups, Tag } from '@mui/icons-material'

const WEATHER_OPTIONS = [
  { label: 'Clear / Sunny', icon: '☀️' },
  { label: 'Rain / Wet', icon: '🌧️' },
  { label: 'High Wind', icon: '💨' },
  { label: 'Extreme Heat', icon: '🔥' },
  { label: 'Freezing / Snow', icon: '❄️' },
]

const QUICK_TAGS = [
  '#Inspection',
  '#MaterialDelivery',
  '#ConcretePour',
  '#Framing',
  '#MEP',
  '#WeatherDelay',
  '#SafetyBriefing',
]

const AddLogs = ({ setAddLog, setLog, log }) => {
  const [isLoading, setIsLoading] = useState(false)
  const [weather, setWeather] = useState('Clear / Sunny')
  const [crewCount, setCrewCount] = useState('')
  const [selectedTags, setSelectedTags] = useState([])
  const { project, isDemo } = useContext(DakiyStore)
  const { showToast } = useToast()

  const handleTextAreaChange = ({ target }) => {
    const { name, value } = target
    setLog({ ...log, [name]: value })
  }

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  const validateForm = () => {
    const { logBody, logTitle } = log
    return Boolean(logBody?.trim() && logTitle?.trim())
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validateForm()) return

    if (isDemo) {
      window.dispatchEvent(
        new CustomEvent('dakiy-demo-guard', {
          detail: {
            action: 'record a daily site log',
            trigger: 'mutation',
          },
        })
      )
      return
    }

    setIsLoading(true)

    // Build structured site conditions header if weather/crew/tags are specified
    const metadataParts = []
    if (weather) metadataParts.push(`Weather: ${weather}`)
    if (crewCount) metadataParts.push(`Manpower: ${crewCount} crew on site`)
    if (selectedTags.length > 0) metadataParts.push(`Tags: ${selectedTags.join(' ')}`)

    let compiledBody = log.logBody.trim()
    if (metadataParts.length > 0) {
      compiledBody = `[Site Conditions: ${metadataParts.join(' | ')}]\n\n${compiledBody}`
    }

    const payload = {
      logTitle: log.logTitle.trim(),
      logBody: compiledBody,
    }

    const error = await logsTable(payload, project.id)
    const errorMessage = error?.message

    setIsLoading(false)
    if (!errorMessage) {
      showToast('Daily site log recorded successfully', 'success')
      setLog({ logTitle: '', logBody: '' })
      setAddLog(false)
    } else {
      showToast(`${errorMessage} Try again!`, 'error')
    }
  }

  return (
    <form className="w-full" onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="font-Jakarta text-xs font-semibold uppercase tracking-wider text-steel">
            Log Title / Shift Summary *
          </label>
          <input
            name="logTitle"
            className="input input-bordered mt-1.5 w-full bg-canvas font-Jakarta text-sm text-concrete focus:border-safety"
            maxLength="40"
            value={log.logTitle}
            placeholder="e.g. Level 2 Slab Pour, Shift A"
            aria-label="Enter log title"
            onChange={handleTextAreaChange}
            required
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 font-Jakarta text-xs font-semibold uppercase tracking-wider text-steel">
            <Groups fontSize="inherit" /> Manpower (Crew Count On Site)
          </label>
          <input
            type="number"
            min="0"
            max="500"
            value={crewCount}
            onChange={(e) => setCrewCount(e.target.value)}
            className="input input-bordered mt-1.5 w-full bg-canvas font-Roboto text-sm tabular-nums text-concrete focus:border-safety"
            placeholder="e.g. 14 tradesmen"
          />
        </div>
      </div>

      {/* Weather Selector */}
      <div className="mt-4">
        <label className="font-Jakarta text-xs font-semibold uppercase tracking-wider text-steel">
          Site Weather Condition
        </label>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {WEATHER_OPTIONS.map((opt) => (
            <button
              type="button"
              key={opt.label}
              onClick={() => setWeather(opt.label)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-Jakarta text-xs font-medium transition-all ${
                weather === opt.label
                  ? 'border-safety bg-safety/15 text-safety font-bold'
                  : 'border-line bg-canvas text-steel hover:text-concrete hover:border-steel'
              }`}
            >
              <span>{opt.icon}</span>
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Tags */}
      <div className="mt-4">
        <label className="flex items-center gap-1 font-Jakarta text-xs font-semibold uppercase tracking-wider text-steel">
          <Tag fontSize="inherit" /> Quick Site Tags
        </label>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {QUICK_TAGS.map((tag) => (
            <button
              type="button"
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`rounded-lg border px-2.5 py-1 font-Mono text-[11px] transition-all ${
                selectedTags.includes(tag)
                  ? 'border-chalk bg-chalk/15 text-chalk font-semibold'
                  : 'border-line bg-canvas text-steel hover:text-concrete'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Textarea */}
      <div className="mt-4">
        <label className="font-Jakarta text-xs font-semibold uppercase tracking-wider text-steel">
          Site Notes & Progress Details *
        </label>
        <textarea
          name="logBody"
          aria-label="Enter logs"
          className="textarea textarea-bordered mt-1.5 w-full bg-canvas p-3 font-Jakarta text-sm text-concrete focus:border-safety"
          rows={5}
          value={log.logBody}
          onChange={handleTextAreaChange}
          placeholder="Describe completed work, delays, safety observations, deliveries, or subcontractor performance..."
          required
        />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="font-Jakarta text-xs text-steel">
          * Logs are indexed into AI Daily Forecasts & Reports
        </span>
        <button
          type="submit"
          disabled={isLoading || !validateForm()}
          className="rounded-xl bg-safety px-6 py-2.5 font-Jakarta text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isLoading ? (
            <span className="loading loading-dots loading-sm"></span>
          ) : (
            'Record Log'
          )}
        </button>
      </div>
    </form>
  )
}

export default AddLogs
