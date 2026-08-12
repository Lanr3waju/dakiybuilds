'use client'
import { createClient } from '@/app/components/utils/supabase/client'

const supabase = createClient()

export const updateProject = async (projectId, updates) => {
  const { data, error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', projectId)
    .select()
    .single()

  if (error) return { error: error.message }

  // .single() doesn't reliably error here: when RLS's WITH CHECK
  // filters out the row being updated (no settings_manage permission
  // for this project), Postgres can report 0 rows affected with no
  // error at all - the update silently does nothing and the UI
  // showed no feedback whatsoever. Treating an empty result as a
  // failure surfaces that instead of pretending it succeeded.
  if (!data) {
    return {
      error:
        'The project was not updated - you may not have permission to edit it, or it may no longer exist.',
    }
  }

  return { data }
}

// Cascades to projects_plus, budgets, expenditures, logs, resources,
// tasks, team_members, and documents automatically, since all of them
// reference projects(id) with `on delete cascade` in the schema. The
// uploaded storage files themselves (site picture, documents) are not
// removed by this cascade and would need a follow-up cleanup pass.
export const deleteProject = async (projectId) => {
  const { error } = await supabase.from('projects').delete().eq('id', projectId)
  if (error) return { error: error.message }
  return { success: true }
}
