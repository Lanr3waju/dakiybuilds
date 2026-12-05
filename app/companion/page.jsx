'use client'
import { useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import FounderBadge from '../components/client-companion/FounderBadge'
import ProjectSetupForm from '../components/client-companion/ProjectSetupForm'
import StagePlanner from '../components/client-companion/StagePlanner'
import MilestoneGuard from '../components/client-companion/MilestoneGuard'
import InspectionChecklist from '../components/client-companion/InspectionChecklist'
import SaveSyncPrompt from '../components/client-companion/SaveSyncPrompt'
import { DEFAULT_STAGES, DEFAULT_MILESTONES, DEFAULT_INSPECTIONS } from '../components/client-companion/defaultData'
import { createClient } from '../components/utils/supabase/client'
import EngineeringOutlinedIcon from '@mui/icons-material/EngineeringOutlined'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined'
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import CloudDoneOutlinedIcon from '@mui/icons-material/CloudDoneOutlined'
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined'

const MessageFounderDrawer = dynamic(() => import('../components/client-companion/MessageFounderDrawer'), { ssr: false })

const STORAGE_KEY = 'dakiy_companion_plan'
const PROJECT_KEY = 'dakiy_project'

const TABS = [
  { id: 'stages', label: 'Stage Planner', Icon: EngineeringOutlinedIcon },
  { id: 'milestones', label: 'Milestone Guard', Icon: AccountBalanceWalletOutlinedIcon },
  { id: 'inspection', label: 'Site Inspection', Icon: FactCheckOutlinedIcon },
]

const defaultPlan = () => ({
  stages: DEFAULT_STAGES,
  milestones: DEFAULT_MILESTONES,
  variations: [],
  checklist: DEFAULT_INSPECTIONS,
  hasInteracted: false,
})

export default function CompanionPage() {
  const [project, setProject] = useState(null)
  const [plan, setPlan] = useState(null)
  const [activeTab, setActiveTab] = useState('stages')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [showSavePrompt, setShowSavePrompt] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const [authUser, setAuthUser] = useState(null)
  const [syncStatus, setSyncStatus] = useState('idle') // idle | saving | saved | error

  // Load from localStorage and check optional Supabase session
  useEffect(() => {
    let localProject = null
    let localPlan = null

    const savedProject = localStorage.getItem(PROJECT_KEY)
    const savedPlan = localStorage.getItem(STORAGE_KEY)
    if (savedProject) {
      try {
        localProject = JSON.parse(savedProject)
      } catch (err) {
        void err
      }
    }
    if (savedPlan) {
      try {
        const parsed = JSON.parse(savedPlan)
        localPlan = { ...defaultPlan(), ...parsed }
      } catch (err) {
        void err
      }
    }

    setProject(localProject)
    setPlan(localPlan || defaultPlan())
    setHydrated(true)

    const supabase = createClient()
    supabase.auth
      .getUser()
      .then(({ data: { user } }) => {
        if (!user) return
        setAuthUser(user)
        const remote = user.user_metadata?.dakiy_companion
        if (!localProject && remote?.project) {
          setProject(remote.project)
          localStorage.setItem(PROJECT_KEY, JSON.stringify(remote.project))
          if (remote.plan) {
            const mergedPlan = { ...defaultPlan(), ...remote.plan }
            setPlan(mergedPlan)
            localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedPlan))
          }
          setSyncStatus('saved')
        }
      })
      .catch((err) => {
        void err
      })
  }, [])

  // Persist plan to localStorage on change
  useEffect(() => {
    if (plan && hydrated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plan))
      if (plan.hasInteracted) {
        setShowSavePrompt(true)
      }
    }
  }, [plan, hydrated])

  const syncToSupabase = useCallback(
    async (projectToSync = project, planToSync = plan) => {
      if (!authUser || !projectToSync || !planToSync) return
      setSyncStatus('saving')
      try {
        const supabase = createClient()
        const { error } = await supabase.auth.updateUser({
          data: {
            dakiy_companion: {
              project: projectToSync,
              plan: planToSync,
              updatedAt: new Date().toISOString(),
            },
          },
        })
        setSyncStatus(error ? 'error' : 'saved')
      } catch (err) {
        void err
        setSyncStatus('error')
      }
    },
    [authUser, project, plan]
  )

  const updatePlanField = useCallback((key, updater) => {
    setPlan((prev) => {
      const base = prev || defaultPlan()
      const nextVal = typeof updater === 'function' ? updater(base[key]) : updater
      return { ...base, [key]: nextVal, hasInteracted: true }
    })
    setSyncStatus((s) => (s === 'saved' ? 'idle' : s))
  }, [])

  const handleProjectSetup = (p) => {
    const freshPlan = defaultPlan()
    setProject(p)
    setPlan(freshPlan)
    if (authUser) {
      syncToSupabase(p, freshPlan)
    }
  }

  const resetProject = () => {
    localStorage.removeItem(PROJECT_KEY)
    localStorage.removeItem(STORAGE_KEY)
    setProject(null)
    setPlan(defaultPlan())
    setShowSavePrompt(false)
    setSyncStatus('idle')
  }

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="animate-pulse text-sm text-steel">Loading your build plan…</div>
      </div>
    )
  }

  if (!project) {
    return <ProjectSetupForm onComplete={handleProjectSetup} />
  }

  const currencySymbol = project.currency?.symbol || '₦'

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      {/* Founder badge top bar */}
      <FounderBadge onMessageClick={() => setDrawerOpen(true)} />

      {/* Project header */}
      <div className="border-b border-line bg-panel">
        <div className="mx-auto flex max-w-4xl flex-wrap items-start justify-between gap-4 p-4">
          <div>
            <div className="mb-0.5 flex items-center gap-2">
              <HomeWorkOutlinedIcon className="text-safety" fontSize="small" />
              <h1 className="font-Jakarta text-lg font-bold text-concrete">{project.title}</h1>
            </div>
            <div className="flex flex-wrap gap-3 text-xs text-steel">
              {project.location && <span>📍 {project.location}</span>}
              {project.budget > 0 && (
                <span>💰 {currencySymbol}{Number(project.budget).toLocaleString()} target budget</span>
              )}
              {project.startDate && <span>📅 {project.startDate}</span>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {authUser ? (
              <>
                <button
                  onClick={() => syncToSupabase()}
                  disabled={syncStatus === 'saving'}
                  className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-400 transition-colors hover:bg-emerald-500/20 disabled:opacity-60"
                >
                  {syncStatus === 'saved' ? (
                    <CloudDoneOutlinedIcon style={{ fontSize: 14 }} />
                  ) : (
                    <CloudUploadOutlinedIcon style={{ fontSize: 14 }} />
                  )}
                  {syncStatus === 'saving'
                    ? 'Syncing…'
                    : syncStatus === 'saved'
                      ? 'Synced'
                      : syncStatus === 'error'
                        ? 'Retry Sync'
                        : 'Save to Cloud'}
                </button>
                <a
                  href="/auth/logout?next=/companion"
                  className="rounded-lg border border-line px-2.5 py-1.5 text-xs text-steel transition-colors hover:text-concrete"
                >
                  Sign out
                </a>
              </>
            ) : (
              <a
                href="/login?mode=signup"
                className="rounded-lg border border-safety/40 bg-safety/10 px-2.5 py-1.5 text-xs font-medium text-safety transition-colors hover:bg-safety/20"
              >
                Save & Sync Free
              </a>
            )}
            <button
              onClick={resetProject}
              className="flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs text-steel transition-colors hover:text-concrete"
            >
              <EditOutlinedIcon style={{ fontSize: 14 }} />
              New project
            </button>
          </div>
        </div>
      </div>

      {/* Tab nav */}
      <div className="sticky top-0 z-10 border-b border-line bg-panel">
        <div className="mx-auto max-w-4xl px-4">
          <div className="flex gap-1 overflow-x-auto py-2">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 font-Jakarta text-sm font-medium transition-all ${
                  activeTab === id
                    ? 'bg-safety text-canvas shadow-sm'
                    : 'text-steel hover:bg-canvas hover:text-concrete'
                }`}
              >
                <Icon fontSize="small" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab content */}
      <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
        {activeTab === 'stages' && (
          <StagePlanner
            stages={plan.stages}
            setStages={(updater) => updatePlanField('stages', updater)}
          />
        )}
        {activeTab === 'milestones' && (
          <MilestoneGuard
            milestones={plan.milestones}
            setMilestones={(updater) => updatePlanField('milestones', updater)}
            variations={plan.variations || []}
            setVariations={(updater) => updatePlanField('variations', updater)}
            currency={currencySymbol}
            targetBudget={project.budget || 0}
          />
        )}
        {activeTab === 'inspection' && (
          <InspectionChecklist
            checklist={plan.checklist}
            projectTitle={project.title}
            onUpdate={(checklist) => updatePlanField('checklist', checklist)}
          />
        )}
      </div>

      {/* Footer note */}
      <div className="border-t border-line bg-panel p-4 text-center text-xs text-steel/60">
        DakiyBuilds is 100% free — no sign-up required. Built from real construction site experience.{' '}
        <a href="https://dakiybuilds.online" className="text-safety hover:underline" target="_blank" rel="noopener noreferrer">
          Need structural calculations? →
        </a>
      </div>

      {/* Save sync prompt */}
      {showSavePrompt && !authUser && <SaveSyncPrompt plan={plan} isAuthenticated={false} />}

      {/* Message drawer */}
      <MessageFounderDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  )
}
