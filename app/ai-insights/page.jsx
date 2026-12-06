import AIInsightsPage from '../components/ai-insights/AIInsightsPage'
import { redirect } from 'next/navigation'
import userSession from '../components/utils/userSession'
import getUserProfile from '../components/utils/getUserProfile'
export const dynamic = 'force-dynamic'
// Server Actions invoked from this page (generateForecast,
// sendChatMessage in app/components/ai/actions.js) inherit their
// max duration from the page/layout they're called from, not from
// the actions file itself - Next.js requires every export of a
// 'use server' file to be an async function, so maxDuration can't
// live there (that caused a separate build failure). This is the
// correct place for it. See that file for the 60s-Hobby-plan-ceiling
// note.
export const maxDuration = 60

async function AIInsights() {
  const userProfile = await getUserProfile()
  const isLoggedIn = await userSession()

  if (!isLoggedIn) {
    redirect('/')
  } else if (userProfile !== true) {
    redirect('/create-profile')
  }

  return <AIInsightsPage />
}

export default AIInsights
