'use client'

/**
 * ContinuousBlueprintRail:
 * A subtle, elegant SVG architectural drafting rail that runs down the side
 * of the viewport, visually binding the entire page into one continuous
 * unrolling blueprint sheet.
 * 
 * Includes:
 * - Technical datum markings (EL +0.00m, EL +2.40m, etc.)
 * - Surveyor crosshairs and scale ticks
 * - 100% native scroll with zero scroll-jacking
 */
export default function ContinuousBlueprintRail() {
  return (
    <aside
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-0 top-0 hidden w-16 select-none xl:block"
    >
      <div className="sticky top-0 flex h-screen flex-col justify-between py-10 pl-6 text-[10px] font-Roboto font-medium uppercase tracking-widest text-steel/50">
        {/* Top Blueprint Datum Stamp */}
        <div className="flex flex-col gap-1">
          <span className="font-bold text-chalk/80">PLOT 14B</span>
          <span className="text-[9px] text-steel/60">SCALE 1:100</span>
          <div className="mt-1 h-3 w-3 rounded-full border border-chalk/40 flex items-center justify-center">
            <div className="h-1 w-1 rounded-full bg-safety" />
          </div>
        </div>

        {/* Continuous Technical Ruler Marks */}
        <div className="flex flex-col gap-8 border-l border-line/70 pl-2">
          <div className="flex items-center gap-1.5">
            <span className="h-px w-2 bg-line" />
            <span className="tabular-nums">EL +00.0</span>
          </div>
          <div className="flex items-center gap-1.5 text-chalk/80">
            <span className="h-px w-2 bg-chalk/60" />
            <span className="tabular-nums">SHT 01</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-px w-2 bg-line" />
            <span className="tabular-nums">EL +02.4</span>
          </div>
          <div className="flex items-center gap-1.5 text-chalk/80">
            <span className="h-px w-2 bg-chalk/60" />
            <span className="tabular-nums">SHT 02</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-px w-2 bg-line" />
            <span className="tabular-nums">EL +04.8</span>
          </div>
          <div className="flex items-center gap-1.5 text-chalk/80">
            <span className="h-px w-2 bg-chalk/60" />
            <span className="tabular-nums">SHT 03</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-px w-2 bg-line" />
            <span className="tabular-nums">EL +07.2</span>
          </div>
        </div>

        {/* Bottom Elevation Stamp */}
        <div className="flex flex-col gap-1">
          <span className="text-[9px] text-steel/60">REV. 2026</span>
          <span className="font-bold text-safety/80">VERIFIED</span>
        </div>
      </div>
    </aside>
  )
}

