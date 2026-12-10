export type AccountType = 'client' | 'professional' | 'admin'
export type AccountStatus = 'active' | 'suspended' | 'deactivated' | 'deleted'

export type VerificationStatus =
  | 'unverified'
  | 'under_review'
  | 'verified'
  | 'rejected'
  | 'revoked'

export type ProjectStatus =
  | 'draft'
  | 'pending_moderation'
  | 'published'
  | 'open_for_proposals'
  | 'proposal_under_review'
  | 'awarded'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'rejected'
  | 'expired'
  | 'archived'

export type ModerationStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'removed'
  | 'flagged_suspicious'

export type ProposalStatus =
  | 'draft'
  | 'submitted'
  | 'viewed'
  | 'under_review'
  | 'shortlisted'
  | 'accepted'
  | 'rejected'
  | 'withdrawn'
  | 'not_selected'
  | 'expired'
  | 'removed_by_admin'

export type BudgetType = 'range' | 'fixed' | 'negotiable' | 'undetermined'

export type TimelineOption =
  | 'immediately'
  | 'within_two_weeks'
  | 'within_one_month'
  | 'within_three_months'
  | 'flexible'
  | 'specific_date'

export type AdminPermissionKey =
  | 'verification.review'
  | 'projects.moderate'
  | 'proposals.moderate'
  | 'reports.manage'
  | 'reviews.moderate'
  | 'users.manage'
  | 'taxonomy.manage'
  | 'analytics.read'
  | 'audit.read'
  | 'settings.manage'
  | 'admins.manage'

export const ALL_ADMIN_PERMISSIONS: { key: AdminPermissionKey; label: string; description: string }[] = [
  { key: 'verification.review', label: 'Credential Verification', description: 'Review, approve, reject, or revoke professional credentials.' },
  { key: 'projects.moderate', label: 'Project Moderation', description: 'Approve, reject, unpublish, or remove project listings.' },
  { key: 'proposals.moderate', label: 'Proposal Moderation', description: 'Inspect and remove inappropriate or duplicate proposals.' },
  { key: 'reports.manage', label: 'Reports & Complaints', description: 'Investigate, assign, and resolve user/listing reports.' },
  { key: 'reviews.moderate', label: 'Review Moderation', description: 'Remove abusive or fraudulent client/professional reviews.' },
  { key: 'users.manage', label: 'User Management', description: 'View profiles, suspend, reactivate, or deactivate accounts.' },
  { key: 'taxonomy.manage', label: 'Categories & Geo Config', description: 'Manage project/professional categories, countries, and currencies.' },
  { key: 'analytics.read', label: 'Platform Analytics', description: 'Access comprehensive marketplace metrics and funnels.' },
  { key: 'audit.read', label: 'Audit Logs', description: 'Inspect immutable administrative audit history.' },
  { key: 'settings.manage', label: 'Platform Settings', description: 'Configure project expiry, upload limits, and verification rules.' },
  { key: 'admins.manage', label: 'Administrator Management', description: 'Super Admin only: invite admins and edit permissions.' },
]

export interface MarketplaceAccount {
  id: string
  auth_user_id: string
  full_name: string
  email: string
  phone: string | null
  account_type: AccountType
  account_status: AccountStatus
  country: string
  state_province: string | null
  city: string | null
  timezone: string | null
  preferred_currency: string
  rating_avg: number
  rating_count: number
  created_at: string
}

export interface CountryOption {
  code: string
  name: string
  default_currency: string
  phone_dial_code: string
}

export interface CurrencyOption {
  code: string
  name: string
  symbol: string
}

export interface CategoryOption {
  id: string
  name: string
  slug: string
  parent_id?: string | null
  description: string | null
  sort_order: number
}

export interface ViewerSession {
  user: { id: string; email: string } | null
  account: MarketplaceAccount | null
  professionalProfileId: string | null
  professionalComplete: boolean
  adminRole: 'super_admin' | 'admin' | null
  adminPermissions: AdminPermissionKey[]
}
