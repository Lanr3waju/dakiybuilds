import { useState, useEffect } from 'react'
import Link from 'next/link'
import { NotificationsActiveSharp } from '@mui/icons-material'

function UpdateNotification({ projectID }) {
  const [showBounceAnimation, setShowBounceAnimation] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowBounceAnimation(false)
    }, 12000)

    return () => clearTimeout(timer)
  }, [])

  const animationClass = showBounceAnimation ? 'animate-bounce' : ''

  return (
    <Link
      className={`m-4 flex cursor-pointer items-center gap-3 rounded-lg border border-safety bg-safety/10 p-3 ${animationClass}`}
      href={`/all-jobs/${projectID}/update-sheet`}
    >
      <NotificationsActiveSharp className="text-safety" />
      <div>
        <h3 className="font-Roboto text-xs uppercase tracking-widest text-safety">
          Progress Updates
        </h3>
        <p className="mt-0.5 font-Roboto text-sm text-concrete">
          New updates have been recorded on this project — click to view.
        </p>
      </div>
    </Link>
  )
}

export default UpdateNotification
