'use server'
import { createClient } from '@/app/components/utils/supabase/server'
import getUser from '../utils/getUser'

export const getLogs = async (projectId) => {
  const supabase = await createClient()
  let { data: logs, error } = await supabase
    .from('logs')
    .select('*')
    // Filters
    .eq('project_id', projectId)
    // Newest first - previously unordered, which meant logs came
    // back in whatever order the database happened to store them
    // (effectively oldest-first), not the newest-at-top order the
    // app actually displays them in.
    .order('created_at', { ascending: false })

  if (error) console.error(error)
  return logs
}

export const logsTable = async (log, projectId) => {
  const supabase = await createClient()
  const user = await getUser()
  const { logBody, logTitle } = log
  // insert logs into logs table on DB - created_at is left to the
  // database's own default (now()), which stores a full timestamp
  // with timezone. Previously this was overridden with
  // `new Date().toLocaleDateString()`, a date-only string with no
  // time component, which made every log appear to have been created
  // at midnight and threw off "time ago" displays elsewhere in the app.
  const { error } = await supabase
    .from('logs')
    .insert([
      {
        title: logTitle,
        note: logBody,
        project_id: projectId,
        user_id: user.id,
      },
    ])
    .select()
  if (error) return error
}

const getLoggerId = async (currentLogId) => {
  const supabase = await createClient()
  // Get user_id for the user that created the current log
  let { data: logs } = await supabase
    .from('logs')
    .select('user_id')
    // Filters
    .eq('id', currentLogId)
  const loggerId = logs[0].user_id
  return loggerId
}

export const getLoggerName = async (currentLogId) => {
  const supabase = await createClient()
  const loggerId = await getLoggerId(currentLogId)

  // Get the full name of the user that created the log
  let { data: profiles } = await supabase
    .from('profiles')
    .select('full_name')
    // Filters
    .eq('id', loggerId)
  return profiles[0].full_name
}

export const updateLog = async (currentLogID, updatedLog) => {
  const supabase = await createClient()
  const loggerId = await getLoggerId(currentLogID)
  const { error } = await supabase
    .from('logs')
    .update({ note: updatedLog })
    .eq('id', currentLogID)
    .eq('user_id', loggerId)
    .select()
  if (error) return error.message
}
