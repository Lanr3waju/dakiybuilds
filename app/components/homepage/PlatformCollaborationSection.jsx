'use client'

import { useState } from 'react'
import {
  AccountBalanceWalletRounded,
  ViewTimelineRounded,
  FolderCopyRounded,
  AdminPanelSettingsRounded,
  ForumRounded,
  CheckRounded,
} from '@mui/icons-material'
import { track } from '@vercel/analytics'
import ScrollRevealComponent from './ScrollRevealComponent'

const PILLARS = [
  {
    id: 'budgets',
    label: 'Budgets & Expenses',
    icon: AccountBalanceWalletRounded,
    headline: 'Keep every dollar aligned across planned budgets, expenses, and change orders.',
    description:
      'Break project budgets into Labor, Material, Equipment, Subcontractor, and Others. Every logged expenditure updates your remaining balance immediately, while approved variations track against your working contract sum.',
    bullets: [
      'Real-time planned vs. actual variance alerts',
      'Receipt-backed expenditure ledger by category',
      'Separate Variation / Change Orders register',
    ],
    preview: {
      title: 'Financial Control & Permission Scope',
      rows: [
        { k: 'Material Budget', v: '$195,000 planned · $142,000 spent' },
        { k: 'Approved Variations', v: '+$14,200 added to working contract sum' },
        { k: 'Financial Alert', v: 'Instant warning if spend exceeds contract value' },
      ],
    },
  },
  {
    id: 'schedules',
    label: 'Schedules & Gantt',
    icon: ViewTimelineRounded,
    headline: 'Sequence trades cleanly and see your critical path automatically.',
    description:
      'Start fast from pre-built residential or commercial templates—or import existing MS Project XML schedules. Critical path tasks update automatically so you know which delay affects handover.',
    bullets: [
      'Automatic progress rollup from task completion',
      'Critical path calculation across dependencies',
      'Instant task notifications assigned to team members',
    ],
    preview: {
      title: 'Live Schedule & Task Coordination',
      rows: [
        { k: 'Critical Chain', v: 'Slab Pour -> Electrical Rough-In -> Ceiling Close' },
        { k: 'MS Project Sync', v: 'Import standard .xml task trees directly' },
        { k: 'Team Alerts', v: 'Assignees receive email/system alerts on new tasks' },
      ],
    },
  },
  {
    id: 'documents',
    label: 'Document Vault',
    icon: FolderCopyRounded,
    headline: 'One searchable library for drawings, contracts, permits, and site receipts.',
    description:
      'Stop digging through old phone backups when a municipal inspector or client asks for a drawing or payment receipt. Organize files by category, search by name, and control who can add or view.',
    bullets: [
      'Architectural drawings, contracts, permits, receipts',
      'Fast keyword filtering & date sorting',
      'Controlled view vs. upload permissions',
    ],
    preview: {
      title: 'Project Document Control',
      rows: [
        { k: 'Drawings & Specs', v: 'Structural Slab Rev 04.pdf · Uploaded by Engineer' },
        { k: 'Supplier Receipts', v: 'Steel Bar Batch #19 Receipt.pdf · Verified' },
        { k: 'Access Policy', v: 'Read access for Client · Upload for Site Admin' },
      ],
    },
  },
  {
    id: 'permissions',
    label: 'Granular Permissions',
    icon: AdminPanelSettingsRounded,
    headline: 'Share schedule and log visibility with crews or clients—without exposing sensitive margins.',
    description:
      'Pick a role preset (Super Admin, Manager, Supervisor, Consultant, Site Staff, or Client), then toggle individual view and edit permissions across Schedules, Resources, Budgets, Expenditures, Docs, Logs, AI, and Boardrooms.',
    bullets: [
      'Separate View and Edit flags for every module',
      '6 ready-made construction role presets',
      'Fully customizable per person after invite',
    ],
    preview: {
      title: 'Role Example: Electrical Supervisor',
      rows: [
        { k: 'Schedule & Daily Logs', v: 'Allowed: View & Add field updates' },
        { k: 'Documents & Boardrooms', v: 'Allowed: View approved project drawings' },
        { k: 'Budgets & Company Margins', v: 'Restricted: Hidden cleanly across UI' },
      ],
    },
  },
  {
    id: 'communication',
    label: 'Boardrooms & Field Logs',
    icon: ForumRounded,
    headline: 'Dedicated project boardrooms and timestamped field logs in one workspace.',
    description:
      'Create focused Boardrooms for sub-teams, consultants, or client updates alongside structured daily site logs that capture site activity and weather snapshots—keeping all decisions attached to the build.',
    bullets: [
      'Private topic boardrooms with selectable membership',
      'Real-time updates + automated assignment alerts',
      'Daily field logs linked directly to AI briefings',
    ],
    preview: {
      title: 'Connected Team Communication',
      rows: [
        { k: 'Structural Boardroom', v: 'Engineer + Mason Lead + PM aligned on Pour #4' },
        { k: 'Daily Site Log #42', v: '20 personnel on site · 31°C Clear · Conduit flagged' },
        { k: 'Audit Clarity', v: 'Every decision stays searchable under the project' },
      ],
    },
  },
]

export default function PlatformCollaborationSection() {
  const [selectedId, setSelectedId] = useState('budgets')
  const current = PILLARS.find((p) => p.id === selectedId) || PILLARS[0]

  return (
    <section
      id="platform"
      className="relative w-full border-b border-slate-200/80 bg-slate-50/70 px-4 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <ScrollRevealComponent>
          <div className="max-w-3xl text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 font-Roboto text-xs font-semibold uppercase tracking-wider text-slate-600">
              Project Management &amp; Collaboration
            </span>
            <h2 className="mt-4 font-Jakarta text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              Documents, budgets, schedules, permissions, and communication—working as one system.
            </h2>
            <p className="mt-3 font-Roboto text-base leading-relaxed text-slate-600">
              Select a module below to see how DakiyBuilds keeps field teams, managers, consultants, and clients coordinated without leaking sensitive financial controls.
            </p>
          </div>
        </ScrollRevealComponent>

        {/* Interactive Module Switcher */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left selector tabs */}
          <div className="flex flex-row gap-2 overflow-x-auto pb-2 lg:col-span-4 lg:flex-col lg:overflow-visible lg:pb-0">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon
              const isSelected = pillar.id === selectedId
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(pillar.id)
                    track('platform_pillar_selected', { pillar: pillar.id })
                  }}
                  className={`flex shrink-0 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-all duration-300 lg:w-full ${
                    isSelected
                      ? 'border-[#0E5A87] bg-white shadow-sm ring-1 ring-[#0E5A87]/20'
                      : 'border-slate-200 bg-white/70 text-slate-600 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      isSelected ? 'bg-[#0E5A87] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <Icon style={{ fontSize: 18 }} />
                  </div>
                  <span
                    className={`font-Jakarta text-sm font-bold ${
                      isSelected ? 'text-slate-900' : 'text-slate-700'
                    }`}
                  >
                    {pillar.label}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Right detail panel */}
          <div className="lg:col-span-8">
            <div
              key={current.id}
              className="panel-enter rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8"
            >
              <h3 className="font-Jakarta text-xl font-bold text-slate-900 sm:text-2xl">
                {current.headline}
              </h3>
              <p className="mt-3 font-Roboto text-sm leading-relaxed text-slate-600 sm:text-base">
                {current.description}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {current.bullets.map((bullet) => (
                  <div
                    key={bullet}
                    className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 font-Roboto text-xs font-medium text-slate-700"
                  >
                    <CheckRounded style={{ fontSize: 16 }} className="mt-0.5 shrink-0 text-[#0E5A87]" />
                    <span>{bullet}</span>
                  </div>
                ))}
              </div>

              {/* Clean structural preview card */}
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                <p className="font-Roboto text-[11px] font-bold uppercase tracking-wider text-[#0E5A87]">
                  {current.preview.title}
                </p>
                <div className="mt-3 divide-y divide-slate-200/80 rounded-lg border border-slate-200 bg-white">
                  {current.preview.rows.map((row) => (
                    <div
                      key={row.k}
                      className="flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center"
                    >
                      <span className="font-Roboto text-xs font-bold text-slate-900">{row.k}</span>
                      <span className="font-Roboto text-xs text-slate-600">{row.v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
