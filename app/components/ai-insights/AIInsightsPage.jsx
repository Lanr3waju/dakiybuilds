'use client'
import { useContext, useState } from 'react'
import { DakiyStore } from '@/context/context'
import { usePermissions } from '../utils/usePermissions'
import LoadingScreen from '../utils/LoadingScreen'
import ForecastTab from './ForecastTab'
import SummaryTab from './SummaryTab'
import ChatTab from './ChatTab'

const TABS = [
  { key: 'forecast', label: 'Forecast' },
  { key: 'summary', label: 'Summary' },
  { key: 'chat', label: 'Chat' },
]

function AIInsightsPage() {
  const { project, loading: projectLoading } = useContext(DakiyStore)
  const { ai_view, loading: permissionsLoading } = usePermissions()
  const [activeTab, setActiveTab] = useState('forecast')

  if (projectLoading || permissionsLoading) {
    return <LoadingScreen />
  }

  if (!project?.id) {
    return (
      <main className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
        <p className="font-Roboto text-sm text-steel">
          Select a project to see its AI insights.
        </p>
      </main>
    )
  }

  if (!ai_view) {
    return (
      <main className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
        <p className="font-Roboto text-sm text-steel">
          You don&apos;t have access to AI Insights on this project. Ask a project admin to
          grant the &quot;View AI summaries, forecasts, and chat&quot; permission.
        </p>
      </main>
    )
  }

  return (
    <main className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
      <p className="font-Roboto text-xs uppercase tracking-[0.2em] text-chalk">
        {project.name}
      </p>
      <h1 className="mt-1 font-Jakarta text-2xl font-black uppercase text-concrete md:text-3xl">
        AI Insights
      </h1>

      <div className="mt-5 flex gap-2 border-b border-line">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`border-b-2 px-4 py-2.5 font-Roboto text-xs uppercase tracking-widest transition-colors ${
              activeTab === tab.key
                ? 'border-safety text-safety'
                : 'border-transparent text-steel hover:text-concrete'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-5 rounded-lg border border-line bg-panel p-4">
        {activeTab === 'forecast' && <ForecastTab projectId={project.id} />}
        {activeTab === 'summary' && <SummaryTab projectId={project.id} />}
        {activeTab === 'chat' && <ChatTab projectId={project.id} />}
      </div>
    </main>
  )
}

export default AIInsightsPage
