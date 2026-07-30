'use server'
import getUser from '@/app/components/utils/getUser'
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

const supabase = createServerComponentClient({ cookies })

// Returns every project the current user can see - RLS itself
// already scopes this correctly: org admins get every project in
// their organization, while team members only get the specific
// project(s) they've been added to.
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
