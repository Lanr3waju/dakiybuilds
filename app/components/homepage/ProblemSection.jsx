'use client'

import ScrollRevealComponent from './ScrollRevealComponent'
import {
  ChatBubbleOutlineRounded,
  TableChartOutlined,
  FolderOffOutlined,
  AssignmentLateOutlined,
} from '@mui/icons-material'

const painPoints = [
  {
    icon: ChatBubbleOutlineRounded,
    tool: 'Group Chats & Voice Notes',
    title: 'Key decisions get buried',
    description:
      'Client variation approvals, material confirmations, and supervisor instructions vanish underneath hundreds of daily messages.',
  },
  {
    icon: TableChartOutlined,
    tool: 'Disconnected Spreadsheets',
    title: 'Budgets go out of sync',
    description:
      'Estimated costs live in one workbook while actual cash purchases and subcontractor claims live in another—hiding overruns until weeks later.',
  },
  {
    icon: AssignmentLateOutlined,
    tool: 'Static Schedules & Paper Logs',
    title: 'Delays compound silently',
    description:
      'When field progress is written on paper or texted sporadically, no one notices a downstream trade bottleneck until crews are standing idle.',
  },
  {
    icon: FolderOffOutlined,
    tool: 'Personal Phones & Email Threads',
    title: 'Documents and receipts scatter',
    description:
      'Revised drawings, municipal permits, delivery notes, and receipts sit on different devices, making handovers and disputes exhausting.',
  },
]

export default function ProblemSection() {
  return (
    <section
      id="problem"
      className="relative w-full border-b border-slate-200/80 bg-slate-50/70 px-4 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <ScrollRevealComponent>
          <div className="max-w-3xl text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 font-Roboto text-xs font-semibold uppercase tracking-wider text-slate-600">
              The Problem
            </span>
            <h2 className="mt-4 font-Jakarta text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              Construction projects are difficult to monitor when critical facts live in five different places.
            </h2>
            <p className="mt-3 font-Roboto text-base leading-relaxed text-slate-600">
              Most delays and margin leaks do not happen because teams lack effort. They happen because documents, budgets, tasks, and daily site updates are scattered across tools that never talk to each other.
            </p>
          </div>
        </ScrollRevealComponent>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {painPoints.map((item, idx) => {
            const Icon = item.icon
            return (
              <ScrollRevealComponent key={item.title} delay={idx * 70}>
                <div className="card-lift flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-[#0E5A87]/40 hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#C7510C]">
                      <Icon fontSize="small" />
                    </div>
                    <span className="font-Roboto text-[11px] font-medium text-slate-400">
                      {item.tool}
                    </span>
                  </div>
                  <h3 className="mt-5 font-Jakarta text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 font-Roboto text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              </ScrollRevealComponent>
            )
          })}
        </div>
      </div>
    </section>
  )
}
