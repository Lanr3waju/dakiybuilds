'use server'
import { createClient } from '@/app/components/utils/supabase/server'
import getUser from '../utils/getUser'
import { jobDataSchema } from '../utils/validation/schemas'
import { firstValidationError } from '../utils/validation/validate'
import { generateProjectSchedule } from '../project-schedule/generateProjectSchedule'
import { importMsProjectSchedule } from '../project-schedule/importMsProjectSchedule'

export const projectsTable = async (
  jobData,
  picturePath = null,
  scheduleOptions = { generateSchedule: true, scheduleXml: null }
) => {
  const validationError = firstValidationError(jobDataSchema, jobData)
  if (validationError) return { error: { message: validationError } }

  const supabase = await createClient()
  const user = await getUser()

  const demoEmail = (process.env.DEMO_USER_EMAIL || 'dakiybuilds@gmail.com').toLowerCase()
  if (user?.email && user.email.toLowerCase() === demoEmail) {
    return {
      error: {
        message:
          'Demo Sandbox is read-only. Please create an account or request a demo to set up your project.',
        code: 'DEMO_RESTRICTED',
        isDemo: true,
      },
    }
  }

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

  // Schedule setup: an uploaded MS Project file always takes
  // priority over generating a template - the form already enforces
  // this by disabling the checkbox when a file is attached, but
  // enforcing it again here too means the two can never both run even
  // if this function is ever called from somewhere else that doesn't
  // have that same UI guard.
  const { generateSchedule = true, scheduleXml = null } = scheduleOptions || {}

  if (scheduleXml) {
    const importResult = await importMsProjectSchedule(data.id, scheduleXml)
    if (importResult?.error) {
      console.error('importMsProjectSchedule failed', importResult.error)
    }
  } else if (generateSchedule) {
    // Best-effort: pre-fill the Gantt schedule with a phase template
    // for this job type (AI-adapted where the type has multiple
    // variants, e.g. bungalow vs duplex under General Construction).
    // Awaited rather than fire-and-forget - on Vercel a serverless
    // function can be frozen/terminated right after the response is
    // sent, so an un-awaited background call here could silently never
    // finish. Failure here still never blocks project creation itself:
    // generateProjectSchedule catches its own errors and returns
    // {error} rather than throwing, so worst case is an empty Gantt
    // chart the user fills in manually, same as before this existed.
    const scheduleResult = await generateProjectSchedule(data.id, {
      jobType,
      jobName,
      projectDescription,
      agreedStartDate,
      estimatedFinishDate,
    })
    if (scheduleResult?.error) {
      console.error('generateProjectSchedule failed', scheduleResult.error)
    }
  }

  return { data }
}
