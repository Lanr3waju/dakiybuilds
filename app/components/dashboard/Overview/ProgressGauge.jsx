function ProgressGauge({ progress = 0 }) {
  const clamped = Math.min(100, Math.max(0, progress))
  const circumference = 2 * Math.PI * 40
  const offset = circumference - (clamped / 100) * circumference

  return (
    <section className="flex flex-col items-center justify-center rounded-lg border border-line bg-panel p-5 shadow-sm">
      <p className="self-start font-Roboto text-xs font-bold uppercase tracking-widest text-chalk">
        Project Progress
      </p>
      <svg viewBox="0 0 100 100" className="mt-4 h-36 w-36">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#D7DEE7" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke="#C7510C"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 50 50)"
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
        <text
          x="50"
          y="50"
          textAnchor="middle"
          dy="8"
          className="font-Roboto tabular-nums"
          fontSize="22"
          fontWeight="700"
          fill="#112B49"
        >
          {clamped}%
        </text>
      </svg>
    </section>
  )
}

export default ProgressGauge
