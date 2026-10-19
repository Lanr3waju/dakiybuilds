'use client'

import { useContext, useState, useMemo } from 'react'
import Link from 'next/link'
import { DakiyStore } from '@/context/context'
import { updateCurrentProject } from '@/context/supabaseTables'
import addCommasToMoney from '../utils/addCommasToNos'
import Progress from '../utils/Progress'
import { getAcronym } from '../utils/getAcronym'
import { useToast } from '../utils/Toast'
import {
  LocationOnSharp,
  PersonSharp,
  EventSharp,
  Search,
  AddCircleOutline,
  CheckCircle,
  AccountBalanceWallet,
  ArrowForward,
  Tune,
} from '@mui/icons-material'

function AllJobs() {
  const { projects, project, setProject, setCurrentProjectId } = useContext(DakiyStore)
  const { showToast } = useToast()

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL') // ALL | ACTIVE | PLANNING | COMPLETED
  const [sortBy, setSortBy] = useState('NEWEST') // NEWEST | NAME | PROGRESS | CONTRACT

  const allProjects = Array.isArray(projects) ? projects : []

  // Filter & Sort
  const filteredProjects = useMemo(() => {
    let list = [...allProjects]

    // Status filter
    if (statusFilter === 'ACTIVE') {
      list = list.filter((p) => (p.progress || 0) > 0 && (p.progress || 0) < 100)
    } else if (statusFilter === 'PLANNING') {
      list = list.filter((p) => (p.progress || 0) === 0)
    } else if (statusFilter === 'COMPLETED') {
      list = list.filter((p) => (p.progress || 0) >= 100)
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(
        (p) =>
          (p.name || '').toLowerCase().includes(q) ||
          (p.client_name || '').toLowerCase().includes(q) ||
          (p.location || '').toLowerCase().includes(q) ||
          (p.type || '').toLowerCase().includes(q)
      )
    }

    // Sorting
    list.sort((a, b) => {
      if (sortBy === 'NAME') {
        return (a.name || '').localeCompare(b.name || '')
      }
      if (sortBy === 'PROGRESS') {
        return (b.progress || 0) - (a.progress || 0)
      }
      if (sortBy === 'CONTRACT') {
        const sumA = Number(a.new_contract_sum || a.contract_sum || 0)
        const sumB = Number(b.new_contract_sum || b.contract_sum || 0)
        return sumB - sumA
      }
      // NEWEST
      return new Date(b.created_at || 0) - new Date(a.created_at || 0)
    })

    return list
  }, [allProjects, statusFilter, searchQuery, sortBy])

  const handleSetActive = async (p) => {
    setProject(p)
    setCurrentProjectId(p.id)
    await updateCurrentProject(p.id)
    showToast(`"${p.name}" set as active workspace`, 'success')
  }

  // Status counts
  const activeCount = allProjects.filter(
    (p) => (p.progress || 0) > 0 && (p.progress || 0) < 100
  ).length
  const planningCount = allProjects.filter((p) => (p.progress || 0) === 0).length
  const completedCount = allProjects.filter((p) => (p.progress || 0) >= 100).length

  return (
    <div className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-Jakarta text-xs font-semibold uppercase tracking-[0.2em] text-chalk">
            Centralized Project Portfolio
          </p>
          <h1 className="mt-1 font-Jakarta text-2xl font-black uppercase text-concrete md:text-3xl">
            All Jobs
          </h1>
        </div>

        <Link
          href="/add-job"
          className="inline-flex items-center gap-2 rounded-xl bg-safety px-4 py-2.5 font-Jakarta text-xs font-bold uppercase tracking-wider text-ink shadow-sm transition-all hover:opacity-90 hover:shadow-md"
        >
          <AddCircleOutline fontSize="small" />
          Add New Job
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-line bg-panel p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`rounded-xl px-3 py-1.5 font-Jakarta text-xs font-bold transition-all ${
              statusFilter === 'ALL'
                ? 'bg-safety text-ink shadow-sm'
                : 'bg-canvas text-steel hover:text-concrete border border-line'
            }`}
          >
            All Jobs ({allProjects.length})
          </button>
          <button
            onClick={() => setStatusFilter('ACTIVE')}
            className={`rounded-xl px-3 py-1.5 font-Jakarta text-xs font-bold transition-all ${
              statusFilter === 'ACTIVE'
                ? 'bg-safety text-ink shadow-sm'
                : 'bg-canvas text-steel hover:text-concrete border border-line'
            }`}
          >
            In Progress ({activeCount})
          </button>
          <button
            onClick={() => setStatusFilter('PLANNING')}
            className={`rounded-xl px-3 py-1.5 font-Jakarta text-xs font-bold transition-all ${
              statusFilter === 'PLANNING'
                ? 'bg-safety text-ink shadow-sm'
                : 'bg-canvas text-steel hover:text-concrete border border-line'
            }`}
          >
            Planning ({planningCount})
          </button>
          <button
            onClick={() => setStatusFilter('COMPLETED')}
            className={`rounded-xl px-3 py-1.5 font-Jakarta text-xs font-bold transition-all ${
              statusFilter === 'COMPLETED'
                ? 'bg-safety text-ink shadow-sm'
                : 'bg-canvas text-steel hover:text-concrete border border-line'
            }`}
          >
            Completed ({completedCount})
          </button>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-2.5 text-steel" fontSize="small" />
            <input
              type="text"
              placeholder="Search by job, client, city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-line bg-canvas py-2 pl-9 pr-3 font-Jakarta text-xs text-concrete placeholder-steel focus:border-safety focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Tune fontSize="small" className="text-steel" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-line bg-canvas px-3 py-2 font-Jakarta text-xs font-semibold text-concrete focus:border-safety focus:outline-none"
            >
              <option value="NEWEST">Newest First</option>
              <option value="NAME">Name (A-Z)</option>
              <option value="PROGRESS">Highest Progress</option>
              <option value="CONTRACT">Highest Contract Sum</option>
            </select>
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      {allProjects.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-line bg-panel p-12 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-safety/30 bg-safety/10 text-safety">
            <AddCircleOutline fontSize="large" />
          </div>
          <h2 className="mt-4 font-Jakarta text-lg font-bold uppercase text-concrete">
            No Construction Jobs Added Yet
          </h2>
          <p className="mt-1 font-Jakarta text-xs text-steel">
            Add your first project to start logging site work, tracking budgets, and managing crew schedules.
          </p>
          <Link
            href="/add-job"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-safety px-5 py-2.5 font-Jakarta text-xs font-bold uppercase tracking-wider text-ink shadow-md hover:opacity-90"
          >
            <AddCircleOutline fontSize="small" />
            Add First Job
          </Link>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-line bg-panel p-12 text-center shadow-sm">
          <Search className="mx-auto text-steel opacity-40" sx={{ fontSize: 44 }} />
          <h2 className="mt-3 font-Jakarta text-base font-bold text-concrete">
            No Matching Jobs Found
          </h2>
          <p className="mt-1 font-Jakarta text-xs text-steel">
            Try adjusting your search terms or status filters.
          </p>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((p) => {
            const isActiveWorkspace = project?.id === p.id
            const contractVal = Number(p.new_contract_sum || p.contract_sum || 0)
            const currency = p.currency || 'USD'

            return (
              <li
                key={p.id}
                className={`flex flex-col justify-between rounded-2xl border bg-panel p-5 shadow-sm transition-all hover:shadow-md ${
                  isActiveWorkspace
                    ? 'border-safety/60 ring-1 ring-safety/40'
                    : 'border-line hover:border-steel'
                }`}
              >
                <div>
                  {/* Top Status Strip */}
                  <div className="flex items-center justify-between">
                    <span className="font-Mono text-[11px] uppercase tracking-wider text-chalk">
                      {p.type || 'General Build'}
                    </span>
                    {isActiveWorkspace ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-safety/30 bg-safety/15 px-2.5 py-0.5 font-Mono text-[10px] font-bold text-safety">
                        <CheckCircle sx={{ fontSize: 12 }} /> ACTIVE WORKSPACE
                      </span>
                    ) : (
                      <span className="rounded-full border border-line bg-canvas px-2.5 py-0.5 font-Mono text-[10px] text-steel">
                        {(p.progress || 0) >= 100
                          ? 'Completed'
                          : (p.progress || 0) > 0
                          ? 'In Progress'
                          : 'Planning'}
                      </span>
                    )}
                  </div>

                  {/* Project Name & Avatar */}
                  <div className="mt-3 flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-canvas font-Mono text-xs font-bold text-chalk">
                      {getAcronym(p.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate font-Jakarta text-base font-bold text-concrete" title={p.name}>
                        {p.name}
                      </h2>
                      {contractVal > 0 && (
                        <p className="mt-0.5 flex items-center gap-1 font-Roboto text-xs font-semibold tabular-nums text-concrete">
                          <AccountBalanceWallet sx={{ fontSize: 13 }} className="text-steel" />
                          {currency} {addCommasToMoney(contractVal)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Metadata Row */}
                  <div className="mt-4 flex flex-col gap-1.5 border-t border-line/60 pt-3 font-Jakarta text-xs text-steel">
                    {p.location && (
                      <span className="flex items-center gap-1.5 truncate">
                        <LocationOnSharp sx={{ fontSize: 14 }} className="text-chalk" /> {p.location}
                      </span>
                    )}
                    {p.client_name && (
                      <span className="flex items-center gap-1.5 truncate">
                        <PersonSharp sx={{ fontSize: 14 }} className="text-chalk" /> Client: {p.client_name}
                      </span>
                    )}
                    {p.start_date && (
                      <span className="flex items-center gap-1.5">
                        <EventSharp sx={{ fontSize: 14 }} className="text-chalk" /> Started {p.start_date}
                      </span>
                    )}
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <Progress progress={p.progress || 0} />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-5 flex items-center gap-2 border-t border-line pt-4">
                  {!isActiveWorkspace ? (
                    <button
                      onClick={() => handleSetActive(p)}
                      className="flex-1 rounded-xl bg-safety/15 border border-safety/30 px-3 py-2 text-center font-Jakarta text-xs font-bold uppercase tracking-wider text-safety transition-all hover:bg-safety hover:text-ink"
                    >
                      Make Active
                    </button>
                  ) : (
                    <span className="flex-1 rounded-xl bg-panel border border-safety/40 px-3 py-2 text-center font-Jakarta text-xs font-bold uppercase tracking-wider text-safety opacity-90 cursor-default">
                      ✓ Selected
                    </span>
                  )}

                  <Link
                    href={`/all-jobs/${p.id}`}
                    className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-line bg-canvas px-3 py-2 font-Jakarta text-xs font-semibold uppercase tracking-wider text-concrete transition-colors hover:border-steel hover:text-white"
                  >
                    Details <ArrowForward sx={{ fontSize: 13 }} />
                  </Link>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default AllJobs
