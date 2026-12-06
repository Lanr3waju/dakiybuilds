'use client'
import { useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import { DakiyStore } from '@/context/context'
import { getMilestones } from '../../project-schedule/supabaseTables'
import { FlagSharp } from '@mui/icons-material'

function statusFor(endDate, progress) {
  if (progress >= 100) return { label: 'Complete', tone: 'text-chalk' }
  const daysLeft = (new Date(endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  if (daysLeft < 0) return { label: 'Overdue', tone: 'text-red-700' }
  if (daysLeft <= 7) return { label: 'Due soon', tone: 'text-safety' }
  return { label: 'Upcoming', tone: 'text-steel' }
}

function Milestones() {
  const { project } = useContext(DakiyStore)
  const [milestones, setMilestones] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      if (project?.id) {
        setIsLoading(true)
        const data = await getMilestones(project.id)
        setMilestones(data)
        setIsLoading(false)
      }
    }
    load()
  }, [project?.id])

  return (
    <section className="rounded-lg border border-line bg-panel p-4">
      <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
        Milestones
      </p>
      <div className="mt-3 flex flex-col">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <span className="loading loading-dots loading-md text-chalk"></span>
          </div>
        ) : milestones.length === 0 ? (
          <p className="py-6 text-center font-Roboto text-sm text-steel">
            No milestones set yet.{' '}
            <Link href="/project-schedule/gantt-chart" className="text-chalk underline">
              Mark a task as a milestone
            </Link>{' '}
            on the schedule.
          </p>
        ) : (
          milestones.map(({ gantt_id, name, end_date, progress }, index) => {
            const status = statusFor(end_date, progress)
            return (
              <Link
                key={gantt_id}
                href="/project-schedule/gantt-chart"
                className={`flex items-start gap-3 py-3 transition-colors hover:bg-line/20 ${
                  index !== milestones.length - 1 ? 'border-b border-line' : ''
                }`}
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-line text-safety">
                  <FlagSharp fontSize="small" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-Roboto text-sm text-concrete">{name}</p>
                  <p className="font-Roboto text-xs uppercase tracking-widest text-steel">
                    {end_date ? new Date(end_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'No date set'}
                  </p>
                </div>
                <span className={`shrink-0 font-Roboto text-xs uppercase tracking-widest ${status.tone}`}>
                  {status.label}
                </span>
              </Link>
            )
          })
        )}
      </div>
    </section>
  )
}

export default Milestones
