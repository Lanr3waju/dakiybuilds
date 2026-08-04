import { z } from 'zod'

// These mirror the client-side checks each form already does
// (validateForm.js, validate() in RecordVariationForm, etc.) - the
// point isn't new rules, it's making sure a request that skips the
// browser form (a crafted request, a bug in a client component)
// can't reach Supabase with a malformed payload. Validation only;
// none of these transform values used for the actual insert/update,
// so number/date fields stay as the original strings the rest of
// the app already expects.

const isValidDate = (val) => !isNaN(Date.parse(val))

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const signUpSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const jobDataSchema = z
  .object({
    jobName: z.string().trim().min(1, 'Project name is required'),
    jobLocation: z.string().trim().min(1, 'Project location is required'),
    jobType: z.string().trim().min(1, 'Project type is required'),
    currency: z.string().trim().min(1, 'Currency is required'),
    contractSum: z.coerce.number({ invalid_type_error: 'Contract sum must be a number' }).positive('Contract sum is required'),
    initialAdvancePayment: z.coerce
      .number({ invalid_type_error: 'Initial advance payment must be a number' })
      .nonnegative()
      .optional()
      .or(z.literal('')),
    agreedStartDate: z.string().trim().min(1, 'Agreed start date is required').refine(isValidDate, 'Invalid start date'),
    estimatedFinishDate: z.string().trim().min(1, 'Estimated finish date is required').refine(isValidDate, 'Invalid finish date'),
    clientName: z.string().optional().or(z.literal('')),
    clientEmail: z.string().trim().email('Invalid email format').optional().or(z.literal('')),
    projectDescription: z.string().optional().or(z.literal('')),
  })
  .refine(
    (data) => new Date(data.estimatedFinishDate) > new Date(data.agreedStartDate),
    {
      message: 'Estimated finish date must be after the start date',
      path: ['estimatedFinishDate'],
    }
  )

export const organizationSchema = z.object({
  name: z.string().trim().min(1, 'Organization name is required'),
  email: z.string().trim().min(1, 'Organization email is required').email('Invalid email address'),
  tel: z.string().trim().min(1, 'Organization phone number is required'),
  staffs: z.coerce.number({ invalid_type_error: 'Please enter a valid number' }).int().nonnegative(),
})

export const profileSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),
  lastName: z.string().trim().min(1, 'Last name is required'),
  profession: z.string().trim().min(1, 'Profession is required'),
  tel: z.string().trim().min(1, 'Phone number is required'),
})

export const logSchema = z.object({
  logTitle: z.string().trim().min(1, 'Log title is required'),
  logBody: z.string().trim().min(1, 'Log body is required'),
})

export const updateLogSchema = z.object({
  currentLogID: z.string().trim().min(1, 'Log ID is required'),
  updatedLog: z.string().trim().min(1, 'Log body is required'),
})

// Shared by insertProjectPlusTable (permanent history entry) and
// updateProjectTable (live project values) - same variation payload,
// same rules the RecordVariationForm already enforces client-side.
export const variationSchema = z
  .object({
    newFinishDate: z.string().optional().or(z.literal('')),
    newContractSum: z.coerce.number().positive().optional().or(z.literal('')),
    subsequentPayments: z.coerce.number().nonnegative().optional().or(z.literal('')),
    description: z
      .string()
      .trim()
      .min(25, 'Describe this variation in at least 25 characters, for the record.'),
  })
  .refine(
    (data) => data.newFinishDate || data.newContractSum || data.subsequentPayments,
    {
      message:
        'Fill in at least one of: new finish date, new contract sum, or a client payment.',
      path: ['newFinishDate'],
    }
  )
