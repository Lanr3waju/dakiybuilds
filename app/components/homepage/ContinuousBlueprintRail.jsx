'use client'

export default function ContinuousBlueprintRail() {
  return (
    <aside
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 hidden w-16 select-none xl:block"
    >
      <div className="sticky top-0 flex h-screen flex-col justify-between py-10 pl-6 font-Roboto text-[10px] font-medium uppercase tracking-widest text-steel/50">
        <div className="flex flex-col gap-1">
          <span className="font-bold text-chalk/80">PLOT 14B</span>
          <span className="text-[9px] text-steel/60">SCALE 1:100</span>
          <div className="mt-1 flex h-3 w-3 items-center justify-center rounded-full border border-chalk/40">
            <div className="h-1 w-1 rounded-full bg-safety" />
          </div>
        </div>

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

        <div className="flex flex-col gap-1">
          <span className="text-[9px] text-steel/60">REV. 2026</span>
          <span className="font-bold text-safety/80">VERIFIED</span>
        </div>
      </div>
    </aside>
  )
}
