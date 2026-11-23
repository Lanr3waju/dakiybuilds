'use client'

import { useState, useEffect } from 'react'
import { CheckRounded, HelpOutlineRounded } from '@mui/icons-material'

const INTENT_OPTIONS = [
  { id: 'checking_quantities', label: 'Checking material quantities' },
  { id: 'pricing_costs', label: 'Pricing costs / comparing options' },
  { id: 'just_exploring', label: 'Just exploring' },
]

export default function CalculatorIntentPoll({ calculatorType = 'concrete', onLogEvent }) {
  const [answered, setAnswered] = useState(false)
  const [selectedLabel, setSelectedLabel] = useState('')

  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = sessionStorage.getItem('dakiy_intent_poll_completed')
        if (saved) {
          const match = INTENT_OPTIONS.find((o) => o.id === saved)
          setAnswered(true)
          setSelectedLabel(match?.label || '')
        }
      }
    } catch {
      // sessionStorage blocked or unavailable
    }
  }, [])

  const handleSelect = (option) => {
    setAnswered(true)
    setSelectedLabel(option.label)

    try {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('dakiy_intent_poll_completed', option.id)
      }
    } catch {
      // ignore
    }

    // Fire non-blocking analytics event
    if (onLogEvent) {
      onLogEvent('visitor_intent', calculatorType, {
        intent: option.id,
        label: option.label,
        answeredAt: new Date().toISOString(),
      })
    } else {
      fetch('/api/calculator-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType: 'visitor_intent',
          calculatorType,
          details: {
            intent: option.id,
            label: option.label,
          },
        }),
      }).catch(() => {})
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-line/60 bg-panel/60 px-4 py-3 backdrop-blur-sm transition-all">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <HelpOutlineRounded fontSize="small" className="text-safety" />
          <span className="font-Roboto text-xs font-medium text-concrete">
            Quick question — what brought you here today?
          </span>
        </div>

        {answered ? (
          <div className="flex items-center gap-1.5 font-Roboto text-xs text-chalk">
            <CheckRounded fontSize="small" className="text-safety" />
            <span>
              Thanks! {selectedLabel ? `(${selectedLabel}) ` : ''}That helps us improve DakiyBuilds.
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
            {INTENT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelect(opt)}
                className="cursor-pointer rounded-lg border border-line bg-canvas px-3 py-1 font-Roboto text-xs font-medium text-steel transition-all hover:border-chalk hover:bg-panel hover:text-concrete active:scale-95"
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
