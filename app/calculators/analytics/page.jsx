'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Logo from '../../components/utils/Logo'
import {
  BarChartRounded,
  CalculateRounded,
  FileDownloadRounded,
  TrendingUpRounded,
  LanguageRounded,
  RefreshRounded,
  ArrowBackRounded,
  PublicRounded,
  SpeedRounded,
  ExploreRounded,
  TimelineRounded,
  HubRounded,
  CampaignRounded,
  AutoAwesomeRounded,
} from '@mui/icons-material'

export default function CalculatorAnalyticsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lastRefreshed, setLastRefreshed] = useState(null)

  const fetchStats = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/calculator-analytics', { cache: 'no-store' })
      const json = await res.json()
      if (json.success && json.stats) {
        setData(json.stats)
        setLastRefreshed(new Date().toLocaleTimeString())
      }
    } catch (err) {
      console.error('Failed to load calculator analytics:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchStats, 30000)
    return () => clearInterval(interval)
  }, [])

  const calcNames = {
    concrete: 'Concrete & Mix',
    masonry: 'Brick & Block',
    rebar: 'Rebar & Steel',
    drywall: 'Drywall & Paint',
    excavation: 'Excavation & Haul',
    cost: 'Project Budget',
    calculator_hub: 'Calculators Hub',
    demo_sandbox: 'Demo Sandbox',
  }

  const channelColors = {
    'Search Engines': 'border-sky-500/30 bg-sky-500/10 text-sky-400',
    'dakiyBuilds Ecosystem': 'border-safety/30 bg-safety/10 text-safety',
    'Social Media': 'border-purple-500/30 bg-purple-500/10 text-purple-400',
    'Direct Traffic': 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    'Web Referrals': 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  }

  const totalCalcs = data?.totalCalculations || 0
  const maxCalcCount = Math.max(1, ...(Object.values(data?.byCalculator || {})))

  return (
    <div className="min-h-screen bg-canvas text-concrete">
      <div className="pointer-events-none absolute inset-0 opacity-40 bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:20px_20px]" />

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Navigation Bar */}
        <header className="sticky top-0 z-50 flex w-full items-center justify-between border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur md:px-10">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <Logo tone="light" />
            </Link>
            <span className="hidden items-center gap-1.5 rounded-full border border-safety/30 bg-safety/10 px-2.5 py-0.5 font-Roboto text-[11px] font-semibold uppercase tracking-wider text-safety sm:flex">
              <BarChartRounded style={{ fontSize: 13 }} />
              Live Telemetry
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchStats}
              disabled={loading}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-1.5 font-Roboto text-xs text-steel transition-colors hover:border-chalk hover:text-chalk disabled:opacity-50"
            >
              <RefreshRounded className={loading ? 'animate-spin' : ''} fontSize="small" />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <Link
              href="/"
              className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-safety px-3.5 py-1.5 font-Roboto text-xs font-semibold uppercase tracking-wider text-white transition-all hover:brightness-110"
            >
              <ArrowBackRounded style={{ fontSize: 14 }} />
              <span>Back to Calculators</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-8 md:py-12">
          {/* Page Heading */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
            <div>
              <span className="font-Roboto text-xs font-bold uppercase tracking-[0.2em] text-safety">
                [ OPEN TELEMETRY &amp; ADOPTION ]
              </span>
              <h1 className="mt-2 font-Jakarta text-3xl font-black uppercase tracking-tight text-concrete md:text-4xl">
                Global Calculator Usage &amp; Analytics
              </h1>
              <p className="mt-1 font-Roboto text-xs text-steel">
                Real-time metrics tracking global contractor adoption, inbound referral acquisition, and material calculations.
              </p>
            </div>

            {lastRefreshed && (
              <div className="flex items-center gap-2 rounded-lg border border-line bg-panel px-3 py-1.5 font-Roboto text-xs text-steel">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live Feed • Updated at {lastRefreshed}</span>
              </div>
            )}
          </div>

          {/* Metric KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-line bg-panel p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                  Calculations Run
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-safety/10 text-safety">
                  <CalculateRounded fontSize="small" />
                </span>
              </div>
              <div className="mt-4 font-Jakarta text-3xl font-black text-concrete md:text-4xl">
                {data ? data.totalCalculations.toLocaleString() : '—'}
              </div>
              <p className="mt-1 font-Roboto text-xs text-steel">
                Concrete, rebar, masonry &amp; budgets estimated
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-panel p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                  Spec Sheets Exported
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400">
                  <FileDownloadRounded fontSize="small" />
                </span>
              </div>
              <div className="mt-4 font-Jakarta text-3xl font-black text-concrete md:text-4xl">
                {data ? data.totalExports.toLocaleString() : '—'}
              </div>
              <p className="mt-1 font-Roboto text-xs text-steel">
                Copied to clipboard &amp; PDF downloads
              </p>
            </div>

            <div className="rounded-2xl border border-chalk/30 bg-panel p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-Roboto text-xs font-semibold uppercase tracking-wider text-chalk">
                  ⚡ Demo Sandbox Visits
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-chalk/10 text-chalk">
                  <AutoAwesomeRounded fontSize="small" />
                </span>
              </div>
              <div className="mt-4 font-Jakarta text-3xl font-black text-concrete md:text-4xl">
                {data ? (data.totalDemoSessions || data.byCalculator?.demo_sandbox || 0).toLocaleString() : '—'}
              </div>
              <p className="mt-1 font-Roboto text-xs text-steel">
                Visitors exploring live demo projects
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-panel p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                  dakiyBuilds App Referrals
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                  <TrendingUpRounded fontSize="small" />
                </span>
              </div>
              <div className="mt-4 font-Jakarta text-3xl font-black text-concrete md:text-4xl">
                {data ? data.totalCtaClicks.toLocaleString() : '—'}
              </div>
              <p className="mt-1 font-Roboto text-xs text-steel">
                Contractors upgrading to full project portal
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-panel p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-Roboto text-xs font-semibold uppercase tracking-wider text-steel">
                  Total Telemetry Events
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
                  <SpeedRounded fontSize="small" />
                </span>
              </div>
              <div className="mt-4 font-Jakarta text-3xl font-black text-concrete md:text-4xl">
                {data ? data.totalEvents.toLocaleString() : '—'}
              </div>
              <p className="mt-1 font-Roboto text-xs text-steel">
                Total interactions logged across sessions
              </p>
            </div>
          </div>

          {/* Inbound Referrals & Acquisition Section */}
          <div className="mt-8 rounded-2xl border border-line bg-panel p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <ExploreRounded className="text-safety" fontSize="small" />
                  <h3 className="font-Jakarta text-lg font-bold uppercase text-concrete">
                    Inbound Traffic &amp; Referral Acquisition
                  </h3>
                </div>
                <p className="mt-1 font-Roboto text-xs text-steel">
                  Discover where contractors and estimators are jumping from to reach dakiyBuilds online tools.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-line bg-canvas px-3 py-1 font-Roboto text-xs text-steel">
                  Estimated Arrivals: <strong className="text-chalk">{data?.funnel?.arrivals || data?.totalArrivals || 0}</strong>
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Top Referrer Domains (7 cols) */}
              <div className="lg:col-span-7">
                <h4 className="font-Jakarta text-xs font-bold uppercase tracking-wider text-steel">
                  Top Referrer Domains &amp; Entry Points
                </h4>
                <div className="mt-4 space-y-3">
                  {data?.topReferrers?.length > 0 ? (
                    data.topReferrers.map(({ source, count, percentage }) => {
                      const maxRef = Math.max(1, data.topReferrers[0]?.count || 1)
                      const barWidth = Math.max(5, Math.round((count / maxRef) * 100))
                      return (
                        <div key={source} className="rounded-xl border border-line/50 bg-canvas/60 p-3">
                          <div className="flex items-center justify-between font-Roboto text-xs">
                            <span className="font-semibold text-chalk">{source}</span>
                            <span className="text-steel">
                              {count} hits <span className="text-safety">({percentage}%)</span>
                            </span>
                          </div>
                          <div className="mt-2 h-2 w-full rounded-full bg-panel overflow-hidden">
                            <div
                              className="h-full rounded-full bg-safety transition-all duration-500"
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div className="rounded-xl border border-line/50 bg-canvas/40 p-6 text-center font-Roboto text-xs text-steel">
                      Collecting inbound referral traffic...
                    </div>
                  )}
                </div>
              </div>

              {/* Traffic Channels Breakdown & Campaigns (5 cols) */}
              <div className="space-y-6 lg:col-span-5">
                <div>
                  <h4 className="flex items-center gap-1.5 font-Jakarta text-xs font-bold uppercase tracking-wider text-steel">
                    <HubRounded style={{ fontSize: 14 }} className="text-safety" />
                    Traffic Channel Distribution
                  </h4>
                  <div className="mt-4 space-y-2.5">
                    {data?.topChannels?.length > 0 ? (
                      data.topChannels.map(({ channel, count, percentage }) => {
                        const badgeStyle = channelColors[channel] || 'border-line bg-canvas text-steel'
                        return (
                          <div
                            key={channel}
                            className="flex items-center justify-between rounded-xl border border-line/60 bg-canvas p-3 font-Roboto text-xs"
                          >
                            <span className={`rounded-md border px-2 py-0.5 font-medium ${badgeStyle}`}>
                              {channel}
                            </span>
                            <span className="font-semibold text-concrete">
                              {count} <span className="text-steel font-normal">({percentage}%)</span>
                            </span>
                          </div>
                        )
                      })
                    ) : (
                      <div className="rounded-xl border border-line/50 bg-canvas/40 p-4 text-center font-Roboto text-xs text-steel">
                        No channels recorded yet.
                      </div>
                    )}
                  </div>
                </div>

                {/* Campaigns if active */}
                {data?.topCampaigns?.length > 0 && (
                  <div className="rounded-xl border border-line/60 bg-canvas p-4">
                    <h5 className="flex items-center gap-1.5 font-Jakarta text-xs font-bold uppercase tracking-wider text-steel">
                      <CampaignRounded style={{ fontSize: 14 }} className="text-safety" />
                      Tracked Campaigns (UTM)
                    </h5>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {data.topCampaigns.map(({ name, count }) => (
                        <span
                          key={name}
                          className="rounded-lg border border-safety/30 bg-safety/10 px-2.5 py-1 font-Roboto text-xs text-safety"
                        >
                          #{name} ({count})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Conversion Funnel */}
          <div className="mt-8 rounded-2xl border border-line bg-panel p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div className="flex items-center gap-2">
                <TimelineRounded className="text-safety" fontSize="small" />
                <h3 className="font-Jakarta text-lg font-bold uppercase text-concrete">
                  Contractor Engagement &amp; Conversion Funnel
                </h3>
              </div>
              <span className="font-Roboto text-xs text-steel hidden sm:inline">
                From Visitor to Registered dakiyBuilds User
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative rounded-xl border border-line bg-canvas p-5">
                <span className="font-Roboto text-[11px] font-bold uppercase tracking-wider text-steel">
                  Stage 1: Tool Visits
                </span>
                <div className="mt-2 font-Jakarta text-2xl font-black text-concrete">
                  {data?.funnel?.arrivals || 0}
                </div>
                <p className="mt-1 font-Roboto text-xs text-steel">
                  Unique visitor arrivals &amp; landings
                </p>
                <div className="mt-3 inline-block rounded bg-panel px-2 py-0.5 font-Roboto text-[10px] font-bold text-steel uppercase">
                  100% Baseline
                </div>
              </div>

              <div className="relative rounded-xl border border-line bg-canvas p-5">
                <span className="font-Roboto text-[11px] font-bold uppercase tracking-wider text-safety">
                  Stage 2: Calculation
                </span>
                <div className="mt-2 font-Jakarta text-2xl font-black text-safety">
                  {data?.funnel?.calculations || 0}
                </div>
                <p className="mt-1 font-Roboto text-xs text-steel">
                  Material estimates generated
                </p>
                <div className="mt-3 inline-block rounded bg-safety/10 px-2 py-0.5 font-Roboto text-[10px] font-bold text-safety uppercase">
                  {data?.funnel?.calcRate || 0}% Engagement Rate
                </div>
              </div>

              <div className="relative rounded-xl border border-line bg-canvas p-5">
                <span className="font-Roboto text-[11px] font-bold uppercase tracking-wider text-sky-400">
                  Stage 3: Spec Exports
                </span>
                <div className="mt-2 font-Jakarta text-2xl font-black text-sky-400">
                  {data?.funnel?.exports || 0}
                </div>
                <p className="mt-1 font-Roboto text-xs text-steel">
                  PDF &amp; clipboard spec sheet downloads
                </p>
                <div className="mt-3 inline-block rounded bg-sky-500/10 px-2 py-0.5 font-Roboto text-[10px] font-bold text-sky-400 uppercase">
                  {data?.funnel?.exportRate || 0}% High Intent
                </div>
              </div>

              <div className="relative rounded-xl border border-line bg-canvas p-5">
                <span className="font-Roboto text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  Stage 4: Platform Conversions
                </span>
                <div className="mt-2 font-Jakarta text-2xl font-black text-emerald-400">
                  {data?.funnel?.ctaClicks || 0}
                </div>
                <p className="mt-1 font-Roboto text-xs text-steel">
                  Jumped to dakiybuilds.app &amp; portal
                </p>
                <div className="mt-3 inline-block rounded bg-emerald-500/10 px-2 py-0.5 font-Roboto text-[10px] font-bold text-emerald-400 uppercase">
                  {data?.funnel?.ctaRate || 0}% Conversion Rate
                </div>
              </div>
            </div>
          </div>

          {/* Breakdown Section: Popular Tools & Units */}
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Calculator Popularity Bar Chart (7 cols) */}
            <div className="rounded-2xl border border-line bg-panel p-6 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <h3 className="font-Jakarta text-lg font-bold uppercase text-concrete">
                  Popularity by Tool Type
                </h3>
                <span className="font-Roboto text-xs text-steel">Relative distribution</span>
              </div>

              <div className="mt-6 space-y-4">
                {Object.entries(data?.byCalculator || {}).map(([key, count]) => {
                  const pct = totalCalcs > 0 ? Math.round((count / totalCalcs) * 100) : 0
                  const barWidth = maxCalcCount > 0 ? Math.max(6, Math.round((count / maxCalcCount) * 100)) : 6

                  return (
                    <div key={key}>
                      <div className="flex items-center justify-between font-Roboto text-xs">
                        <span className="font-semibold text-chalk">
                          {calcNames[key] || key}
                        </span>
                        <span className="text-steel">
                          {count} runs ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-3 w-full rounded-full bg-canvas overflow-hidden">
                        <div
                          className="h-full rounded-full bg-safety transition-all duration-500"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Unit Preference & Top Regions (5 cols) */}
            <div className="space-y-6 lg:col-span-5">
              {/* Metric vs Imperial */}
              <div className="rounded-2xl border border-line bg-panel p-6">
                <div className="flex items-center justify-between border-b border-line pb-4">
                  <h3 className="font-Jakarta text-lg font-bold uppercase text-concrete">
                    Unit System Preference
                  </h3>
                  <LanguageRounded fontSize="small" className="text-safety" />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 text-center">
                  <div className="rounded-xl border border-line bg-canvas p-4">
                    <span className="font-Roboto text-xs uppercase tracking-wider text-steel">
                      Metric (m, cm, kg)
                    </span>
                    <div className="mt-2 font-Jakarta text-2xl font-black text-concrete">
                      {data?.byUnitSystem?.metric || 0}
                    </div>
                  </div>
                  <div className="rounded-xl border border-line bg-canvas p-4">
                    <span className="font-Roboto text-xs uppercase tracking-wider text-steel">
                      Imperial (ft, in, lbs)
                    </span>
                    <div className="mt-2 font-Jakarta text-2xl font-black text-concrete">
                      {data?.byUnitSystem?.imperial || 0}
                    </div>
                  </div>
                </div>
              </div>

              {/* Top Countries */}
              <div className="rounded-2xl border border-line bg-panel p-6">
                <div className="flex items-center justify-between border-b border-line pb-4">
                  <h3 className="font-Jakarta text-lg font-bold uppercase text-concrete">
                    Active Geographies
                  </h3>
                  <PublicRounded fontSize="small" className="text-safety" />
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {data?.topCountries?.length > 0 ? (
                    data.topCountries.map(({ code, count }) => (
                      <span
                        key={code}
                        className="rounded-lg border border-line bg-canvas px-3 py-1 font-Roboto text-xs text-chalk"
                      >
                        🌍 {code}: <strong className="text-safety">{count}</strong>
                      </span>
                    ))
                  ) : (
                    <span className="font-Roboto text-xs text-steel">
                      Awaiting country resolution data...
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Live Activity Feed */}
          <div className="mt-8 rounded-2xl border border-line bg-panel p-6">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <h3 className="font-Jakarta text-lg font-bold uppercase text-concrete">
                  Recent Global Estimations Ticker
                </h3>
                <p className="mt-0.5 font-Roboto text-xs text-steel">
                  Live stream of anonymized calculations, export actions, and acquisition sources
                </p>
              </div>
            </div>

            <div className="mt-4 divide-y divide-line/60">
              {data?.recentActivity?.length > 0 ? (
                data.recentActivity.map((act, idx) => (
                  <div key={idx} className="flex flex-wrap items-center justify-between gap-3 py-3 font-Roboto text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-safety/10 px-2 py-0.5 font-semibold text-safety uppercase text-[10px]">
                        {act.type}
                      </span>
                      <span className="font-bold text-chalk">
                        {calcNames[act.calculator] || act.calculator || 'General'}
                      </span>
                      {act.referrerSource && (
                        <span className="rounded-full border border-line bg-canvas px-2 py-0.5 text-[10px] text-steel">
                          via {act.referrerSource}
                        </span>
                      )}
                      {act.summary && (
                        <span className="hidden text-steel lg:inline">
                          — {act.summary}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-steel">
                      <span>{act.unit}</span>
                      <span>•</span>
                      <span>{act.country}</span>
                      <span>•</span>
                      <span>
                        {act.timestamp
                          ? new Date(act.timestamp).toLocaleTimeString()
                          : 'just now'}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center font-Roboto text-xs text-steel">
                  No activity recorded yet. Run a calculation on the calculator hub to see it live here!
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

