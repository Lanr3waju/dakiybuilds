'use client'

import { useContext } from 'react'
import Link from 'next/link'
import { DakiyStore } from '@/context/context'
import { updateCurrentProject } from '@/context/supabaseTables'
import { getAcronym } from './getAcronym'
import {
  AddCircleOutline,
  BusinessCenterRounded,
  FolderOpenOutlined,
  ArrowForward,
} from '@mui/icons-material'

export default function ProjectEmptyState({
  title = 'No Active Project Selected',
  description = 'Select an existing job from your workspace or create a new project to start managing timelines, finances, and site logs.',
}) {
  const { projects, project, setProject, setCurrentProjectId } = useContext(DakiyStore)

  const handleSelectProject = async (p) => {
    setProject(p)
    setCurrentProjectId(p.id)
    await updateCurrentProject(p.id)
  }

  const hasProjects = Array.isArray(projects) && projects.length > 0

  return (
    <div className="flex min-h-[70vh] items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-2xl border border-line bg-panel p-6 shadow-xl md:p-8">
        {/* Blueprint icon badge */}
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-safety/30 bg-safety/10 text-safety">
          <FolderOpenOutlined fontSize="large" />
        </div>

        <div className="mt-5 text-center">
          <h2 className="font-Jakarta text-xl font-black uppercase tracking-wide text-concrete md:text-2xl">
            {title}
          </h2>
          <p className="mt-2 font-Jakarta text-xs text-steel md:text-sm">
            {description}
          </p>
        </div>

        {/* Existing Projects Quick-Select */}
        {hasProjects ? (
          <div className="mt-6 border-t border-line pt-6">
            <p className="font-Mono text-xs font-semibold uppercase tracking-widest text-steel">
              Select From Your Projects:
            </p>
            <div className="mt-3 flex max-h-56 flex-col gap-2 overflow-y-auto pr-1">
              {projects.map((p) => {
                const isSelected = project?.id === p.id
                return (
                  <button
                    key={p.id}
                    onClick={() => handleSelectProject(p)}
                    className={`group flex items-center justify-between rounded-xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-safety bg-safety/10 text-safety'
                        : 'border-line bg-canvas hover:border-steel hover:bg-line/20'
                    }`}
                  >
                    <div className="flex items-center gap-3 truncate">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-panel font-Mono text-xs font-bold text-chalk">
                        {getAcronym(p.name)}
                      </span>
                      <div className="truncate">
                        <p className="truncate font-Jakarta text-sm font-bold text-concrete group-hover:text-safety">
                          {p.name}
                        </p>
                        <p className="font-Jakarta text-xs text-steel">
                          {p.type || 'General Project'} • {p.progress || 0}% Complete
                        </p>
                      </div>
                    </div>
                    <ArrowForward
                      fontSize="small"
                      className="text-steel transition-transform group-hover:translate-x-1 group-hover:text-concrete"
                    />
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row">
          <Link
            href="/add-job"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-safety px-4 py-3 font-Jakarta text-xs font-bold uppercase tracking-wider text-ink shadow-md transition-all hover:opacity-90 hover:shadow-lg"
          >
            <AddCircleOutline fontSize="small" />
            Create New Project
          </Link>
          <Link
            href="/all-jobs"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-canvas px-4 py-3 font-Jakarta text-xs font-bold uppercase tracking-wider text-concrete transition-colors hover:border-steel hover:text-white"
          >
            <BusinessCenterRounded fontSize="small" />
            View All Jobs
          </Link>
        </div>
      </div>
    </div>
  )
}
