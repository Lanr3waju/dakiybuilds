'use server'
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

const supabase = createServerComponentClient({ cookies })

// Updates the LIVE project row with a variation's new contract sum
// and/or finish date, so every part of the app reading from `project`
// / `workingProjectSumAndDate` reflects the change immediately - not
// just the historical projects_plus log. Returns the updated row so
// the caller can push it into context via setProject().
export const updateProjectTable = async (variation, currentProject) => {
  const { newFinishDate, newContractSum, subsequentPayments } = variation

  const updates = {}
  if (newFinishDate) updates.new_finish_date = newFinishDate
  if (newContractSum) updates.new_contract_sum = newContractSum
  if (subsequentPayments) updates.latest_client_payment = subsequentPayments

  if (Object.keys(updates).length === 0) {
    return { data: currentProject }
  }

  const { data, error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', currentProject.id)
    .select()
    .single()

  if (error) {
    console.error('Error updating project with variation:', error)
    return { error }
  }
  return { data }
}

// Full variation history for a project, newest first - powers both
// the contractPayments running total on Job Details and the
// dedicated Progress Updates timeline page.
export const getProjectsPlus = async (projectId) => {
  const { data, error } = await supabase
    .from('projects_plus')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching project updates:', error)
    return []
  }
  return data
}
