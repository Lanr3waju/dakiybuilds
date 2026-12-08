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

  if (!data) {
    return {
      error:
        'The project was not updated - you may not have permission to edit it, or it may no longer exist.',
    }
  }

  return { data }
}

export const deleteProject = async (projectId) => {
  const { error } = await supabase.from('projects').delete().eq('id', projectId)
  if (error) return { error: error.message }
  return { success: true }
}
