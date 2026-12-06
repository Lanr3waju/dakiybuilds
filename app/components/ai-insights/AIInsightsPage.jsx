'use client'
import { useContext, useState } from 'react'
import { DakiyStore } from '@/context/context'
import { usePermissions } from '../utils/usePermissions'
import LoadingScreen from '../utils/LoadingScreen'
import ForecastTab from './ForecastTab'
import SummaryTab from './SummaryTab'
import ChatTab from './ChatTab'
import ReportGeneratorTab from './ReportGeneratorTab'
import ProjectEmptyState from '../utils/ProjectEmptyState'
import { AssessmentOutlined, Timeline, ChatBubbleOutline, Summarize } from '@mui/icons-material'

const TABS = [
  { key: 'forecast', label: 'Forecast', icon: Timeline },
  { key: 'summary', label: 'Summary', icon: Summarize },
  { key: 'reports', label: 'Reports', icon: AssessmentOutlined },
  { key: 'chat', label: 'Chat', icon: ChatBubbleOutline },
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
      <ProjectEmptyState
        title="No Project Selected for AI Analysis"
        description="Select or create a project to generate predictive forecasts, daily site summaries, executive client reports, and chat with AI."
      />
    )
  }

  if (!ai_view) {
    return (
      <main className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
        <p className="font-Jakarta text-sm text-steel">
          You don&apos;t have access to AI Insights on this project. Ask a project admin to
          grant the &quot;View AI summaries, forecasts, and chat&quot; permission.
        </p>
      </main>
    )
  }

  return (
    <main className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
      {/* Top Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-Jakarta text-xs font-semibold uppercase tracking-[0.2em] text-chalk">
            {project.name}
          </p>
          <h1 className="mt-1 font-Jakarta text-2xl font-black uppercase text-concrete md:text-3xl">
            AI Insights & Reports
          </h1>
        </div>

        {activeTab !== 'reports' && (
          <button
            onClick={() => setActiveTab('reports')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-panel px-3.5 py-2 font-Jakarta text-xs font-bold text-concrete shadow-sm transition-all hover:border-safety hover:text-safety"
          >
            <AssessmentOutlined fontSize="small" className="text-safety" />
            Generate Project Report
          </button>
        )}
      </div>

      {/* Tabs Bar */}
      <div className="mt-5 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 font-Jakarta text-xs font-bold uppercase tracking-wider transition-colors ${
                isActive
                  ? 'border-safety bg-safety/5 text-safety'
                  : 'border-transparent text-steel hover:bg-canvas/50 hover:text-concrete'
              }`}
            >
              <Icon fontSize="small" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab Panels */}
      <div className="mt-5 rounded-xl border border-line bg-panel p-5 shadow-sm">
        {activeTab === 'forecast' && <ForecastTab projectId={project.id} />}
        {activeTab === 'summary' && <SummaryTab projectId={project.id} />}
        {activeTab === 'reports' && <ReportGeneratorTab projectId={project.id} />}
        {activeTab === 'chat' && <ChatTab projectId={project.id} />}
      </div>
    </main>
  )
}

export default AIInsightsPage
