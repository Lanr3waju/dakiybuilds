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
    <section className="relative w-full border-b border-line/20 px-6 py-20 text-left md:px-12 md:py-28 lg:py-32 shadow-[0_20px_45px_-20px_rgba(0,0,0,0.25)]">
      <div className="mx-auto w-full max-w-[1700px]">
        {/* Title Block Header */}
        <div className="flex flex-wrap items-center justify-between border-b border-line/40 pb-4 font-Roboto text-xs font-semibold uppercase tracking-[0.22em] text-chalk">
          <div className="flex items-center gap-2">
            <span>[ SHEET 04 / 05 ]</span>
            <span className="text-line">/</span>
            <span className="text-steel">FIELD &amp; TRADE EXECUTION // THE WHY</span>
          </div>
          <span className="text-[11px] text-steel/60">REV. 2026 // SECTION B</span>
        </div>

        {/* Section Header with Apple-Style Manifesto Framing */}
        <div className="mt-10 max-w-4xl text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-safety/30 bg-safety/10 px-4 py-1.5 font-Roboto text-xs font-semibold uppercase tracking-widest text-safety shadow-sm shadow-safety/10">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-safety" />
            The Why Behind dakiyBuilds
          </div>
          <h2 className="mt-5 font-Jakarta text-3xl font-black uppercase leading-[1.1] text-concrete md:text-5xl lg:text-6xl">
            Engineered for the 7:00 PM moment <br className="hidden md:inline" />
            <span className="text-safety">when you need the truth about your site.</span>
          </h2>
          <p className="mt-5 font-Roboto text-lg leading-relaxed text-steel md:text-xl">
            Most construction software was designed for accountants sitting behind desks.
            We engineered dakiyBuilds around the raw friction of the job site—turning chaotic WhatsApp chats, lost change orders, and slipping schedules into total operational clarity.
          </p>
        </div>

        {/* ── Bento Story Grid (Loosened Spacing & Soft Drop Shadows) ──────────────────── */}
        <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          
          {/* ===================================================================
              STORY 1: AI Daily Intelligence & Morning Briefing (Large 7-Col Card)
              =================================================================== */}
          <div className="lg:col-span-7">
            <ScrollRevealComponent>
              <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/40 bg-panel/85 p-8 text-left shadow-[0_15px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all hover:border-safety/50 hover:shadow-[0_20px_50px_-15px_rgba(230,81,0,0.12)] md:p-10">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                      01 // Executive Clarity
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line/50 bg-canvas/80 text-safety shadow-sm">
                      <AutoAwesomeSharp fontSize="small" />
                    </div>
                  </div>

                  <h3 className="mt-5 font-Jakarta text-2xl font-bold uppercase text-concrete md:text-3xl">
                    Know what happened on site before your 7:00 AM call.
                  </h3>

                  <p className="mt-4 font-Roboto text-sm leading-relaxed text-steel md:text-base">
                    You shouldn&apos;t have to chase three site supervisors or untangle forty unread voice notes just to discover why yesterday&apos;s concrete wasn&apos;t poured. We built dakiyBuilds so your site compiles its own operational story. At shift close, the system weaves site logs, delivery tickets, and trade progress into a concise executive briefing—delivered to your screen before your first coffee, surfacing cost variances while there is still time to act.
                  </p>
                </div>

                {/* Animated Live Briefing Visualization Widget */}
                <div className="mt-8 rounded-xl border border-line/50 bg-canvas/80 p-5 font-Roboto text-xs shadow-inner">
                  <div className="flex items-center justify-between border-b border-line/50 pb-3">
                    <div className="flex items-center gap-2.5">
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

                  <div className="mt-3.5 space-y-2.5">
                    <div className="flex items-start gap-2.5 rounded-lg border border-line/50 bg-panel/70 p-3">
                      <WarningAmberRounded sx={{ fontSize: 17 }} className="mt-0.5 shrink-0 text-safety" />
                      <div>
                        <span className="font-semibold text-concrete">20MPa Concrete Pour Complete:</span>{' '}
                        <span className="text-steel">7-day curing window begins. Blockwork trade locked until Mon, 19th.</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-line/30 bg-panel/40 px-3.5 py-2.5 text-[11px]">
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
              <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/40 bg-panel/85 p-8 text-left shadow-[0_15px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all hover:border-safety/50 hover:shadow-[0_20px_50px_-15px_rgba(230,81,0,0.12)] md:p-10">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                      02 // Bottleneck Control
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line/50 bg-canvas/80 text-safety shadow-sm">
                      <TimelineSharp fontSize="small" />
                    </div>
                  </div>

                  <h3 className="mt-5 font-Jakarta text-xl font-bold uppercase text-concrete md:text-2xl">
                    Zero in on the delays that actually cost you money.
                  </h3>

                  <p className="mt-4 font-Roboto text-sm leading-relaxed text-steel md:text-base">
                    Twenty things will encounter friction on an active site this week. Panicking over minor hiccups exhausts your crew and hides true financial exposure. Our critical path engine isolates the unbroken chain of dependencies that directly govern your handover date—instantly distinguishing tasks with float from the zero-float milestones that demand urgent site leadership today.
                  </p>
                </div>

                {/* Animated Critical Path Gantt Mini-Strip Widget */}
                <div className="mt-8 rounded-xl border border-line/50 bg-canvas/80 p-5 font-Roboto shadow-inner">
                  <div className="mb-3 flex items-center justify-between text-[11px]">
                    <span className="font-semibold uppercase tracking-wider text-concrete">Critical Path Inspector</span>
                    <span className="inline-flex items-center gap-1 rounded bg-red-500/10 px-2 py-0.5 font-bold text-red-500">
                      ⚡ 0 Float Days
                    </span>
                  </div>
                  
                  {/* Visual mini bars */}
                  <div className="space-y-2.5 text-[10px]">
                    <div>
                      <div className="flex justify-between text-steel">
                        <span className="text-red-400 font-semibold">Foundation Pour (Critical)</span>
                        <span>Jul 15 – Jul 25</span>
                      </div>
                      <div className="mt-1.5 h-3.5 w-full rounded bg-panel overflow-hidden">
                        <div className="h-full w-full rounded bg-red-600 shadow-[0_0_8px_rgba(220,38,38,0.5)] animate-pulse" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-steel">
                        <span>Perimeter Drainage (Float: +4d)</span>
                        <span>Jul 20 – Jul 28</span>
                      </div>
                      <div className="mt-1.5 h-3.5 w-full rounded bg-panel overflow-hidden">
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
              <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/40 bg-panel/85 p-8 text-left shadow-[0_15px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all hover:border-safety/50 hover:shadow-[0_20px_50px_-15px_rgba(230,81,0,0.12)]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                      03 // Zero-Friction Setup
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line/50 bg-canvas/80 text-safety shadow-sm">
                      <ListAltSharp fontSize="small" />
                    </div>
                  </div>

                  <h3 className="mt-5 font-Jakarta text-xl font-bold uppercase text-concrete">
                    From empty plot to sequenced schedule in 60 seconds.
                  </h3>

                  <p className="mt-4 font-Roboto text-sm leading-relaxed text-steel">
                    Nobody entered the construction industry to spend entire Sundays typing hundreds of repetitive tasks into rigid spreadsheets. When you launch a project in dakiyBuilds, trade-dependent templates sequence structural phases, curing windows, and first fixes automatically. Shift a slab pour by three days, and every dependent milestone shifts downstream with zero manual recalculation.
                  </p>
                </div>

                {/* Phase cascade visual widget */}
                <div className="mt-8 space-y-2 rounded-xl border border-line/50 bg-canvas/80 p-4 font-Roboto text-[11px] shadow-inner">
                  {['Substructure & Footings', 'Superstructure & Slabs', 'MEP First Fix', 'Finishes & Handover'].map((phase, idx) => (
                    <div key={phase} className="flex items-center justify-between rounded-lg border border-line/40 bg-panel/60 px-3 py-2">
                      <span className="flex items-center gap-2 text-concrete">
                        <CheckCircleRounded sx={{ fontSize: 14 }} className="text-safety" />
                        {phase}
                      </span>
                      <span className="text-[10px] text-steel">Ph. {idx + 1}</span>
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
              <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/40 bg-panel/85 p-8 text-left shadow-[0_15px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all hover:border-safety/50 hover:shadow-[0_20px_50px_-15px_rgba(230,81,0,0.12)]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                      04 // Permanent Audit Trail
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line/50 bg-canvas/80 text-safety shadow-sm">
                      <ChatSharp fontSize="small" />
                    </div>
                  </div>

                  <h3 className="mt-5 font-Jakarta text-xl font-bold uppercase text-concrete">
                    End the &apos;I thought you approved that variation&apos; dispute.
                  </h3>

                  <p className="mt-4 font-Roboto text-sm leading-relaxed text-steel">
                    Multi-thousand-dollar variation approvals and structural modifications shouldn&apos;t evaporate into messy WhatsApp groups that half the contractors have muted. Every project receives a dedicated Boardroom broadcast channel. When an architect or owner approves a variation, everyone on the job receives an immediate notification, locking timestamped sign-offs directly to the project ledger.
                  </p>
                </div>

                {/* Boardroom decision widget */}
                <div className="mt-8 rounded-xl border border-line/50 bg-canvas/80 p-4 font-Roboto text-xs shadow-inner">
                  <div className="flex items-center justify-between text-[10px] text-steel pb-2 border-b border-line/40">
                    <span>Boardroom Log #104</span>
                    <span className="text-safety font-semibold">Broadcast Sent</span>
                  </div>
                  <div className="mt-2.5 rounded-lg bg-panel/80 p-3 border border-line/50">
                    <div className="flex items-center gap-1.5 text-concrete font-bold text-[11px]">
                      <NotificationsActiveRounded sx={{ fontSize: 14 }} className="text-safety" />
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
              <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/40 bg-panel/85 p-8 text-left shadow-[0_15px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all hover:border-safety/50 hover:shadow-[0_20px_50px_-15px_rgba(230,81,0,0.12)]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                      05 // Zero Lock-in
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line/50 bg-canvas/80 text-safety shadow-sm">
                      <FileUploadSharp fontSize="small" />
                    </div>
                  </div>

                  <h3 className="mt-5 font-Jakarta text-xl font-bold uppercase text-concrete">
                    Keep months of planning. Ditch clunky desktop software.
                  </h3>

                  <p className="mt-4 font-Roboto text-sm leading-relaxed text-steel">
                    You spent weeks perfecting an intricate schedule in Microsoft Project or Excel, but nobody on site can open an .mpp file on a phone in the mud. Drag your existing file into dakiyBuilds, and it transforms instantly into an interactive, mobile-ready live Gantt chart with automated rollup across trades—preserving every task relationship while making progress trackable from the field.
                  </p>
                </div>

                {/* File import conversion widget */}
                <div className="mt-8 rounded-xl border border-line/50 bg-canvas/80 p-4 font-Roboto shadow-inner">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 rounded-lg border border-line/50 bg-panel px-3 py-2 font-Roboto text-[11px] font-medium text-concrete">
                      <FolderZipSharp sx={{ fontSize: 16 }} className="text-safety" />
                      schedule_rev4.mpp
                    </div>
                    <ArrowForwardRounded sx={{ fontSize: 16 }} className="text-chalk" />
                    <div className="rounded-lg border border-chalk/40 bg-chalk/10 px-3 py-2 text-[11px] font-bold text-chalk">
                      Live Gantt
                    </div>
                  </div>
                  <div className="mt-2.5 text-center text-[10px] text-steel">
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
              <div className="card-lift group relative overflow-hidden rounded-2xl border border-line/40 bg-panel/85 p-8 text-left shadow-[0_15px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all hover:border-safety/50 hover:shadow-[0_20px_50px_-15px_rgba(230,81,0,0.12)] md:p-12">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
                  <div className="md:col-span-7">
                    <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                      06 // Field Accountability
                    </span>
                    <h3 className="mt-3 font-Jakarta text-2xl font-bold uppercase text-concrete md:text-3xl">
                      Every trade knows what they own—and what they&apos;re waiting on.
                    </h3>
                    <p className="mt-4 font-Roboto text-base leading-relaxed text-steel">
                      Subcontractors arriving on site only to discover predecessor work unfinished wastes thousands in standby time and creates friction. With granular role-based permissions, electricians, plumbers, and masons see only their scope, get notified the moment predecessor work finishes, and log site progress with zero clutter.
                    </p>
                  </div>

                  <div className="md:col-span-5">
                    <div className="rounded-xl border border-line/50 bg-canvas/80 p-5 font-Roboto text-xs shadow-inner">
                      <div className="flex items-center justify-between border-b border-line/50 pb-2.5">
                        <div className="flex items-center gap-2 font-bold text-concrete">
                          <AssignmentIndSharp fontSize="small" className="text-safety" />
                          Role-Based Field Dispatch
                        </div>
                        <span className="rounded bg-safety/10 px-2 py-0.5 text-[10px] font-bold text-safety">Live</span>
                      </div>
                      <div className="mt-3.5 space-y-2.5 text-[11px]">
                        <div className="flex items-center justify-between rounded-lg border border-line/50 bg-panel px-3.5 py-2.5">
                          <span className="text-concrete font-medium">Main Contractor</span>
                          <span className="text-green-500 font-semibold">Full Budget &amp; Schedule Control</span>
                        </div>
                        <div className="flex items-center justify-between rounded-lg border border-line/50 bg-panel px-3.5 py-2.5">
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
      </div>
    </section>
  )
}

export default DakiybuildsPromoSection
