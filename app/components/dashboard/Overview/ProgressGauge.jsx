function ProgressGauge({ progress = 0 }) {
  const clamped = Math.min(100, Math.max(0, progress))
  const circumference = 2 * Math.PI * 40
  const offset = circumference - (clamped / 100) * circumference

  return (
    <section className="flex flex-col items-center justify-center rounded-sm border border-line bg-panel p-4">
      <p className="self-start font-Mono text-xs uppercase tracking-widest text-chalk">
        Project Progress
      </p>
      <svg viewBox="0 0 100 100" className="mt-4 h-36 w-36">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#2A3648" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke="#FF6A13"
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
          className="font-Mono tabular-nums"
          fontSize="20"
          fill="#EDEAE3"
        >
          {clamped}%
        </text>
      </svg>
    </section>
  )
}

export default ProgressGauge
