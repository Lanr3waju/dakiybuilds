'use client'
import LinkedInIcon from '@mui/icons-material/LinkedIn'
import { FOUNDER } from '@/app/config/founder'

export default function FounderBadge({ onMessageClick, variant = 'bar' }) {
  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-2 text-xs text-steel">
        <div className="w-7 h-7 rounded-full bg-safety/20 border border-safety/30 flex items-center justify-center font-bold font-Jakarta text-safety text-xs flex-shrink-0">
          {FOUNDER.shortName.charAt(0)}
        </div>
        <span>Built by <span className="text-concrete font-medium">{FOUNDER.shortName}</span> · {FOUNDER.title.split('/')[0].trim()}</span>
        <a href={FOUNDER.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-[#0A66C2] hover:opacity-80 transition-opacity" aria-label="LinkedIn">
          <LinkedInIcon style={{ fontSize: 16 }} />
        </a>
      </div>
    )
  }

  return (
    <div className="border-b border-line bg-panel/80 backdrop-blur-sm">
      <div className="max-w-4xl mx-auto px-4 py-2.5 flex items-center justify-between gap-4 flex-wrap">
        {/* Left: identity */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-safety/20 border border-safety/30 flex items-center justify-center font-bold font-Jakarta text-safety text-sm flex-shrink-0">
            {FOUNDER.shortName.charAt(0)}
          </div>
          <div>
            <span className="text-xs text-steel">Built by </span>
            <span className="text-xs font-semibold font-Jakarta text-concrete">{FOUNDER.name}</span>
            <span className="text-xs text-steel"> · {FOUNDER.title.split('/')[0].trim()}</span>
          </div>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <a
            href={FOUNDER.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg bg-[#0A66C2]/10 border border-[#0A66C2]/20 px-2.5 py-1 text-xs font-medium text-[#0A66C2] hover:bg-[#0A66C2]/20 transition-colors"
          >
            <LinkedInIcon style={{ fontSize: 14 }} />
            Connect
          </a>
          {onMessageClick && (
            <button
              onClick={onMessageClick}
              className="rounded-lg border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-concrete hover:bg-panel transition-colors"
            >
              Message Founder
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
