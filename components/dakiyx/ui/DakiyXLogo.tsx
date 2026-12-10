import Link from 'next/link'

interface DakiyXLogoProps {
  href?: string
  showSubtitle?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

/**
 * Text-based architectural wordmark for DakiyX — distinct from DakiyBuilds' bracket mark.
 */
export function DakiyXLogo({
  href = '/',
  showSubtitle = false,
  size = 'md',
  className = '',
}: DakiyXLogoProps) {
  const sizeClass =
    size === 'lg'
      ? 'text-3xl md:text-4xl'
      : size === 'sm'
        ? 'text-xl'
        : 'text-2xl'

  const wordmark = (
    <span className={`inline-flex flex-col leading-none ${className}`}>
      <span
        className={`font-Jakarta font-black tracking-tight text-slate-900 ${sizeClass}`}
      >
        Dakiy
        <span className="text-[#C7510C]">X</span>
      </span>
      {showSubtitle && (
        <span className="mt-1 font-Roboto text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
          Global Construction Exchange
        </span>
      )}
    </span>
  )

  if (!href) return wordmark
  return (
    <Link href={href} aria-label="DakiyX Home" className="inline-flex items-center">
      {wordmark}
    </Link>
  )
}
