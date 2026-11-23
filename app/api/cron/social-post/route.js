import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { runSocialPostCycle } from '@/app/components/social/runSocialPostCycle'

export const dynamic = 'force-dynamic'
export const maxDuration = 60 // Vercel Hobby ceiling - see app/ai-insights/page.jsx for why this can't be higher without Fluid Compute/Pro

export async function GET(request) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (request.nextUrl.searchParams.get('diagnose') === '1') {
    const { getBufferChannels } = await import('@/app/components/social/bufferClient')
    const channels = await getBufferChannels()
    const apiKey = process.env.BUFFER_API_KEY || ''
    return NextResponse.json({
      bufferKeyPrefix: apiKey.slice(0, 8),
      bufferKeyLength: apiKey.length,
      channels,
    })
  }

  // Service role: intentional, same reasoning as the ai-summaries cron
  // - no logged-in user for RLS to key off, and this posts across a
  // single shared table with no per-project/per-user RLS angle.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )

  try {
    const result = await runSocialPostCycle(supabase)
    return NextResponse.json(result)
  } catch (err) {
    console.error('social-post cron failed', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
