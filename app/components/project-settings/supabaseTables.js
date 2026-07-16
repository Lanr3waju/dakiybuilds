'use client'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

const supabase = createClientComponentClient()

export const updateProject = async (projectId, updates) => {
  const { data, error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', projectId)
    .select()
    .single()

  if (error) return { error: error.message }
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
