import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { generateSummaryForProject } from '@/app/components/ai/actions'

export const dynamic = 'force-dynamic'
// 60 is the ceiling on Vercel's Hobby plan without Fluid Compute -
// declaring a higher value fails the build outright, which is what
// happened when this was set to 300. If project volume grows enough
// that summary generation for all projects (run in parallel via
// Promise.allSettled below) doesn't comfortably finish within 60s, or
// if this project moves to Vercel Pro, this can go higher.
export const maxDuration = 60

export async function GET(request) {
  // Vercel sends this header automatically when a route is invoked by
  // a configured cron job (see vercel.json) with CRON_SECRET set as
  // an env var - this is the documented way to make sure the route
  // can't be triggered by an arbitrary outside request, since it's
  // otherwise a public URL.
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Service role client: intentional and the only place in this app
  // that uses it. A cron job has no logged-in user for RLS's
  // has_project_permission() checks to key off - it needs to read
  // and write across every project in every organization.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )

  const { data: projects, error } = await supabase.from('projects').select('id')
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const today = new Date()
  const periodDate = today.toISOString().slice(0, 10)
  // Monday - the summary reflects the week just finished, generated
  // at the start of the new one.
  const isWeeklySummaryDay = today.getUTCDay() === 1

  const results = await Promise.allSettled(
    (projects || []).flatMap((project) => {
      const jobs = [
        generateSummaryForProject(project.id, 'daily', supabase, periodDate),
      ]
      if (isWeeklySummaryDay) {
        jobs.push(generateSummaryForProject(project.id, 'weekly', supabase, periodDate))
      }
      return jobs
    })
  )

  const succeeded = results.filter((r) => r.status === 'fulfilled').length
  const failed = results.filter((r) => r.status === 'rejected')

  return NextResponse.json({
    projectCount: projects?.length || 0,
    generatedWeeklySummaries: isWeeklySummaryDay,
    succeeded,
    failed: failed.length,
    errors: failed.map((f) => f.reason?.message || String(f.reason)),
  })
}
