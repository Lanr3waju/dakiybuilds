// Every call site here already has its own error-shape convention
// (some return `{ error }`, some return a bare string, some
// `{ message }`) set by whatever the calling form expects - this
// helper only standardizes getting *a* message out of Zod; each
// call site still wraps it in whatever shape it already returned on
// a Supabase error, so callers don't need to change.
export function firstValidationError(schema, data) {
  const result = schema.safeParse(data)
  if (result.success) return null
  return result.error.issues[0]?.message || 'Invalid input.'
}
