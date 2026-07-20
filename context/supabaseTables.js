'use server'
import getUser from '@/app/components/utils/getUser'
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

const supabase = createServerComponentClient({ cookies })

// Returns every project the current user can see - RLS itself
// already scopes this correctly: org admins get every project in
// their organization, while team members only get the specific
// project(s) they've been added to. No need to look up an
// organization first (that lookup only ever worked for the person
// who created the org, silently returning nothing for team members).
export const getProjects = async () => {
  const { data: projects, error } = await supabase
    .from('projects')
    .select('*')

  if (error) {
    console.error('Error fetching projects:', error)
    return []
  }

  return projects || []
}

export const insertProjectPlusTable = async (projectData, { id }) => {
  const { error } = await supabase
    .from('projects_plus')
    .insert([{ project_id: id, ...projectData }]);

  if (error) {
    console.error('Error inserting project plus data:', error)
    return error
  }
  return true
}

// Per-user "last active project", stored on the user's own profile
// row so different people working in the same organization don't
// overwrite each other's current selection.
export const updateCurrentProject = async (currentProjectId) => {
  const user = await getUser()
  if (!user) return

  const { error } = await supabase
    .from('profiles')
    .update({ current_project_id: currentProjectId })
    .eq('id', user.id);

  if (error) return error
}

export const fetchCurrentProjectId = async () => {
  const user = await getUser()
  if (!user) return null

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('current_project_id')
    .eq('id', user.id)
    .single()

  if (error || !profile) return null
  return profile.current_project_id
}
