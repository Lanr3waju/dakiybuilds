'use server'
import { createClient } from '@/app/components/utils/supabase/server'
import getUser from '../utils/getUser'
import { jobDataSchema } from '../utils/validation/schemas'
import { firstValidationError } from '../utils/validation/validate'

export const projectsTable = async (jobData) => {
  const validationError = firstValidationError(jobDataSchema, jobData)
  if (validationError) return { error: { message: validationError } }

  const supabase = await createClient()
  const user = await getUser()
  // Get user organization id
  let { data: organizations } = await supabase
    .from('organizations')
    .select('id')
    // Filters
    .eq('user_id', user.id)
  const organizationId = organizations[0].id

  const {
    jobName,
    jobLocation,
    jobType,
    clientName,
    clientEmail,
    contractSum,
    currency,
    agreedStartDate,
    estimatedFinishDate,
    projectDescription,
    initialAdvancePayment,
  } = jobData

  // Insert project data into the projects table and return the real
  // DB row (with its generated id) rather than discarding it - the
  // caller needs the actual row shape, not the raw form data, to keep
  // the project switcher and the rest of the app in sync.
  const { data, error } = await supabase
    .from('projects')
    .insert([
      {
        name: jobName,
        location: jobLocation,
        type: jobType,
        contract_sum: contractSum,
        currency,
        start_date: agreedStartDate,
        finish_date: estimatedFinishDate,
        client_name: clientName || null,
        client_email: clientEmail || null,
        project_description: projectDescription || null,
        user_id: user.id,
        organization_id: organizationId,
        initial_advance_payment: initialAdvancePayment || null,
        progress: 0,
      },
    ])
    .select()
    .single()

  if (error) return { error }
  return { data }
}
