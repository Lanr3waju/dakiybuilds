import { StarRounded, StarBorderRounded, StarHalfRounded } from '@mui/icons-material'

export function RatingStars({
  rating,
  count,
  showCount = true,
  size = 16,
}: {
  rating: number
  count?: number
  showCount?: boolean
  size?: number
}) {
  const clamped = Math.max(0, Math.min(5, Number(rating) || 0))
  const stars = [1, 2, 3, 4, 5].map((i) => {
    if (clamped >= i - 0.25) return <StarRounded key={i} style={{ fontSize: size }} className="text-amber-500" />
    if (clamped >= i - 0.75) return <StarHalfRounded key={i} style={{ fontSize: size }} className="text-amber-500" />
    return <StarBorderRounded key={i} style={{ fontSize: size }} className="text-slate-300" />
  })

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="inline-flex items-center">{stars}</div>
      {clamped > 0 && (
        <span className="font-Roboto text-xs font-bold text-slate-800 tabular-nums">
          {clamped.toFixed(1)}
        </span>
      )}
      {showCount && typeof count === 'number' && (
        <span className="font-Roboto text-xs text-slate-500">
          ({count} {count === 1 ? 'review' : 'reviews'})
        </span>
      )}
    </div>
  )
}
