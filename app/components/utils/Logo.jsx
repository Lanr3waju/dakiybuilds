// New brand mark: four corner brackets forming a precision/targeting
// frame, with a pulse dot at the center. Reads as "surveying a site
// with precision" and echoes the pulsing project marker used in the
// hero's LiveBlueprint visual. Works at favicon size as icon-only.
//
// Usage:
//   <Logo />                         full lockup, default sizing
//   <Logo variant="icon" />          mark only, no wordmark
//   <Logo tone="light" />            for use on dark backgrounds
//   <Logo className="h-8" />         resize via height utility

function LogoMark({ tone = 'dark', className = '' }) {
  const bracket = tone === 'light' ? '#4FC3E0' : '#161E2E'
  const pulse = '#FF6A13'

  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label="Dakiy mark"
    >
      {/* corner brackets */}
      <path d="M6 16V6h10" fill="none" stroke={bracket} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42 16V6H32" fill="none" stroke={bracket} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 32v10h10" fill="none" stroke={bracket} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42 32v10H32" fill="none" stroke={bracket} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* pulse marker */}
      <circle cx="24" cy="24" r="5" fill={pulse} />
    </svg>
  )
}

function Logo({ variant = 'full', tone = 'dark', className = '' }) {
  const textColor = tone === 'light' ? 'text-concrete' : 'text-ink'

  if (variant === 'icon') {
    return <LogoMark tone={tone} className={className || 'h-9 w-9'} />
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <LogoMark tone={tone} className="h-8 w-8 shrink-0 md:h-9 md:w-9" />
      <span className={`font-Shoulders text-xl font-black leading-none tracking-tight md:text-2xl ${textColor}`}>
        dakiy<span className="font-normal">Builds</span>
      </span>
    </div>
  )
}

export default Logo
