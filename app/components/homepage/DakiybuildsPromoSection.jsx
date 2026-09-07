'use client'

import ScrollRevealComponent from './ScrollRevealComponent'
import {
  AutoAwesomeSharp,
  TimelineSharp,
  ListAltSharp,
  ChatSharp,
  FileUploadSharp,
  AssignmentIndSharp,
  CheckCircleRounded,
  WarningAmberRounded,
  NotificationsActiveRounded,
  FolderZipSharp,
  ArrowForwardRounded,
} from '@mui/icons-material'

function DakiybuildsPromoSection() {
  return (
    <section className="relative px-4 py-16 md:px-12 md:py-24">
      {/* Title Block Header */}
      <div className="flex flex-wrap items-center justify-between border-b border-line/60 pb-3 font-Roboto text-xs font-semibold uppercase tracking-[0.22em] text-chalk">
        <div className="flex items-center gap-2">
          <span>[ SHEET 02 / 03 ]</span>
          <span className="text-line">/</span>
          <span className="text-steel">FIELD &amp; TRADE EXECUTION // THE WHY</span>
        </div>
        <span className="text-[11px] text-steel/60">REV. 2026 // SECTION B</span>
      </div>

      {/* Section Header with Apple-Style Manifesto Framing */}
      <div className="mt-8 max-w-3xl text-left">
        <div className="inline-flex items-center gap-2 rounded-full border border-safety/30 bg-safety/10 px-3.5 py-1 font-Roboto text-xs font-semibold uppercase tracking-widest text-safety">
          <span className="h-1.5 w-1.5 animate-ping rounded-full bg-safety" />
          The Why Behind dakiyBuilds
        </div>
        <h2 className="mt-4 font-Jakarta text-3xl font-black uppercase leading-[1.12] text-concrete md:text-5xl">
          Engineered for the 7:00 PM moment <br className="hidden md:inline" />
          <span className="text-safety">when you need the truth about your site.</span>
        </h2>
        <p className="mt-4 font-Roboto text-base leading-relaxed text-steel md:text-lg">
          Most construction software was designed for accountants sitting behind desks.
          We engineered dakiyBuilds around the raw friction of the job site—turning chaotic WhatsApp chats, lost change orders, and slipping schedules into total operational clarity.
        </p>
      </div>

      {/* ── Bento Story Grid ─────────────────────────────────────────────── */}
      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
        
        {/* ===================================================================
            STORY 1: AI Daily Intelligence & Morning Briefing (Large 7-Col Card)
            =================================================================== */}
        <div className="lg:col-span-7">
          <ScrollRevealComponent>
            <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/80 bg-panel/95 p-6 text-left shadow-sm backdrop-blur-md transition-all hover:border-safety/70 md:p-8">
              {/* Card top */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                    01 // Executive Clarity
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-canvas text-safety">
                    <AutoAwesomeSharp fontSize="small" />
                  </div>
                </div>

                <h3 className="mt-4 font-Jakarta text-2xl font-bold uppercase text-concrete md:text-3xl">
                  Know what happened on site before your 7:00 AM call.
                </h3>

                <div className="mt-4 space-y-3">
                  <div className="rounded-lg border-l-2 border-steel/40 bg-canvas/40 p-3 font-Roboto text-sm text-steel">
                    <span className="font-semibold text-concrete">The site reality:</span> You shouldn&apos;t have to call three site supervisors and parse unread voice notes just to discover why concrete wasn&apos;t poured yesterday.
                  </div>
                  <p className="font-Roboto text-sm leading-relaxed text-steel">
                    <span className="font-semibold text-concrete">Why we built it:</span> At the close of every shift, our AI ingests site logs, receipts, and trade milestones, compiling a concise executive briefing before you pour your morning coffee—flagging cost overruns and delays before they compound.
                  </p>
                </div>
              </div>

              {/* Animated Live Briefing Visualization Widget */}
              <div className="mt-6 rounded-xl border border-line/90 bg-canvas/90 p-4 font-Roboto text-xs">
                <div className="flex items-center justify-between border-b border-line/60 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                    </span>
                    <span className="font-semibold uppercase tracking-wider text-concrete">
                      24h Field Briefing // Project Alpha
                    </span>
                  </div>
                  <span className="text-[10px] text-steel">Updated 06:00 WAT</span>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="flex items-start gap-2 rounded-lg border border-line/60 bg-panel/70 p-2.5">
                    <WarningAmberRounded sx={{ fontSize: 16 }} className="mt-0.5 shrink-0 text-safety" />
                    <div>
                      <span className="font-semibold text-concrete">20MPa Concrete Pour Complete:</span>{' '}
                      <span className="text-steel">7-day curing window begins. Blockwork trade locked until Mon, 19th.</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-line/40 bg-panel/40 px-3 py-2 text-[11px]">
                    <span className="text-steel">Budget Burn Rate</span>
                    <span className="font-bold text-green-500">94.2% on pace · No cost variance detected</span>
                  </div>
                </div>
              </div>
            </div>
          </ScrollRevealComponent>
        </div>

        {/* ===================================================================
            STORY 2: Critical Path & Bottleneck Detection (5-Col Card)
            =================================================================== */}
        <div className="lg:col-span-5">
          <ScrollRevealComponent delay={60}>
            <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/80 bg-panel/95 p-6 text-left shadow-sm backdrop-blur-md transition-all hover:border-safety/70 md:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                    02 // Bottleneck Control
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-canvas text-safety">
                    <TimelineSharp fontSize="small" />
                  </div>
                </div>

                <h3 className="mt-4 font-Jakarta text-xl font-bold uppercase text-concrete md:text-2xl">
                  Zero in on the delays that actually cost you money.
                </h3>

                <div className="mt-4 space-y-3">
                  <div className="rounded-lg border-l-2 border-steel/40 bg-canvas/40 p-3 font-Roboto text-sm text-steel">
                    <span className="font-semibold text-concrete">The site reality:</span> Twenty things go wrong on site every week. Panicking over non-critical hiccups exhausts your team and hides true risk.
                  </div>
                  <p className="font-Roboto text-sm leading-relaxed text-steel">
                    <span className="font-semibold text-concrete">Why we built it:</span> One tap highlights the Critical Path—instantly separating tasks with breathing room from the unforgiving milestones that would push back handover.
                  </p>
                </div>
              </div>

              {/* Animated Critical Path Gantt Mini-Strip Widget */}
              <div className="mt-6 rounded-xl border border-line/90 bg-canvas/90 p-4 font-Roboto">
                <div className="mb-2 flex items-center justify-between text-[11px]">
                  <span className="font-semibold uppercase tracking-wider text-concrete">Critical Path Inspector</span>
                  <span className="inline-flex items-center gap-1 rounded bg-red-500/10 px-2 py-0.5 font-bold text-red-500">
                    ⚡ 0 Float Days
                  </span>
                </div>
                
                {/* Visual mini bars */}
                <div className="space-y-2 text-[10px]">
                  <div>
                    <div className="flex justify-between text-steel">
                      <span className="text-red-400 font-semibold">Foundation Pour (Critical)</span>
                      <span>Jul 15 – Jul 25</span>
                    </div>
                    <div className="mt-1 h-3.5 w-full rounded bg-panel overflow-hidden">
                      <div className="h-full w-full rounded bg-red-600 shadow-[0_0_8px_rgba(220,38,38,0.5)] animate-pulse" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-steel">
                      <span>Perimeter Drainage (Float: +4d)</span>
                      <span>Jul 20 – Jul 28</span>
                    </div>
                    <div className="mt-1 h-3.5 w-full rounded bg-panel overflow-hidden">
                      <div className="h-full w-3/4 rounded bg-chalk/80" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollRevealComponent>
        </div>

        {/* ===================================================================
            STORY 3: Instant Schedule Sequencing (4-Col Card)
            =================================================================== */}
        <div className="lg:col-span-4">
          <ScrollRevealComponent delay={100}>
            <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/80 bg-panel/95 p-6 text-left shadow-sm backdrop-blur-md transition-all hover:border-safety/70">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                    03 // Zero-Friction Setup
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-canvas text-safety">
                    <ListAltSharp fontSize="small" />
                  </div>
                </div>

                <h3 className="mt-4 font-Jakarta text-xl font-bold uppercase text-concrete">
                  From empty plot to sequenced schedule in 60 seconds.
                </h3>

                <div className="mt-4 space-y-3">
                  <div className="rounded-lg border-l-2 border-steel/40 bg-canvas/40 p-3 font-Roboto text-xs text-steel">
                    <span className="font-semibold text-concrete">The site reality:</span> Nobody wants to waste Sundays typing 100 repetitive tasks into a complex spreadsheet.
                  </div>
                  <p className="font-Roboto text-xs leading-relaxed text-steel">
                    <span className="font-semibold text-concrete">Why we built it:</span> Select your project type, and a fully sequenced, trade-dependent timeline is pre-assembled. Adjust dates, and downstream dependencies shift automatically.
                  </p>
                </div>
              </div>

              {/* Phase cascade visual widget */}
              <div className="mt-6 space-y-1.5 rounded-xl border border-line/90 bg-canvas/90 p-3 font-Roboto text-[11px]">
                {['Substructure & Footings', 'Superstructure & Slabs', 'MEP First Fix', 'Finishes & Handover'].map((phase, idx) => (
                  <div key={phase} className="flex items-center justify-between rounded-lg border border-line/50 bg-panel/60 px-2.5 py-1.5">
                    <span className="flex items-center gap-1.5 text-concrete">
                      <CheckCircleRounded sx={{ fontSize: 13 }} className="text-safety" />
                      {phase}
                    </span>
                    <span className="text-[9px] text-steel">Ph. {idx + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          </ScrollRevealComponent>
        </div>

        {/* ===================================================================
            STORY 4: The Project Boardroom (4-Col Card)
            =================================================================== */}
        <div className="lg:col-span-4">
          <ScrollRevealComponent delay={140}>
            <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/80 bg-panel/95 p-6 text-left shadow-sm backdrop-blur-md transition-all hover:border-safety/70">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                    04 // Audit Trail
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-canvas text-safety">
                    <ChatSharp fontSize="small" />
                  </div>
                </div>

                <h3 className="mt-4 font-Jakarta text-xl font-bold uppercase text-concrete">
                  End the &apos;I thought you approved that variation&apos; dispute.
                </h3>

                <div className="mt-4 space-y-3">
                  <div className="rounded-lg border-l-2 border-steel/40 bg-canvas/40 p-3 font-Roboto text-xs text-steel">
                    <span className="font-semibold text-concrete">The site reality:</span> Multi-thousand-dollar change orders get lost in 500-message WhatsApp group chats that half the crew mutes.
                  </div>
                  <p className="font-Roboto text-xs leading-relaxed text-steel">
                    <span className="font-semibold text-concrete">Why we built it:</span> Every project gets a dedicated Boardroom. Post a change order or photo, and the entire team receives an instant notification, keeping sign-offs tied to the project forever.
                  </p>
                </div>
              </div>

              {/* Boardroom decision widget */}
              <div className="mt-6 rounded-xl border border-line/90 bg-canvas/90 p-3 font-Roboto text-xs">
                <div className="flex items-center justify-between text-[10px] text-steel pb-1.5 border-b border-line/50">
                  <span>Boardroom Log #104</span>
                  <span className="text-safety font-semibold">Broadcast Sent</span>
                </div>
                <div className="mt-2 rounded-lg bg-panel p-2.5 border border-line/60">
                  <div className="flex items-center gap-1.5 text-concrete font-bold text-[11px]">
                    <NotificationsActiveRounded sx={{ fontSize: 13 }} className="text-safety" />
                    Variation #03 Approved
                  </div>
                  <p className="mt-1 text-[10px] text-steel leading-tight">
                    Structural rebar size updated to 16mm per engineering spec.
                  </p>
                </div>
              </div>
            </div>
          </ScrollRevealComponent>
        </div>

        {/* ===================================================================
            STORY 5: 1-Click MS Project & Excel Migration (4-Col Card)
            =================================================================== */}
        <div className="lg:col-span-4">
          <ScrollRevealComponent delay={180}>
            <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/80 bg-panel/95 p-6 text-left shadow-sm backdrop-blur-md transition-all hover:border-safety/70">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                    05 // Zero Lock-in
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-canvas text-safety">
                    <FileUploadSharp fontSize="small" />
                  </div>
                </div>

                <h3 className="mt-4 font-Jakarta text-xl font-bold uppercase text-concrete">
                  Keep months of planning. Ditch clunky desktop software.
                </h3>

                <div className="mt-4 space-y-3">
                  <div className="rounded-lg border-l-2 border-steel/40 bg-canvas/40 p-3 font-Roboto text-xs text-steel">
                    <span className="font-semibold text-concrete">The site reality:</span> You perfected an MS Project file, but nobody on site can open an .mpp file on a phone in the mud.
                  </div>
                  <p className="font-Roboto text-xs leading-relaxed text-steel">
                    <span className="font-semibold text-concrete">Why we built it:</span> Drop your existing file in, and dakiyBuilds converts it instantly into a mobile-ready live Gantt chart with automated rollup across trades.
                  </p>
                </div>
              </div>

              {/* File import conversion widget */}
              <div className="mt-6 rounded-xl border border-line/90 bg-canvas/90 p-3 font-Roboto">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 rounded-lg border border-line/60 bg-panel px-2.5 py-1.5 font-Roboto text-[11px] font-medium text-concrete">
                    <FolderZipSharp sx={{ fontSize: 15 }} className="text-safety" />
                    schedule_rev4.mpp
                  </div>
                  <ArrowForwardRounded sx={{ fontSize: 16 }} className="text-chalk" />
                  <div className="rounded-lg border border-chalk/40 bg-chalk/10 px-2.5 py-1.5 text-[11px] font-bold text-chalk">
                    Live Gantt
                  </div>
                </div>
                <div className="mt-2 text-center text-[10px] text-steel">
                  48 Tasks &amp; Milestones successfully linked
                </div>
              </div>
            </div>
          </ScrollRevealComponent>
        </div>

        {/* ===================================================================
            STORY 6: Granular Per-Trade Accountability (Full-Width Bottom Banner)
            =================================================================== */}
        <div className="lg:col-span-12">
          <ScrollRevealComponent delay={120}>
            <div className="card-lift group relative overflow-hidden rounded-2xl border border-line/80 bg-panel/95 p-6 text-left shadow-sm backdrop-blur-md transition-all hover:border-safety/70 md:p-8">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
                <div className="md:col-span-7">
                  <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                    06 // Field Accountability
                  </span>
                  <h3 className="mt-2 font-Jakarta text-2xl font-bold uppercase text-concrete md:text-3xl">
                    Every trade knows what they own—and what they&apos;re waiting on.
                  </h3>
                  <p className="mt-3 font-Roboto text-sm leading-relaxed text-steel">
                    Subcontractors arriving to find predecessor work unfinished wastes thousands in standby time and creates friction.
                    With granular per-person permissions, electricians, plumbers, and masons see only their tasks, get notified when predecessors finish, and log site progress with zero clutter.
                  </p>
                </div>

                <div className="md:col-span-5">
                  <div className="rounded-xl border border-line/90 bg-canvas/90 p-4 font-Roboto text-xs">
                    <div className="flex items-center justify-between border-b border-line/60 pb-2">
                      <div className="flex items-center gap-1.5 font-bold text-concrete">
                        <AssignmentIndSharp fontSize="small" className="text-safety" />
                        Role-Based Field Dispatch
                      </div>
                      <span className="rounded bg-safety/10 px-2 py-0.5 text-[10px] font-bold text-safety">Live</span>
                    </div>
                    <div className="mt-3 space-y-2 text-[11px]">
                      <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel px-3 py-2">
                        <span className="text-concrete font-medium">Main Contractor</span>
                        <span className="text-green-500 font-semibold">Full Budget &amp; Schedule Control</span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg border border-line/60 bg-panel px-3 py-2">
                        <span className="text-concrete font-medium">Electrical Subcontractor</span>
                        <span className="text-chalk font-semibold">1st Fix Conduit (Only Assigned Tasks)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollRevealComponent>
        </div>

      </div>
    </section>
  )
}

export default DakiybuildsPromoSection
