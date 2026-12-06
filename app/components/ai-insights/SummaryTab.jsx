'use client'
import { useEffect, useState } from 'react'
import { getSummaries } from '../ai/actions'

function SummaryTab({ projectId }) {
  const [summaries, setSummaries] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const load = async () => {
      setSummaries(await getSummaries(projectId))
      setLoading(false)
    }
    load()
  }, [projectId])

  const filtered = summaries.filter((s) => filter === 'all' || s.period === filter)

  if (loading) {
    return <p className="font-Roboto text-sm text-steel">Loading summaries…</p>
  }

  return (
    <div>
      <div className="flex gap-2">
        {['all', 'daily', 'weekly'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg border px-3 py-1.5 font-Roboto text-xs uppercase tracking-widest transition-colors ${
              filter === f
                ? 'border-safety bg-safety/10 text-safety'
                : 'border-line text-steel hover:text-concrete'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-4 font-Roboto text-sm text-steel">
          No summaries yet — these are generated automatically once a day (weekly ones on
          Mondays). Check back tomorrow.
        </p>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          {filtered.map((s) => (
            <div key={s.id} className="rounded-lg border border-line bg-canvas p-4">
              <div className="flex items-center gap-2">
                <span className="rounded-lg border border-line px-2 py-0.5 font-Roboto text-xs uppercase tracking-widest text-steel">
                  {s.period}
                </span>
                <span className="font-Roboto text-xs text-steel">{s.period_date}</span>
              </div>
              <p className="mt-2 font-Roboto text-sm text-concrete">{s.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default SummaryTab
