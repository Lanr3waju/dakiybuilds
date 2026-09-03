'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import { getPortfolioData } from './supabaseTables'
import { useIsOrgAdmin } from '../utils/usePermissions'
import { getAcronym } from '../utils/getAcronym'
import {
  WarningAmber,
  CheckCircleOutline,
  RadioButtonUnchecked,
  ErrorOutline,
  TrendingUp,
  AccountBalanceWallet,
  CalendarToday,
  FolderOpen,
} from '@mui/icons-material'

// ─── Helpers ────────────────────────────────────────────────────────────────

function fmt(amount, currency) {
  const num = Number(amount) || 0
  try {
    if (Math.abs(num) >= 1_000_000)
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: currency || 'USD',
        notation: 'compact',
        maximumFractionDigits: 1,
      }).format(num)
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency || 'USD',
      maximumFractionDigits: 0,
    }).format(num)
  } catch {
    return `${currency || ''} ${num.toLocaleString()}`
  }
}

const STATUS_META = {
  on_track: {
    label: 'On Track',
    icon: CheckCircleOutline,
    color: '#16a34a',
    bg: 'bg-green-50 border-green-200',
    text: 'text-green-700',
    dot: 'bg-green-500',
  },
  behind: {
    label: 'Behind',
    icon: WarningAmber,
    color: '#d97706',
    bg: 'bg-amber-50 border-amber-200',
    text: 'text-amber-700',
    dot: 'bg-amber-500',
  },
  overdue: {
    label: 'Overdue',
    icon: ErrorOutline,
    color: '#dc2626',
    bg: 'bg-red-50 border-red-200',
    text: 'text-red-700',
    dot: 'bg-red-500',
  },
  not_started: {
    label: 'Not Started',
    icon: RadioButtonUnchecked,
    color: '#94a3b8',
    bg: 'bg-slate-50 border-slate-200',
    text: 'text-slate-500',
    dot: 'bg-slate-400',
  },
  complete: {
    label: 'Complete',
    icon: CheckCircleOutline,
    color: '#0e5a87',
    bg: 'bg-blue-50 border-blue-200',
    text: 'text-blue-700',
    dot: 'bg-blue-500',
  },
  unknown: {
    label: 'No Dates',
    icon: CalendarToday,
    color: '#94a3b8',
    bg: 'bg-slate-50 border-slate-200',
    text: 'text-slate-400',
    dot: 'bg-slate-300',
  },
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.unknown
  const Icon = meta.icon
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-Roboto text-xs font-medium ${meta.bg} ${meta.text}`}
    >
      <Icon sx={{ fontSize: 12 }} />
      {meta.label}
    </span>
  )
}

// Mini donut for budget burn – single ring
function BurnDonut({ pct, currency, spent }) {
  const clamped = Math.min(pct ?? 0, 100)
  const overBudget = pct !== null && pct > 100
  const fill = overBudget ? '#dc2626' : pct > 85 ? '#d97706' : '#c7510c'
  const data = [
    { value: clamped },
    { value: Math.max(0, 100 - clamped) },
  ]
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative h-16 w-16">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={22}
              outerRadius={30}
              startAngle={90}
              endAngle={-270}
              dataKey="value"
              strokeWidth={0}
            >
              <Cell fill={fill} />
              <Cell fill="#e2e8f0" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <span
          className="absolute inset-0 flex items-center justify-center font-Jakarta text-[10px] font-bold"
          style={{ color: fill }}
        >
          {pct === null ? '—' : `${Math.round(pct)}%`}
        </span>
      </div>
      <p className="text-center font-Roboto text-[10px] text-steel">
        {pct === null ? 'No budget' : overBudget ? 'OVER BUDGET' : `${fmt(spent, currency)} spent`}
      </p>
    </div>
  )
}

// Mini horizontal progress bar for schedule
function ProgressBar({ value }) {
  const pct = Math.min(100, Math.max(0, value || 0))
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
        <div
          className="h-full rounded-full bg-safety transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-8 font-Roboto text-xs tabular-nums text-steel">{pct}%</span>
    </div>
  )
}

// ─── Summary Stat Card ───────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, accent }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-line bg-panel p-4 shadow-sm">
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
        style={{ background: `${accent}18` }}
      >
        <Icon sx={{ fontSize: 20, color: accent }} />
      </span>
      <div className="min-w-0">
        <p className="font-Roboto text-xs uppercase tracking-widest text-steel">{label}</p>
        <p className="font-Jakarta text-xl font-bold text-concrete">{value}</p>
        {sub && <p className="font-Roboto text-xs text-steel">{sub}</p>}
      </div>
    </div>
  )
}

// ─── Project Card ────────────────────────────────────────────────────────────
function ProjectCard({ project }) {
  const needsAttention =
    project.scheduleStatus === 'overdue' ||
    project.scheduleStatus === 'behind' ||
    (project.percentSpent !== null && project.percentSpent > 90)

  return (
    <Link
      href={`/all-jobs/${project.id}`}
      className={`group block rounded-xl border bg-panel shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
        needsAttention ? 'border-l-4 ' + (project.scheduleStatus === 'overdue' ? 'border-l-red-500 border-red-200/60' : 'border-l-amber-400 border-amber-200/60') : 'border-line'
      }`}
    >
      <div className="p-4">
        {/* Header */}
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="mb-0.5 flex items-center gap-2">
              <span className="font-Mono text-[10px] uppercase tracking-widest text-steel">
                {getAcronym(project.name)}
              </span>
              {needsAttention && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 font-Roboto text-[10px] font-semibold text-amber-700">
                  <WarningAmber sx={{ fontSize: 10 }} /> Attention
                </span>
              )}
            </div>
            <h3 className="truncate font-Jakarta text-sm font-bold text-concrete group-hover:text-safety">
              {project.name}
            </h3>
          </div>
          <StatusBadge status={project.scheduleStatus} />
        </div>

        {/* Budget + Progress side by side */}
        <div className="flex items-center gap-4">
          <BurnDonut
            pct={project.percentSpent}
            currency={project.currency}
            spent={project.totalSpent}
            budget={project.totalBudget}
          />
          <div className="flex-1 space-y-2">
            <div>
              <p className="mb-1 font-Roboto text-[10px] uppercase tracking-widest text-steel">
                Schedule
              </p>
              <ProgressBar value={project.progress} />
            </div>
            <div>
              <p className="font-Roboto text-[10px] uppercase tracking-widest text-steel">
                Contract Value
              </p>
              <p className="font-Jakarta text-sm font-semibold text-concrete">
                {fmt(project.contractSum, project.currency)}
              </p>
            </div>
            <div>
              <p className="font-Roboto text-[10px] uppercase tracking-widest text-steel">
                Remaining Budget
              </p>
              <p
                className={`font-Jakarta text-sm font-semibold ${
                  project.remainingBudget < 0 ? 'text-red-600' : 'text-concrete'
                }`}
              >
                {project.totalBudget > 0
                  ? fmt(project.remainingBudget, project.currency)
                  : '—'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer dates */}
      {(project.start_date || project.finish_date || project.new_finish_date) && (
        <div className="flex items-center justify-between border-t border-line/60 px-4 py-2 font-Roboto text-[10px] text-steel">
          <span>
            Start:{' '}
            {project.start_date
              ? new Date(project.start_date).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: '2-digit',
                })
              : '—'}
          </span>
          <span>
            {project.scheduleStatus === 'complete' ? 'Completed' : 'Due'}:{' '}
            {(project.new_finish_date || project.finish_date)
              ? new Date(project.new_finish_date || project.finish_date).toLocaleDateString(
                  undefined,
                  { month: 'short', day: 'numeric', year: '2-digit' }
                )
              : '—'}
          </span>
        </div>
      )}
    </Link>
  )
}

// ─── Portfolio health bar chart (progress vs expected per project) ────────────
function HealthChart({ projects }) {
  if (!projects.length) return null

  const data = projects
    .filter((p) => p.start_date && (p.finish_date || p.new_finish_date))
    .slice(0, 12)
    .map((p) => {
      const start = new Date(p.start_date)
      const finish = new Date(p.new_finish_date || p.finish_date)
      const now = new Date()
      const totalDays = Math.max(1, (finish - start) / 86400000)
      const elapsedDays = Math.min(totalDays, Math.max(0, (now - start) / 86400000))
      const expectedPct = Math.round((elapsedDays / totalDays) * 100)
      return {
        name: getAcronym(p.name),
        actual: p.progress || 0,
        expected: Math.min(100, expectedPct),
      }
    })

  if (!data.length) return null

  return (
    <div className="rounded-xl border border-line bg-panel p-4 shadow-sm">
      <p className="mb-1 font-Jakarta text-sm font-bold text-concrete">Schedule Health</p>
      <p className="mb-4 font-Roboto text-xs text-steel">
        Actual progress vs. expected pace (time elapsed)
      </p>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} barCategoryGap="30%" barGap={2}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontFamily: 'var(--font-roboto)', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontFamily: 'var(--font-roboto)', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
            domain={[0, 100]}
          />
          <Tooltip
            formatter={(v, name) => [`${v}%`, name === 'actual' ? 'Actual' : 'Expected']}
            contentStyle={{
              fontFamily: 'var(--font-roboto)',
              fontSize: 12,
              borderRadius: 8,
              border: '1px solid #e2e8f0',
            }}
          />
          <Bar dataKey="expected" fill="#e2e8f0" radius={[3, 3, 0, 0]} name="Expected" />
          <Bar dataKey="actual" fill="#c7510c" radius={[3, 3, 0, 0]} name="Actual" />
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-2 flex items-center gap-4 font-Roboto text-xs text-steel">
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-3 rounded-sm bg-slate-200" /> Expected pace
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-3 rounded-sm bg-safety" /> Actual progress
        </span>
      </div>
    </div>
  )
}

// ─── Status distribution pie ─────────────────────────────────────────────────
function StatusPie({ projects }) {
  const counts = {}
  for (const p of projects) {
    counts[p.scheduleStatus] = (counts[p.scheduleStatus] || 0) + 1
  }
  const data = Object.entries(counts)
    .filter(([, v]) => v > 0)
    .map(([key, value]) => ({
      name: STATUS_META[key]?.label || key,
      value,
      color: STATUS_META[key]?.color || '#94a3b8',
    }))

  if (!data.length) return null

  return (
    <div className="rounded-xl border border-line bg-panel p-4 shadow-sm">
      <p className="mb-1 font-Jakarta text-sm font-bold text-concrete">Schedule Status Mix</p>
      <p className="mb-2 font-Roboto text-xs text-steel">Breakdown across all projects</p>
      <div className="flex items-center gap-4">
        <ResponsiveContainer width={100} height={100}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={28}
              outerRadius={44}
              dataKey="value"
              strokeWidth={2}
              stroke="#fff"
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="flex flex-col gap-1.5">
          {data.map((entry) => (
            <div key={entry.name} className="flex items-center gap-2 font-Roboto text-xs">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: entry.color }}
              />
              <span className="text-steel">{entry.name}</span>
              <span className="ml-auto font-medium text-concrete">{entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Main component ──────────────────────────────────────────────────────────
function PortfolioPage() {
  const { isOrgAdmin, loading: permissionLoading } = useIsOrgAdmin()
  const [data, setData] = useState({ projects: [], byCurrency: {} })
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState('all') // 'all' | 'attention' | 'on_track' | 'complete'

  useEffect(() => {
    if (permissionLoading) return
    if (!isOrgAdmin) {
      setIsLoading(false)
      return
    }
    getPortfolioData()
      .then((result) => {
        setData(result || { projects: [], byCurrency: {} })
        setIsLoading(false)
      })
      .catch((err) => {
        console.error('Error fetching portfolio data:', err)
        setData({ projects: [], byCurrency: {} })
        setIsLoading(false)
      })
  }, [isOrgAdmin, permissionLoading])

  if (permissionLoading || isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-base-100">
        <span className="loading loading-dots loading-lg" />
      </main>
    )
  }

  if (!isOrgAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-base-100 p-4">
        <p className="font-Roboto text-sm text-steel">
          Portfolio view is only available to organization admins.
        </p>
      </main>
    )
  }

  const projects = data.projects
  const needsAttentionProjects = projects.filter(
    (p) =>
      p.scheduleStatus === 'overdue' ||
      p.scheduleStatus === 'behind' ||
      (p.percentSpent !== null && p.percentSpent > 90)
  )
  const overdueCount = projects.filter((p) => p.scheduleStatus === 'overdue').length
  const behindCount = projects.filter((p) => p.scheduleStatus === 'behind').length
  const completeCount = projects.filter((p) => p.scheduleStatus === 'complete').length
  const currencyGroups = Object.values(data.byCurrency)

  // Filter logic
  const FILTERS = [
    { key: 'all', label: 'All Projects', count: projects.length },
    { key: 'attention', label: 'Needs Attention', count: needsAttentionProjects.length },
    {
      key: 'on_track',
      label: 'On Track',
      count: projects.filter((p) => p.scheduleStatus === 'on_track').length,
    },
    { key: 'complete', label: 'Complete', count: completeCount },
  ]

  const filtered =
    filter === 'all'
      ? projects
      : filter === 'attention'
        ? needsAttentionProjects
        : projects.filter((p) => p.scheduleStatus === filter)

  return (
    <main className="min-h-screen bg-base-100 p-4 md:p-6">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="font-Jakarta text-xl font-bold text-concrete">Portfolio Overview</h1>
        <p className="font-Roboto text-sm text-steel">
          {projects.length} project{projects.length !== 1 ? 's' : ''} across your organization
          {needsAttentionProjects.length > 0 && (
            <span className="ml-2 inline-flex items-center gap-1 font-medium text-amber-600">
              <WarningAmber sx={{ fontSize: 14 }} />
              {needsAttentionProjects.length} need{needsAttentionProjects.length === 1 ? 's' : ''}{' '}
              attention
            </span>
          )}
        </p>
      </div>

      {/* Top stat row */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          icon={FolderOpen}
          label="Active"
          value={projects.filter((p) => p.scheduleStatus !== 'complete').length}
          sub={`${completeCount} complete`}
          accent="#c7510c"
        />
        <StatCard
          icon={WarningAmber}
          label="Overdue"
          value={overdueCount}
          sub={`${behindCount} behind pace`}
          accent="#dc2626"
        />
        <StatCard
          icon={TrendingUp}
          label="Avg Progress"
          value={
            projects.length
              ? `${Math.round(projects.reduce((s, p) => s + (p.progress || 0), 0) / projects.length)}%`
              : '—'
          }
          sub="across all projects"
          accent="#16a34a"
        />
        <StatCard
          icon={AccountBalanceWallet}
          label="Portfolios"
          value={currencyGroups.length}
          sub={currencyGroups.map((g) => g.currency).join(', ') || '—'}
          accent="#0e5a87"
        />
      </div>

      {/* Financial summary per currency */}
      {currencyGroups.length > 0 && (
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {currencyGroups.map((g) => {
            const burnPct =
              g.totalBudget > 0 ? Math.round((g.totalSpent / g.totalBudget) * 100) : null
            const overBudget = burnPct !== null && burnPct > 100
            return (
              <div
                key={g.currency}
                className={`rounded-xl border bg-panel p-4 shadow-sm ${overBudget ? 'border-red-200' : 'border-line'}`}
              >
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <p className="font-Mono text-[10px] uppercase tracking-widest text-steel">
                      {g.currency} · {g.projectCount} project{g.projectCount !== 1 ? 's' : ''}
                    </p>
                    <p className="font-Jakarta text-2xl font-bold text-concrete">
                      {fmt(g.totalContractSum, g.currency)}
                    </p>
                    <p className="font-Roboto text-xs text-steel">total contract value</p>
                  </div>
                  <BurnDonut
                    pct={burnPct}
                    currency={g.currency}
                    spent={g.totalSpent}
                    budget={g.totalBudget}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 border-t border-line/60 pt-3">
                  <div>
                    <p className="font-Roboto text-[10px] uppercase tracking-widest text-steel">
                      Budgeted
                    </p>
                    <p className="font-Roboto text-sm font-medium text-concrete">
                      {fmt(g.totalBudget, g.currency)}
                    </p>
                  </div>
                  <div>
                    <p className="font-Roboto text-[10px] uppercase tracking-widest text-steel">
                      Spent
                    </p>
                    <p
                      className={`font-Roboto text-sm font-medium ${overBudget ? 'text-red-600' : 'text-concrete'}`}
                    >
                      {fmt(g.totalSpent, g.currency)}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Charts row */}
      {projects.length > 1 && (
        <div className="mb-6 grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <HealthChart projects={projects} />
          </div>
          <StatusPie projects={projects} />
        </div>
      )}

      {/* Filter tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-Roboto text-xs transition-colors ${
              filter === f.key
                ? 'border-safety bg-safety/10 font-medium text-safety'
                : 'border-line text-steel hover:border-concrete hover:text-concrete'
            }`}
          >
            {f.label}
            <span
              className={`rounded-full px-1.5 py-0.5 font-bold tabular-nums ${
                filter === f.key ? 'bg-safety text-white' : 'bg-line text-steel'
              }`}
            >
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* Project cards grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-line bg-panel p-8 text-center">
          <p className="font-Roboto text-sm text-steel">No projects in this category.</p>
        </div>
      )}

      <p className="mt-6 font-Roboto text-xs text-steel/60">
        Schedule status is a time-elapsed vs. progress heuristic — not a critical-path analysis.
        Click any project to view details.
      </p>
    </main>
  )
}

export default PortfolioPage
