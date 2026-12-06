'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getSummaries } from '../../ai/actions'
import { usePermissions } from '../../utils/usePermissions'
import { AutoAwesome } from '@mui/icons-material'

function AIInsightsSummary({ projectId }) {
  const { ai_view, loading: permissionsLoading } = usePermissions()
  const [daily, setDaily] = useState(null)
  const [weekly, setWeekly] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!projectId || !ai_view) {
      setLoading(false)
      return
    }
    const load = async () => {
      const summaries = await getSummaries(projectId)
      setDaily(summaries.find((s) => s.period === 'daily') || null)
      setWeekly(summaries.find((s) => s.period === 'weekly') || null)
      setLoading(false)
    }
    load()
  }, [projectId, ai_view])

  if (permissionsLoading || !ai_view) return null

  return (
    <section className="rounded-lg border border-line bg-panel p-4">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 font-Roboto text-xs uppercase tracking-widest text-chalk">
          <AutoAwesome fontSize="small" /> AI Insights
        </p>
        <Link
          href="/ai-insights"
          className="font-Roboto text-xs uppercase tracking-widest text-safety hover:underline"
        >
          View all
        </Link>
      </div>

      {loading ? (
        <p className="mt-3 font-Roboto text-sm text-steel">Loading…</p>
      ) : (
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <p className="font-Roboto text-xs uppercase tracking-widest text-steel">
              Today
            </p>
            <p className="mt-1 font-Roboto text-sm text-concrete">
              {daily?.content || 'No summary yet - one is generated automatically each day.'}
            </p>
          </div>
          <div>
            <p className="font-Roboto text-xs uppercase tracking-widest text-steel">
              This Week
            </p>
            <p className="mt-1 font-Roboto text-sm text-concrete">
              {weekly?.content || 'No weekly summary yet - these are generated every Monday.'}
            </p>
          </div>
        </div>
      )}
    </section>
  )
}

export default AIInsightsSummary
