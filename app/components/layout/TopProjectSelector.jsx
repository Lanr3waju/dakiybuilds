'use client'

import { useContext, useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { DakiyStore } from '@/context/context'
import { updateCurrentProject } from '@/context/supabaseTables'
import { getAcronym } from '../utils/getAcronym'
import {
  KeyboardArrowDown,
  Search,
  Add,
  BusinessCenterRounded,
  FolderOpenOutlined,
  Notes,
  RequestQuote,
  CalendarMonth,
  AddCircleOutline,
} from '@mui/icons-material'

export default function TopProjectSelector({ isMobile = false }) {
  const { projects, project, setProject, setCurrentProjectId } = useContext(DakiyStore)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [quickActionOpen, setQuickActionOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const dropdownRef = useRef(null)
  const quickActionRef = useRef(null)

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false)
      }
      if (quickActionRef.current && !quickActionRef.current.contains(event.target)) {
        setQuickActionOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelectProject = async (p) => {
    setProject(p)
    setCurrentProjectId(p.id)
    setDropdownOpen(false)
    await updateCurrentProject(p.id)
  }

  const projectList = Array.isArray(projects) ? projects : []
  const filteredProjects = projectList.filter((p) =>
    (p.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.client_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.location || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  const hasSelectedProject = Boolean(project?.id)

  return (
    <div className="flex items-center gap-2">
      {/* ─── Project Switcher Dropdown ────────────────────────────── */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => {
            setDropdownOpen(!dropdownOpen)
            setQuickActionOpen(false)
          }}
          aria-expanded={dropdownOpen}
          className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 font-Jakarta text-xs font-semibold transition-all ${
            hasSelectedProject
              ? 'border-line bg-panel text-concrete hover:border-steel hover:bg-line/20'
              : 'border-safety/40 bg-safety/10 text-safety hover:bg-safety/20'
          }`}
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-canvas font-Mono text-[10px] font-bold text-chalk">
            {hasSelectedProject ? getAcronym(project.name) : 'P'}
          </span>
          <span className={`truncate ${isMobile ? 'max-w-[110px]' : 'max-w-[170px]'}`}>
            {hasSelectedProject ? project.name : 'Select Project'}
          </span>
          {hasSelectedProject && !isMobile && (
            <span className="rounded bg-line/60 px-1.5 py-0.5 font-Mono text-[10px] text-steel">
              {project.progress || 0}%
            </span>
          )}
          <KeyboardArrowDown
            fontSize="small"
            className={`transition-transform duration-200 ${dropdownOpen ? 'rotate-180 text-safety' : 'text-steel'}`}
          />
        </button>

        {dropdownOpen && (
          <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-2xl border border-line bg-panel p-3 shadow-2xl md:w-80">
            {/* Header + Search */}
            <div className="mb-2 flex items-center justify-between border-b border-line pb-2">
              <span className="font-Mono text-[11px] uppercase tracking-wider text-steel">
                Active Project
              </span>
              <span className="font-Mono text-[10px] text-chalk">
                {projectList.length} total
              </span>
            </div>

            {projectList.length > 3 && (
              <div className="relative mb-2">
                <Search className="absolute left-2.5 top-2.5 text-steel" fontSize="small" />
                <input
                  type="text"
                  placeholder="Filter projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-line bg-canvas py-1.5 pl-8 pr-3 font-Jakarta text-xs text-concrete placeholder-steel focus:border-safety focus:outline-none"
                  autoFocus
                />
              </div>
            )}

            {/* Project List */}
            <div className="flex max-h-56 flex-col gap-1 overflow-y-auto pr-1">
              {filteredProjects.length > 0 ? (
                filteredProjects.map((p) => {
                  const isCurrent = project?.id === p.id
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSelectProject(p)}
                      className={`flex w-full items-center justify-between rounded-lg p-2 text-left transition-colors ${
                        isCurrent
                          ? 'border border-safety/30 bg-safety/10 text-safety'
                          : 'hover:bg-line/30 text-concrete'
                      }`}
                    >
                      <div className="truncate pr-2">
                        <p className="truncate font-Jakarta text-xs font-bold">
                          {p.name}
                        </p>
                        <p className="font-Jakarta text-[11px] text-steel">
                          {p.type || 'General'} • {p.location || 'Site'}
                        </p>
                      </div>
                      <span className="font-Mono text-[10px] font-semibold text-chalk">
                        {p.progress || 0}%
                      </span>
                    </button>
                  )
                })
              ) : (
                <p className="py-4 text-center font-Jakarta text-xs text-steel">
                  No matching projects found.
                </p>
              )}
            </div>

            {/* Quick Links Footer */}
            <div className="mt-3 flex items-center justify-between border-t border-line pt-2">
              <Link
                href="/add-job"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-1 font-Jakarta text-xs font-semibold text-safety hover:underline"
              >
                <AddCircleOutline fontSize="small" /> New Job
              </Link>
              <Link
                href="/all-jobs"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-1 font-Jakarta text-xs text-steel hover:text-concrete"
              >
                <BusinessCenterRounded fontSize="small" /> Directory
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* ─── Global Quick Action (+) Button ───────────────────────── */}
      {!isMobile && (
        <div className="relative" ref={quickActionRef}>
          <button
            onClick={() => {
              setQuickActionOpen(!quickActionOpen)
              setDropdownOpen(false)
            }}
            title="Quick Action"
            className="flex items-center justify-center rounded-xl bg-safety p-1.5 text-ink shadow-sm transition-all hover:opacity-90"
          >
            <Add fontSize="small" />
          </button>

          {quickActionOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border border-line bg-panel p-2 shadow-2xl">
              <p className="px-2 py-1 font-Mono text-[10px] uppercase tracking-wider text-steel">
                Quick Shortcuts
              </p>
              <div className="flex flex-col gap-0.5">
                <Link
                  href="/project-logs"
                  onClick={() => setQuickActionOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-Jakarta text-xs font-medium text-concrete transition-colors hover:bg-line/40 hover:text-safety"
                >
                  <Notes fontSize="small" className="text-chalk" />
                  Log Site Activity
                </Link>
                <Link
                  href="/project-finances"
                  onClick={() => setQuickActionOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-Jakarta text-xs font-medium text-concrete transition-colors hover:bg-line/40 hover:text-safety"
                >
                  <RequestQuote fontSize="small" className="text-chalk" />
                  Record Expense
                </Link>
                <Link
                  href="/project-schedule/gantt-chart"
                  onClick={() => setQuickActionOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-Jakarta text-xs font-medium text-concrete transition-colors hover:bg-line/40 hover:text-safety"
                >
                  <CalendarMonth fontSize="small" className="text-chalk" />
                  Open Gantt Timeline
                </Link>
                <Link
                  href="/project-documents"
                  onClick={() => setQuickActionOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-Jakarta text-xs font-medium text-concrete transition-colors hover:bg-line/40 hover:text-safety"
                >
                  <FolderOpenOutlined fontSize="small" className="text-chalk" />
                  Project Documents
                </Link>
                <div className="my-1 border-t border-line" />
                <Link
                  href="/add-job"
                  onClick={() => setQuickActionOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-Jakarta text-xs font-semibold text-safety transition-colors hover:bg-safety/10"
                >
                  <AddCircleOutline fontSize="small" />
                  Create New Project
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
