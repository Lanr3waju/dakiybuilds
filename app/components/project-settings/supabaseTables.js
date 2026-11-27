'use client'
import { createClient } from '@/app/components/utils/supabase/client'

const supabase = createClient()

function isDemoActive() {
  if (typeof window === 'undefined') return false
  return Boolean(
    window.__DAKIY_IS_DEMO ||
    document.cookie.includes('dakiy-is-demo=true') ||
    window.localStorage?.getItem('dakiy-is-demo') === 'true'
  )
}

export const updateProject = async (projectId, updates) => {
  if (isDemoActive()) {
    window.dispatchEvent(
      new CustomEvent('dakiy-demo-guard', {
        detail: {
          action: 'update project settings',
          trigger: 'mutation',
        },
      })
    )
    return {
      error: 'Demo Sandbox is read-only. Please create an account or request a demo to save your changes.',
    }
  }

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
  if (isDemoActive()) {
    window.dispatchEvent(
      new CustomEvent('dakiy-demo-guard', {
        detail: {
          action: 'delete project',
          trigger: 'mutation',
        },
      })
    )
    return {
      error: 'Demo Sandbox is read-only. Please create an account or request a demo to save your changes.',
    }
  }

  const { error } = await supabase.from('projects').delete().eq('id', projectId)
  if (error) return { error: error.message }
  return { success: true }
}
