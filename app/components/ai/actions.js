'use server'
import { createClient } from '@/app/components/utils/supabase/server'
import gatherProjectContext from './gatherProjectContext'
import { getHolidaysInRange } from './getHolidays'
import getWeatherForecast from './getWeatherForecast'
import { generateContent } from './geminiClient'
import {
  buildForecastPrompt,
  buildSummaryPrompt,
  buildChatSystemPrompt,
  forecastResponseSchema,
} from './buildPrompts'

// generateForecast and sendChatMessage each do several sequential
// steps - gathering project data, an external holiday/weather
// lookup, then a Gemini call, then a DB write - which can add up to
// more than Vercel's DEFAULT serverless function duration (10s on
// Hobby without Fluid Compute enabled). Without this override, that
// combination was hitting the platform timeout (504) before Gemini
// even finished responding, which is what caused "Generating..."
// to hang forever and the chat/forecast crash. This raises the cap
// for every Server Action in this file; if you're on Vercel Hobby
// without Fluid Compute, the real ceiling may still be lower than 60s
// - either enable Fluid Compute in your Vercel project settings, or
// upgrade to Pro (up to 300s) if timeouts persist.
export const maxDuration = 60

const HORIZON_DAYS = { day: 1, week: 7, month: 30, year: 365 }
const VALID_HORIZONS = ['day', 'week', 'month', 'year', 'project']

function addDays(dateStr, days) {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

// horizon: 'day' | 'week' | 'month' | 'year' | 'project'
// Writes the result to ai_forecasts (RLS requires ai_view on the
// project, same gate as reading one) and returns it - the AI page
// shows it immediately without a second round-trip.
export async function generateForecast(projectId, horizon) {
  if (!VALID_HORIZONS.includes(horizon)) {
    return { error: { message: 'Invalid forecast horizon.' } }
  }

  const context = await gatherProjectContext(projectId)
  if (!context) return { error: { message: 'Could not load this project - either it no longer exists, or you no longer have access to it.' } }

  const today = new Date().toISOString().slice(0, 10)
  const endDate =
    horizon === 'project' ? context.project.finishDate : addDays(today, HORIZON_DAYS[horizon])

  const [holidays, weather] = await Promise.all([
    getHolidaysInRange(context.holidayCountry, today, endDate),
    // Weather forecasts are only meaningfully available a handful of
    // days out - fetching for month/year/project horizons would just
    // return the same short-range data misleadingly labeled as
    // covering the whole period, so skip it there (buildForecastPrompt
    // already reasons qualitatively about weather when this is null).
    horizon === 'day' || horizon === 'week'
      ? getWeatherForecast(context.project.location)
      : null,
  ])

  const prompt = await buildForecastPrompt(context, horizon, holidays, weather)

  let content
  try {
    content = await generateContent({ prompt, responseSchema: forecastResponseSchema })
  } catch (err) {
    return { error: { message: err.message } }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data, error } = await supabase
    .from('ai_forecasts')
    .insert({
      project_id: projectId,
      horizon,
      content,
      requested_by: user?.id || null,
    })
    .select()
    .single()

  if (error) return { error: { message: error.message } }
  return { data }
}

export async function getForecastHistory(projectId, horizon) {
  const supabase = await createClient()
  let query = supabase
    .from('ai_forecasts')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })
    .limit(10)

  if (horizon) query = query.eq('horizon', horizon)

  const { data, error } = await query
  if (error) console.error(error)
  return data || []
}

export async function getSummaries(projectId) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('ai_summaries')
    .select('*')
    .eq('project_id', projectId)
    .order('period_date', { ascending: false })
    .limit(30)

  if (error) console.error(error)
  return data || []
}

// Reused by both the cron route (with a service-role client, no
// logged-in user) and anywhere else that might want to trigger one
// on demand later - the actual generation logic doesn't care which.
export async function generateSummaryForProject(projectId, period, supabaseClient, periodDate) {
  const context = await gatherProjectContext(projectId, supabaseClient)
  if (!context) return null

  const prompt = await buildSummaryPrompt(context, period)
  const content = await generateContent({ prompt })

  const { data, error } = await supabaseClient
    .from('ai_summaries')
    .upsert(
      {
        project_id: projectId,
        period,
        period_date: periodDate,
        content,
      },
      { onConflict: 'project_id,period,period_date' }
    )
    .select()
    .single()

  if (error) throw error
  return data
}

// --- Chatbot -----------------------------------------------------

export async function getChatHistory(projectId) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from('ai_chat_messages')
    .select('*')
    .eq('project_id', projectId)
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(50)

  if (error) console.error(error)
  return data || []
}

export async function sendChatMessage(projectId, message) {
  if (!message?.trim()) return { error: { message: 'Message is required.' } }
  if (message.length > 2000) {
    return { error: { message: 'Message is too long (2000 character limit).' } }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: { message: 'You must be signed in.' } }

  const context = await gatherProjectContext(projectId)
  if (!context) return { error: { message: 'Could not load this project - either it no longer exists, or you no longer have access to it.' } }

  const history = await getChatHistory(projectId)
  const systemInstruction = await buildChatSystemPrompt(context)

  // Gemini's contents array carries the conversation history itself
  // (unlike the single-shot forecast/summary calls above) - each
  // past message becomes its own turn so the model has the thread,
  // not just the latest question.
  const conversationText = history
    .map((m) => `${m.role === 'user' ? 'Q' : 'A'}: ${m.content}`)
    .join('\n')
  const prompt = conversationText
    ? `${conversationText}\nQ: ${message}\nA:`
    : `Q: ${message}\nA:`

  let reply
  try {
    reply = await generateContent({ systemInstruction, prompt })
  } catch (err) {
    return { error: { message: err.message } }
  }

  const { error: insertError } = await supabase.from('ai_chat_messages').insert([
    { project_id: projectId, user_id: user.id, role: 'user', content: message },
    { project_id: projectId, user_id: user.id, role: 'assistant', content: reply },
  ])
  if (insertError) return { error: { message: insertError.message } }

  return { data: reply }
}
