// Gates internal dakiyBuilds-operator-only features (right now: the
// manual social post trigger). This is NOT the same thing as "is an
// org admin" - every customer who signs up becomes an org admin of
// their own organization, which would satisfy that check for
// literally anyone. This checks against an explicit allowlist of the
// actual dakiyBuilds team's emails instead, so a feature that acts on
// dakiyBuilds' own social accounts can never be triggered by a
// customer's organization.
export function isDakiyBuildsTeamMember(email) {
  if (!email) return false
  const allowlist = (process.env.SOCIAL_ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  return allowlist.includes(email.toLowerCase())
}
