'use client'
import { useState } from 'react'
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined'
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined'
import CloseIcon from '@mui/icons-material/Close'

export default function SaveSyncPrompt({ plan, isAuthenticated = false }) {
  const [dismissed, setDismissed] = useState(false)

  if (isAuthenticated || dismissed) return null

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(plan, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `dakiy-build-plan-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportPDF = () => {
    window.print()
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-4">
      <div className="relative rounded-2xl border border-safety/30 bg-panel/95 backdrop-blur-sm shadow-2xl p-4">
        {/* Close */}
        <button
          onClick={() => setDismissed(true)}
          className="absolute right-3 top-3 text-steel/50 hover:text-concrete transition-colors"
          aria-label="Dismiss"
        >
          <CloseIcon fontSize="small" />
        </button>

        <div className="flex items-start gap-3 pr-6">
          <div className="flex-shrink-0 mt-0.5 w-9 h-9 rounded-xl bg-safety/10 flex items-center justify-center">
            <CloudUploadOutlinedIcon className="text-safety" fontSize="small" />
          </div>
          <div className="flex-1">
            <p className="font-semibold font-Jakarta text-concrete text-sm">
              💾 Save this plan across devices
            </p>
            <p className="text-xs text-steel mt-0.5">
              Create a free account to sync your build plan — or export it now.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              <a
                href="/login?intent=save"
                className="rounded-lg bg-safety px-3.5 py-1.5 text-xs font-semibold text-canvas hover:bg-safety/90 transition-colors"
              >
                Create Free Account
              </a>
              <button
                onClick={exportJSON}
                className="flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-concrete hover:bg-panel transition-colors"
              >
                <FileDownloadOutlinedIcon style={{ fontSize: 14 }} />
                Export JSON
              </button>
              <button
                onClick={exportPDF}
                className="flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-concrete hover:bg-panel transition-colors"
              >
                <FileDownloadOutlinedIcon style={{ fontSize: 14 }} />
                Print / PDF
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
