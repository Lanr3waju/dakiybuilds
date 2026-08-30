// Shared fallback shown wherever a project has no uploaded site
// picture yet, replacing the old default-to-logo behavior.
function BlueprintPlaceholder({ className = 'h-64' }) {
  return (
    <div className={`bg-blueprint-grid flex w-full flex-col items-center justify-center bg-canvas ${className}`}>
      <svg viewBox="0 0 120 90" className="h-20 w-28" aria-hidden="true">
        <rect
          x="15"
          y="15"
          width="60"
          height="50"
          fill="none"
          stroke="#4FC3E0"
          strokeWidth="1.5"
        />
        <line x1="15" y1="40" x2="75" y2="40" stroke="#4FC3E0" strokeOpacity="0.5" strokeWidth="1" />
        <line x1="45" y1="15" x2="45" y2="65" stroke="#4FC3E0" strokeOpacity="0.5" strokeWidth="1" />
        <path d="M80 65 L95 30 L110 65 Z" fill="none" stroke="#FF6A13" strokeWidth="1.5" />
        <circle cx="95" cy="20" r="3" fill="#FF6A13" />
      </svg>
      <p className="mt-2 font-Roboto text-xs uppercase tracking-widest text-steel">
        No site photo yet
      </p>
    </div>
  )
}

export default BlueprintPlaceholder
