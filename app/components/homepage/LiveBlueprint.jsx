'use client'

// Signature hero visual: a site plan that draws itself in, with a
// pulsing project marker and a sweeping progress gauge. Replaces the
// old stock-photo carousel with something native to the brand.
function LiveBlueprint() {
  return (
    <div className="relative mx-auto w-full max-w-md md:mx-4">
      <div className="rounded-sm border border-line bg-panel p-5 shadow-[0_0_0_1px_rgba(79,195,224,0.15)]">
        <div className="mb-4 flex items-center justify-between font-Mono text-[11px] uppercase tracking-widest text-chalk/70">
          <span>Plot 14B — Ibadan</span>
          <span>Rev. 03</span>
        </div>

        <svg
          viewBox="0 0 440 300"
          className="h-auto w-full"
          role="img"
          aria-label="Animated site plan showing a building outline, a project marker, and a progress gauge"
        >
          {/* Building outline */}
          <rect
            x="30"
            y="30"
            width="220"
            height="180"
            fill="none"
            stroke="#4FC3E0"
            strokeWidth="2"
            className="draw-in"
          />
          <line
            x1="30"
            y1="120"
            x2="250"
            y2="120"
            stroke="#4FC3E0"
            strokeOpacity="0.5"
            strokeWidth="1.5"
            className="draw-in"
          />
          <line
            x1="140"
            y1="30"
            x2="140"
            y2="210"
            stroke="#4FC3E0"
            strokeOpacity="0.5"
            strokeWidth="1.5"
            className="draw-in"
          />

          {/* Project marker */}
          <circle cx="185" cy="75" r="6" fill="#FF6A13" className="marker-pulse" />
          <circle cx="185" cy="75" r="6" fill="none" stroke="#FF6A13" strokeWidth="1" />

          {/* Progress gauge */}
          <g transform="translate(320, 150)">
            <circle r="42" fill="none" stroke="#2A3648" strokeWidth="8" />
            <circle
              r="40"
              fill="none"
              stroke="#FF6A13"
              strokeWidth="4"
              strokeDasharray="251"
              strokeDashoffset="70"
              strokeLinecap="round"
              transform="rotate(-90)"
              className="gauge-sweep"
            />
            <text
              textAnchor="middle"
              dy="6"
              className="font-Mono"
              fontSize="20"
              fill="#EDEAE3"
            >
              72%
            </text>
          </g>
          <text
            x="320"
            y="212"
            textAnchor="middle"
            className="font-Mono"
            fontSize="10"
            letterSpacing="1.5"
            fill="#5B6B7F"
          >
            SITE PROGRESS
          </text>

          {/* Dimension ticks along the base, drawing-style */}
          {[0, 1, 2, 3, 4].map((i) => (
            <line
              key={i}
              x1={30 + i * 55}
              y1="222"
              x2={30 + i * 55}
              y2="228"
              stroke="#5B6B7F"
              strokeWidth="1"
            />
          ))}
          <line x1="30" y1="225" x2="250" y2="225" stroke="#5B6B7F" strokeWidth="1" />
        </svg>

        <div className="mt-4 flex flex-wrap gap-2 font-Mono text-[10px] uppercase tracking-widest text-steel">
          <span className="rounded-sm border border-line px-2 py-1">Budget: on track</span>
          <span className="rounded-sm border border-line px-2 py-1">Crew: 14 active</span>
          <span className="rounded-sm border border-line px-2 py-1">Last log: today</span>
        </div>
      </div>
    </div>
  )
}

export default LiveBlueprint
