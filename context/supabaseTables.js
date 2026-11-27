'use server'
import { createClient } from '@/app/components/utils/supabase/server'

// Unlike the shared getUser() helper, this never redirects - it just
// reports whether someone's logged in. Context mounts on every page,
// including the public homepage, so a helper that redirects to '/'
// when there's no user caused an infinite loop for logged-out
// visitors on '/': fetchCurrentProjectId (below) called getUser(),
// which redirected to '/', which remounted Context, which called
// fetchCurrentProjectId again, forever. Every other page in the app
// avoids this because it redirects logged-out visitors away before
// Context/children ever mount client-side - '/' is the only page
// that lets an anonymous visitor's browser fully mount, so it was
// the only place this loop could start.
const getCurrentUser = async () => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}

// Returns every project the current user can see - RLS itself
// already scopes this correctly: org admins get every project in
// their organization, while team members only get the specific
// project(s) they've been added to.
export const getProjects = async () => {
  const supabase = await createClient()
  const { data: projects, error } = await supabase
    .from('projects')
    .select('*')

  if (error) {
    console.error('Error fetching projects:', error)
    return []
  }

  return projects || []
}

// Records a permanent, append-only history entry for a contract
// variation (new contract sum, new finish date, a client payment, or
// any combination, plus a description of what changed and why).
//
// Bug fix: this previously spread the raw form object straight into
// the insert - projectData's keys are camelCase (newContractSum,
// newFinishDate, subsequentPayments) from the form state, but the
// actual projects_plus columns are snake_case (new_contract_sum,
// new_finish_date, subsequent_payments), so every insert failed with
// "could not find the 'newContractSum' column". Mapping explicitly
// here instead of relying on the keys to already match.
export const insertProjectPlusTable = async (projectData, { id }) => {
  const supabase = await createClient()
  const user = await getCurrentUser()

  const demoEmail = (process.env.DEMO_USER_EMAIL || 'dakiybuilds@gmail.com').toLowerCase()
  if (user?.email && user.email.toLowerCase() === demoEmail) {
    return {
      error: {
        message: 'Demo Sandbox is read-only. Please create an account or request a demo to save your changes.',
        code: 'DEMO_RESTRICTED',
        isDemo: true,
      },
    }
  }

  const { newFinishDate, newContractSum, subsequentPayments, description } =
    projectData

  const { data, error } = await supabase
    .from('projects_plus')
    .insert([
      {
        project_id: id,
        new_finish_date: newFinishDate || null,
        new_contract_sum: newContractSum || null,
        subsequent_payments: subsequentPayments || null,
        description,
      },
    ])
    .select()
    .single()

  if (error) {
    console.error('Error inserting project variation:', error)
    return { error }
  }
  return { data }
}

export const updateCurrentProject = async (currentProjectId) => {
  const supabase = await createClient()
  const user = await getCurrentUser()
  if (!user) return

  const { error } = await supabase
    .from('profiles')
    .update({ current_project_id: currentProjectId })
    .eq('id', user.id);

  if (error) return error
}

export const fetchCurrentProjectId = async () => {
  const supabase = await createClient()
  const user = await getCurrentUser()
  if (!user) return null

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('current_project_id')
    .eq('id', user.id)
    .single()

  if (error || !profile) return null
  return profile.current_project_id
}

export const checkIsDemoUser = async () => {
  const user = await getCurrentUser()
  const demoEmail = (process.env.DEMO_USER_EMAIL || 'dakiybuilds@gmail.com').toLowerCase()
  return Boolean(user?.email && user.email.toLowerCase() === demoEmail)
}

