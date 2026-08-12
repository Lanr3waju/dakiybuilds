'use server'
import { createClient } from '@/app/components/utils/supabase/server'
import getUser from '../utils/getUser'
import { jobDataSchema } from '../utils/validation/schemas'
import { firstValidationError } from '../utils/validation/validate'

export const projectsTable = async (jobData, picturePath = null) => {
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

  // organizations[0] used to be accessed directly here - if this
  // came back empty (no organization row for this user yet, e.g. org
  // creation failed during signup), that threw an unhandled
  // "Cannot read properties of undefined" instead of a clear message.
  if (!organizations || organizations.length === 0) {
    return {
      error: {
        message:
          'No organization is linked to your account yet. Try logging out and back in, or contact support if this persists.',
      },
    }
  }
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
        site_picture_path: picturePath,
      },
    ])
    .select()
    .single()

  if (error) return { error }
  return { data }
}
