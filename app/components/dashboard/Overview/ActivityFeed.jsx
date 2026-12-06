'use client'
import { useContext, useEffect, useState } from 'react'
import { DakiyStore } from '@/context/context'
import { getRecentActivity } from './activityFeed'
import {
  DescriptionSharp,
  InventorySharp,
  NotesSharp,
  PaymentsSharp,
  PersonAddSharp,
} from '@mui/icons-material'

const iconByType = {
  log: NotesSharp,
  resource: InventorySharp,
  document: DescriptionSharp,
  team: PersonAddSharp,
  expenditure: PaymentsSharp,
}

function timeAgo(timestamp) {
  const diff = Date.now() - new Date(timestamp).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(timestamp).toLocaleDateString()
}

function ActivityFeed() {
  const { project } = useContext(DakiyStore)
  const [activity, setActivity] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      if (project?.id) {
        setIsLoading(true)
        const data = await getRecentActivity(project.id)
        setActivity(data)
        setIsLoading(false)
      }
    }
    load()
  }, [project?.id])

  return (
    <section className="rounded-lg border border-line bg-panel p-4">
      <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
        Latest Updates
      </p>
      <div className="mt-3 flex flex-col">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <span className="loading loading-dots loading-md text-chalk"></span>
          </div>
        ) : activity.length === 0 ? (
          <p className="py-6 text-center font-Roboto text-sm text-steel">
            No activity yet — add a log, resource, or document to see it here.
          </p>
        ) : (
          activity.map((item, index) => {
            const Icon = iconByType[item.type] || NotesSharp
            return (
              <div
                key={item.id}
                className={`flex items-start gap-3 py-3 ${
                  index !== activity.length - 1 ? 'border-b border-line' : ''
                }`}
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-line text-chalk">
                  <Icon fontSize="small" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-Roboto text-sm text-concrete">
                    {item.title}
                  </p>
                  {item.subtitle && (
                    <p className="truncate font-Roboto text-xs text-steel">
                      {item.subtitle}
                    </p>
                  )}
                </div>
                <span className="shrink-0 font-Roboto text-xs uppercase tracking-widest text-steel">
                  {timeAgo(item.timestamp)}
                </span>
              </div>
            )
          })
        )}
      </div>
    </section>
  )
}

export default ActivityFeed
