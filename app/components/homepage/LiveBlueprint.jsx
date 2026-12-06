'use client'

// Signature hero visual: a site plan that draws itself in, with a
// pulsing project marker and a sweeping progress gauge. Replaces the
// old stock-photo carousel with something native to the brand.
function LiveBlueprint() {
  return (
    <div className="relative w-full max-w-lg xl:max-w-2xl">
      {/* Ambient backdrop glow */}
      <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-safety/10 via-chalk/5 to-safety/5 opacity-60 blur-xl pointer-events-none" />
      
      <div className="relative rounded-2xl border border-line/50 bg-panel/85 p-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] backdrop-blur-md md:p-8">
        <div className="mb-5 flex items-center justify-between font-Roboto text-xs uppercase tracking-widest text-chalk/70">
          <span className="font-semibold text-concrete">Plot 14B — Ibadan</span>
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
            stroke="#0E5A87"
            strokeWidth="2"
            className="draw-in"
          />
          <line
            x1="30"
            y1="120"
            x2="250"
            y2="120"
            stroke="#0E5A87"
            strokeOpacity="0.5"
            strokeWidth="1.5"
            className="draw-in"
          />
          <line
            x1="140"
            y1="30"
            x2="140"
            y2="210"
            stroke="#0E5A87"
            strokeOpacity="0.5"
            strokeWidth="1.5"
            className="draw-in"
          />

          {/* Project marker */}
          <circle cx="185" cy="75" r="6" fill="#C7510C" className="marker-pulse" />
          <circle cx="185" cy="75" r="6" fill="none" stroke="#C7510C" strokeWidth="1" />

          {/* Progress gauge */}
          <g transform="translate(320, 150)">
            <circle r="42" fill="none" stroke="#D7DEE7" strokeWidth="8" />
            <circle
              r="40"
              fill="none"
              stroke="#C7510C"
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
              className="font-Roboto tabular-nums"
              fill="#112B49"
            >
              72%
            </text>
          </g>
          <text
            x="320"
            y="212"
            textAnchor="middle"
            className="font-Roboto"
            fontSize="11"
            letterSpacing="1.5"
            fill="#526176"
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
              stroke="#526176"
              strokeWidth="1"
            />
          ))}
          <line x1="30" y1="225" x2="250" y2="225" stroke="#526176" strokeWidth="1" />
        </svg>

        <div className="mt-6 flex flex-wrap gap-2.5 font-Roboto text-xs uppercase tracking-widest text-steel">
          <span className="rounded-lg border border-line/50 bg-panel/60 px-3 py-1.5 shadow-sm shadow-black/20">Budget: on track</span>
          <span className="rounded-lg border border-line/50 bg-panel/60 px-3 py-1.5 shadow-sm shadow-black/20">Crew: 14 active</span>
          <span className="rounded-lg border border-line/50 bg-panel/60 px-3 py-1.5 shadow-sm shadow-black/20">Last log: today</span>
        </div>
      </div>
    </div>
  )
}

export default LiveBlueprint
