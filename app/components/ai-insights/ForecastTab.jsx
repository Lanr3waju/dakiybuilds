'use client'
import { useEffect, useState } from 'react'
import { generateForecast, getForecastHistory } from '../ai/actions'
import { useToast } from '../utils/Toast'

const HORIZONS = [
  { key: 'day', label: 'Day' },
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'year', label: 'Year' },
  { key: 'project', label: 'Whole Project' },
]

const STATUS_STYLES = {
  on_track: 'text-chalk border-chalk/40 bg-chalk/10',
  at_risk: 'text-safety border-safety/40 bg-safety/10',
  behind_schedule: 'text-red-700 border-red-400/40 bg-red-400/10',
  not_feasible: 'text-red-700 border-red-400/40 bg-red-400/10',
  blocked: 'text-red-700 border-red-400/40 bg-red-400/10',
  none: 'text-steel border-line bg-line/10',
}

const SEVERITY_STYLES = {
  low: 'text-steel',
  medium: 'text-safety',
  high: 'text-red-700',
}

function ForecastResult({ forecast }) {
  const { content } = forecast
  return (
    <div className="mt-4 rounded-lg border border-line bg-canvas p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-lg border px-2 py-1 font-Roboto text-xs uppercase tracking-widest ${STATUS_STYLES[content.feasibilityStatus] || STATUS_STYLES.none}`}
        >
          {content.feasibilityStatus?.replace('_', ' ')}
        </span>
        <span className="font-Roboto text-xs text-steel">
          Generated {new Date(forecast.created_at).toLocaleString()}
        </span>
      </div>
      <p className="mt-3 font-Roboto text-sm text-concrete">{content.summary}</p>
      <p className="mt-2 font-Roboto text-sm text-steel">{content.feasibilityReason}</p>

      {content.nextMilestoneStatus?.name && (
        <div className="mt-4 rounded-lg border border-line bg-panel p-3">
          <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
            Next Milestone
          </p>
          <p className="mt-1 font-Roboto text-sm text-concrete">
            {content.nextMilestoneStatus.name} — due {content.nextMilestoneStatus.dueDate}
          </p>
          <span
            className={`mt-2 inline-block rounded-lg border px-2 py-0.5 font-Roboto text-xs uppercase tracking-widest ${STATUS_STYLES[content.nextMilestoneStatus.status] || STATUS_STYLES.none}`}
          >
            {content.nextMilestoneStatus.status?.replace('_', ' ')}
          </span>
          {content.nextMilestoneStatus.reason && (
            <p className="mt-2 font-Roboto text-sm text-steel">
              {content.nextMilestoneStatus.reason}
            </p>
          )}
        </div>
      )}

      {content.risks?.length > 0 && (
        <div className="mt-4">
          <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">Risks</p>
          <div className="mt-2 flex flex-col gap-2">
            {content.risks.map((risk, i) => (
              <div key={i} className="rounded-lg border border-line bg-panel p-3">
                <p className={`font-Roboto text-sm font-semibold ${SEVERITY_STYLES[risk.severity] || 'text-concrete'}`}>
                  {risk.severity?.toUpperCase()} — {risk.description}
                </p>
                {risk.mitigation && (
                  <p className="mt-1 font-Roboto text-xs text-steel">
                    Mitigation: {risk.mitigation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function ForecastTab({ projectId }) {
  const [horizon, setHorizon] = useState('week')
  const [loading, setLoading] = useState(false)
  const [current, setCurrent] = useState(null)
  const [history, setHistory] = useState([])
  const { showToast } = useToast()

  useEffect(() => {
    const load = async () => {
      const past = await getForecastHistory(projectId, horizon)
      setHistory(past)
      setCurrent(past[0] || null)
    }
    load()
  }, [projectId, horizon])

  const handleGenerate = async () => {
    setLoading(true)
    let result
    try {
      result = await generateForecast(projectId, horizon)
    } catch (err) {
      // A Server Action call can reject outright (network drop,
      // platform-level timeout/gateway error) rather than resolving
      // with the {data, error} shape it normally returns - without
      // this catch, that used to throw an uncaught "Cannot
      // destructure property 'data' of undefined" and leave the
      // button stuck on "Generating..." forever.
      setLoading(false)
      showToast('Something went wrong generating the forecast. Please try again.', 'error')
      return
    }
    setLoading(false)
    const { data, error } = result
    if (error) {
      showToast(error.message, 'error')
      return
    }
    setCurrent(data)
    setHistory([data, ...history])
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {HORIZONS.map((h) => (
          <button
            key={h.key}
            onClick={() => setHorizon(h.key)}
            className={`rounded-lg border px-3 py-1.5 font-Roboto text-xs uppercase tracking-widest transition-colors ${
              horizon === h.key
                ? 'border-safety bg-safety/10 text-safety'
                : 'border-line text-steel hover:text-concrete'
            }`}
          >
            {h.label}
          </button>
        ))}
      </div>

      <button
        onClick={handleGenerate}
        disabled={loading}
        className="mt-4 rounded-lg bg-safety px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:opacity-40"
      >
        {loading ? 'Generating…' : `Generate ${HORIZONS.find((h) => h.key === horizon)?.label} Forecast`}
      </button>

      {!current && !loading && (
        <p className="mt-4 font-Roboto text-sm text-steel">
          No {horizon} forecast yet — generate one above.
        </p>
      )}

      {current && <ForecastResult forecast={current} />}

      {history.length > 1 && (
        <div className="mt-6">
          <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
            Previous {HORIZONS.find((h) => h.key === horizon)?.label} Forecasts
          </p>
          <div className="mt-2 flex flex-col gap-1">
            {history.slice(1).map((f) => (
              <button
                key={f.id}
                onClick={() => setCurrent(f)}
                className="rounded-lg border border-line px-3 py-2 text-left font-Roboto text-xs text-steel hover:text-concrete"
              >
                {new Date(f.created_at).toLocaleString()} — {f.content.feasibilityStatus?.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ForecastTab
