'use server'
import { createClient } from '@/app/components/utils/supabase/server'
import { variationSchema } from '@/app/components/utils/validation/schemas'
import { firstValidationError } from '@/app/components/utils/validation/validate'

// Updates the LIVE project row with a variation's new contract sum
// and/or finish date, so every part of the app reading from `project`
// / `workingProjectSumAndDate` reflects the change immediately - not
// just the historical projects_plus log. Returns the updated row so
// the caller can push it into context via setProject().
export const updateProjectTable = async (variation, currentProject) => {
  const validationError = firstValidationError(variationSchema, variation)
  if (validationError) return { error: { message: validationError } }

  // The shared schema can't see currentProject, so this business
  // rule - a new finish date can't be earlier than the project's
  // own start date - is checked here, same as validateForm() does
  // client-side.
  if (
    variation.newFinishDate &&
    variation.newFinishDate < currentProject.start_date
  ) {
    return {
      error: {
        message: 'The new finish date cannot be before the project start date.',
      },
    }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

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
  const supabase = await createClient()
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
