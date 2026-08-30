function Progress({ progress = 0 }) {
  const clamped = Math.min(100, Math.max(0, progress || 0))
  let barColor = 'bg-chalk'

  if (clamped < 30) {
    barColor = 'bg-red-500'
  } else if (clamped <= 55) {
    barColor = 'bg-safety'
  }

  return (
    <div className="mt-2">
      <div className="flex items-center justify-between">
        <p className="font-Roboto text-xs uppercase tracking-widest text-steel">
          Progress
        </p>
        <p className="font-Roboto text-xs tabular-nums text-steel">{clamped}%</p>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-line">
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${barColor}`}
          style={{ width: `${clamped}%` }}
        ></div>
      </div>
    </div>
  )
}

export default Progress
