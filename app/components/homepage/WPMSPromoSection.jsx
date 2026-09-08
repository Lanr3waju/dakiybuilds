'use client'

import ScrollRevealComponent from './ScrollRevealComponent'
import {
  UpdateSharp,
  EqualizerSharp,
  Diversity1Sharp,
  InsightsSharp,
  ErrorOutlineSharp,
  FolderZipSharp,
  SyncRounded,
  ReceiptLongRounded,
  EngineeringRounded,
  WbSunnyRounded,
  VerifiedUserSharp,
  ArrowForwardRounded,
} from '@mui/icons-material'

function WPMSPromoSection() {
  return (
    <section id="sheet-01" className="relative w-full border-b border-line/20 px-6 py-20 text-left md:px-12 md:py-28 lg:py-32 shadow-[0_20px_45px_-20px_rgba(0,0,0,0.25)]">
      <div className="mx-auto w-full max-w-[1700px]">
        {/* Title Block Header */}
        <div className="flex flex-wrap items-center justify-between border-b border-line/40 pb-4 font-Roboto text-xs font-semibold uppercase tracking-[0.22em] text-chalk">
          <div className="flex items-center gap-2">
            <span>[ SHEET 01 / 03 ]</span>
            <span className="text-line">/</span>
            <span className="text-steel">FIELD SYNCHRONIZATION // THE SINGLE TRUTH</span>
          </div>
          <span className="text-[11px] text-steel/60">REV. 03 // SECTION A</span>
        </div>

        {/* Section Header with Manifesto Framing */}
        <div className="mt-10 max-w-4xl text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-safety/30 bg-safety/10 px-4 py-1.5 font-Roboto text-xs font-semibold uppercase tracking-widest text-safety shadow-sm shadow-safety/10">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-safety" />
            Continuous Field Sync
          </div>
          <h2 className="mt-5 font-Jakarta text-3xl font-black uppercase leading-[1.1] text-concrete md:text-5xl lg:text-6xl">
            Your site already moved online. <br className="hidden md:inline" />
            <span className="text-safety">Your paperwork hasn&apos;t.</span>
          </h2>
          <p className="mt-5 font-Roboto text-lg leading-relaxed text-steel md:text-xl">
            Replace disjointed binders, lost WhatsApp voice notes, and fragmented spreadsheets with a single, continuously synchronized field workspace that keeps the job site and head office on the exact same page.
          </p>
        </div>

        {/* ── Bento Grid ──────────────────────────────────────────────────── */}
        <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">

          {/* ===================================================================
              BENTO 1: Real-Time Field & Office Synchronization (Large 7-Col Card)
              =================================================================== */}
          <div className="lg:col-span-7">
            <ScrollRevealComponent>
              <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/40 bg-panel/85 p-8 text-left shadow-[0_15px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all hover:border-safety/50 hover:shadow-[0_20px_50px_-15px_rgba(230,81,0,0.12)] md:p-10">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                      01 // Real-Time Sync
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line/50 bg-canvas/80 text-safety shadow-sm">
                      <UpdateSharp fontSize="small" />
                    </div>
                  </div>

                  <h3 className="mt-5 font-Jakarta text-2xl font-bold uppercase text-concrete md:text-3xl">
                    One live truth across field and office.
                  </h3>

                  <p className="mt-4 font-Roboto text-sm leading-relaxed text-steel md:text-base">
                    No more building off a superseded PDF drawing or an outdated schedule someone forgot to email. When any trade logs completion in the field, numbers synchronize instantly across every project manager tablet and executive dashboard—stopping costly mistakes before concrete cures.
                  </p>
                </div>

                {/* Animated Sync Pipeline Widget */}
                <div className="mt-8 rounded-xl border border-line/50 bg-canvas/80 p-5 font-Roboto text-xs shadow-inner">
                  <div className="flex items-center justify-between border-b border-line/50 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                      </span>
                      <span className="font-semibold uppercase tracking-wider text-concrete">
                        Live Sync Channel // Bidirectional Active
                      </span>
                    </div>
                    <span className="text-[10px] text-green-400 font-semibold flex items-center gap-1">
                      <SyncRounded sx={{ fontSize: 13 }} className="animate-spin" />
                      &lt;0.8s Latency
                    </span>
                  </div>

                  <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-line/50 bg-panel/70 p-3">
                      <div className="flex items-center justify-between text-[10px] text-chalk font-semibold uppercase tracking-wider">
                        <span>Field Tablet</span>
                        <span>14:32</span>
                      </div>
                      <p className="mt-1 text-[11px] font-medium text-concrete">
                        Masonry Lead marked <strong>Ground Floor Blockwork</strong> (85% done)
                      </p>
                    </div>
                    <div className="rounded-lg border border-line/50 bg-panel/70 p-3">
                      <div className="flex items-center justify-between text-[10px] text-safety font-semibold uppercase tracking-wider">
                        <span>Office Ledger</span>
                        <span>Synchronized</span>
                      </div>
                      <p className="mt-1 text-[11px] font-medium text-concrete">
                        Gantt schedule &amp; subcontractor payment milestone auto-updated
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollRevealComponent>
          </div>

          {/* ===================================================================
              BENTO 2: Live Budget Variance & Burn Rate (5-Col Card)
              =================================================================== */}
          <div className="lg:col-span-5">
            <ScrollRevealComponent delay={60}>
              <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/40 bg-panel/85 p-8 text-left shadow-[0_15px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all hover:border-safety/50 hover:shadow-[0_20px_50px_-15px_rgba(230,81,0,0.12)] md:p-10">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                      02 // Live Budget Guard
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line/50 bg-canvas/80 text-safety shadow-sm">
                      <EqualizerSharp fontSize="small" />
                    </div>
                  </div>

                  <h3 className="mt-5 font-Jakarta text-xl font-bold uppercase text-concrete md:text-2xl">
                    Catch cost overruns while the pour is happening.
                  </h3>

                  <p className="mt-4 font-Roboto text-sm leading-relaxed text-steel md:text-base">
                    Discover that material expenditures are tracking 12% over budget on day two of excavation—not four weeks later when supplier invoices land on your desk. Live category tracking exposes burn variances before funds run dry.
                  </p>
                </div>

                {/* Budget Variance Inspector Widget */}
                <div className="mt-8 rounded-xl border border-line/50 bg-canvas/80 p-5 font-Roboto shadow-inner">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold uppercase tracking-wider text-concrete">Structural Pour Budget</span>
                    <span className="rounded bg-green-500/10 px-2 py-0.5 text-[10px] font-bold text-green-400">
                      Controlled Pace
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="flex justify-between text-xs">
                      <span className="text-steel">Spent: ₦4,250,000</span>
                      <span className="font-bold text-concrete">Cap: ₦4,500,000</span>
                    </div>
                    <div className="mt-2 h-3 w-full rounded-full bg-panel overflow-hidden">
                      <div className="h-full rounded-full bg-safety shadow-[0_0_10px_rgba(230,81,0,0.5)]" style={{ width: '94.4%' }} />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-[10px] text-steel">
                      <span>Variance Buffer Remaining</span>
                      <span className="font-bold text-green-400">+₦250,000 Protected</span>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollRevealComponent>
          </div>

          {/* ===================================================================
              BENTO 3: Pocket Site Cabin (4-Col Card)
              =================================================================== */}
          <div className="lg:col-span-4">
            <ScrollRevealComponent delay={100}>
              <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/40 bg-panel/85 p-8 text-left shadow-[0_15px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all hover:border-safety/50 hover:shadow-[0_20px_50px_-15px_rgba(230,81,0,0.12)]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                      03 // Pocket Cabin
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line/50 bg-canvas/80 text-safety shadow-sm">
                      <Diversity1Sharp fontSize="small" />
                    </div>
                  </div>

                  <h3 className="mt-5 font-Jakarta text-xl font-bold uppercase text-concrete">
                    Your entire site cabin in your pocket.
                  </h3>

                  <p className="mt-4 font-Roboto text-sm leading-relaxed text-steel">
                    Budgets, milestone tracking, and daily subcontractor logs accessible from the mud, your truck, or the boardroom. Zero paper binders to leave in the rain.
                  </p>
                </div>

                {/* Pocket Dock Visual Widget */}
                <div className="mt-8 space-y-2 rounded-xl border border-line/50 bg-canvas/80 p-4 font-Roboto text-[11px] shadow-inner">
                  <div className="flex items-center justify-between rounded-lg border border-line/40 bg-panel/60 px-3 py-2">
                    <span className="flex items-center gap-2 text-concrete">
                      <FolderZipSharp sx={{ fontSize: 15 }} className="text-chalk" />
                      Architectural Plans (Rev. 04)
                    </span>
                    <span className="text-[10px] text-steel">Offline Ready</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-line/40 bg-panel/60 px-3 py-2">
                    <span className="flex items-center gap-2 text-concrete">
                      <EngineeringRounded sx={{ fontSize: 15 }} className="text-safety" />
                      Daily Crew Roster (18 Active)
                    </span>
                    <span className="text-[10px] text-green-400 font-semibold">Logged</span>
                  </div>
                </div>
              </div>
            </ScrollRevealComponent>
          </div>

          {/* ===================================================================
              BENTO 4: Automated Site Memory (4-Col Card)
              =================================================================== */}
          <div className="lg:col-span-4">
            <ScrollRevealComponent delay={140}>
              <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/40 bg-panel/85 p-8 text-left shadow-[0_15px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all hover:border-safety/50 hover:shadow-[0_20px_50px_-15px_rgba(230,81,0,0.12)]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                      04 // Automated Site Memory
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line/50 bg-canvas/80 text-safety shadow-sm">
                      <InsightsSharp fontSize="small" />
                    </div>
                  </div>

                  <h3 className="mt-5 font-Jakarta text-xl font-bold uppercase text-concrete">
                    Site memory that never fades by Friday.
                  </h3>

                  <p className="mt-4 font-Roboto text-sm leading-relaxed text-steel">
                    Weather stoppages, crew headcounts, and crane deliveries recorded in 30-second logs, transforming chaotic weeks into permanent, dispute-proof project history.
                  </p>
                </div>

                {/* Weather & Field Memory Stamp */}
                <div className="mt-8 rounded-xl border border-line/50 bg-canvas/80 p-4 font-Roboto text-xs shadow-inner">
                  <div className="flex items-center justify-between border-b border-line/40 pb-2 text-[10px] text-steel">
                    <span className="flex items-center gap-1.5 text-concrete font-semibold">
                      <WbSunnyRounded sx={{ fontSize: 14 }} className="text-amber-400" />
                      31°C · Clear Sky
                    </span>
                    <span className="text-green-400 font-semibold">0 Rain Stoppages</span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[11px]">
                    <span className="text-steel">Cement Delivery</span>
                    <span className="font-semibold text-concrete">300 Bags Dangote 42.5R</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px]">
                    <span className="text-steel">On-Site Headcount</span>
                    <span className="font-semibold text-chalk">14 Masons, 4 Plumbers</span>
                  </div>
                </div>
              </div>
            </ScrollRevealComponent>
          </div>

          {/* ===================================================================
              BENTO 5: Zero Manual Re-Entry & Automatic Rollup (4-Col Card)
              =================================================================== */}
          <div className="lg:col-span-4">
            <ScrollRevealComponent delay={180}>
              <div className="card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line/40 bg-panel/85 p-8 text-left shadow-[0_15px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all hover:border-safety/50 hover:shadow-[0_20px_50px_-15px_rgba(230,81,0,0.12)]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                      05 // Automated Rollup
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line/50 bg-canvas/80 text-safety shadow-sm">
                      <ErrorOutlineSharp fontSize="small" />
                    </div>
                  </div>

                  <h3 className="mt-5 font-Jakarta text-xl font-bold uppercase text-concrete">
                    Zero manual re-entry. Zero broken formulas.
                  </h3>

                  <p className="mt-4 font-Roboto text-sm leading-relaxed text-steel">
                    Field tickets roll automatically into master categories (Labor, Material, Equipment, Subs). Less retyping between spreadsheets means zero formula blunders.
                  </p>
                </div>

                {/* Ledger Rollup Pipeline Widget */}
                <div className="mt-8 rounded-xl border border-line/50 bg-canvas/80 p-4 font-Roboto shadow-inner">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 rounded-lg border border-line/50 bg-panel px-2.5 py-1.5 text-[11px] font-medium text-concrete">
                      <ReceiptLongRounded sx={{ fontSize: 15 }} className="text-safety" />
                      ₦180k Granite
                    </div>
                    <ArrowForwardRounded sx={{ fontSize: 15 }} className="text-chalk" />
                    <div className="rounded-lg border border-safety/40 bg-safety/10 px-2.5 py-1.5 text-[11px] font-bold text-safety">
                      Material Ledger
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[10px] text-steel">
                    <span>Spreadsheet Formula Health</span>
                    <span className="font-semibold text-green-400">100% Balanced</span>
                  </div>
                </div>
              </div>
            </ScrollRevealComponent>
          </div>

          {/* ===================================================================
              BENTO 6: Dispute-Proof Audit Trail (Full-Width 12-Col Banner)
              =================================================================== */}
          <div className="lg:col-span-12">
            <ScrollRevealComponent delay={120}>
              <div className="card-lift group relative overflow-hidden rounded-2xl border border-line/40 bg-panel/85 p-8 text-left shadow-[0_15px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all hover:border-safety/50 hover:shadow-[0_20px_50px_-15px_rgba(230,81,0,0.12)] md:p-12">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
                  <div className="md:col-span-7">
                    <span className="font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
                      06 // Dispute-Proof Audit Trail
                    </span>
                    <h3 className="mt-3 font-Jakarta text-2xl font-bold uppercase text-concrete md:text-3xl">
                      Every variation permanently signed, sealed, and auditable.
                    </h3>
                    <p className="mt-4 font-Roboto text-base leading-relaxed text-steel">
                      Client variation requests, site photos, and contractor approvals live directly inside the project record—never lost in someone’s personal WhatsApp backup. When questions arise months later at final handover, an immutable, timestamped ledger proves every decision made on site.
                    </p>
                  </div>

                  <div className="md:col-span-5">
                    <div className="rounded-xl border border-line/50 bg-canvas/80 p-5 font-Roboto text-xs shadow-inner">
                      <div className="flex items-center justify-between border-b border-line/50 pb-2.5">
                        <div className="flex items-center gap-2 font-bold text-concrete">
                          <VerifiedUserSharp fontSize="small" className="text-safety" />
                          Variation Order VO-08 Sealed
                        </div>
                        <span className="rounded bg-green-500/10 px-2 py-0.5 text-[10px] font-bold text-green-400">
                          Client Approved
                        </span>
                      </div>
                      <div className="mt-3 space-y-2 text-[11px]">
                        <div className="rounded-lg border border-line/50 bg-panel px-3.5 py-2">
                          <div className="flex justify-between text-concrete font-medium">
                            <span>Engineering Spec</span>
                            <span className="text-steel font-Roboto text-[10px]">24-Jul 16:40 WAT</span>
                          </div>
                          <p className="mt-1 text-steel text-[10px]">
                            Foundation footing depth increased +0.5m due to peat soil strata.
                          </p>
                        </div>
                        <div className="flex items-center justify-between rounded-lg border border-line/50 bg-panel px-3.5 py-2">
                          <span className="text-steel">Ledger Adjustment</span>
                          <span className="font-semibold text-safety">+₦380,000 · +2 Days to Handover</span>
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

export default WPMSPromoSection
