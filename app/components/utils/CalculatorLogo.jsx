'use client'

export function CalculatorLogoMark({ className = 'h-8 w-8' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label="DakiyCalculator mark"
    >
      {/* Precision surveyor corner brackets */}
      <path d="M6 14V6h8" fill="none" stroke="#0E5A87" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42 14V6H34" fill="none" stroke="#0E5A87" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 34v8h8" fill="none" stroke="#0E5A87" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42 34v8H34" fill="none" stroke="#0E5A87" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      {/* Arithmetic math operator grid */}
      {/* Top Left: + */}
      <rect x="14" y="14" width="9" height="9" rx="2" fill="#18233C" />
      <path d="M 18.5 16 V 21 M 16 18.5 H 21" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />

      {/* Top Right: - */}
      <rect x="25" y="14" width="9" height="9" rx="2" fill="#18233C" />
      <path d="M 27 18.5 H 32" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />

      {/* Bottom Left: × */}
      <rect x="14" y="25" width="9" height="9" rx="2" fill="#18233C" />
      <path d="M 16.5 27.5 L 20.5 31.5 M 20.5 27.5 L 16.5 31.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />

      {/* Bottom Right: = in Safety Orange */}
      <rect x="25" y="25" width="9" height="9" rx="2" fill="#FF6B00" />
      <path d="M 27 28 H 32 M 27 31 H 32" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export default function CalculatorLogo({ className = '' }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <CalculatorLogoMark className="h-8 w-8 shrink-0 md:h-9 md:w-9" />
      <div className="flex flex-col">
        <span className="font-Jakarta text-xl font-black leading-none tracking-tight text-concrete md:text-2xl">
          Dakiy<span className="font-normal text-safety">Calculator</span>
        </span>
        <span className="font-Roboto text-[9px] font-semibold tracking-widest uppercase text-steel">
          by DakiyBuilds
        </span>
      </div>
    </div>
  )
}
