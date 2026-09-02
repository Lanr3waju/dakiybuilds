// Central definition of every granular permission the app supports,
// grouped by feature area with separate view/write flags where that
// distinction matters (per-request: viewing something and being able
// to add/edit it are always separate toggles, never bundled).
export const PERMISSION_GROUPS = [
  {
    key: 'schedule',
    label: 'Schedule',
    permissions: [
      { key: 'schedule_view', label: 'View schedule' },
      { key: 'schedule_edit', label: 'Edit schedule (add/move/update tasks)' },
    ],
  },
  {
    key: 'resources',
    label: 'Resources',
    permissions: [
      { key: 'resources_view', label: 'View resources' },
      { key: 'resources_edit', label: 'Add/remove resources' },
    ],
  },
  {
    key: 'budget',
    label: 'Budget',
    permissions: [
      { key: 'budget_view', label: 'View budget' },
      { key: 'budget_edit', label: 'Set/edit budget' },
    ],
  },
  {
    key: 'expenditure',
    label: 'Expenditure',
    permissions: [
      { key: 'expenditure_view', label: 'View expenditure' },
      { key: 'expenditure_add', label: 'Add expenditure' },
    ],
  },
  {
    key: 'docs',
    label: 'Documents',
    permissions: [
      { key: 'docs_view', label: 'View documents' },
      { key: 'docs_add', label: 'Add/remove documents' },
    ],
  },
  {
    key: 'logs',
    label: 'Logs',
    permissions: [
      { key: 'logs_view', label: 'View logs' },
      { key: 'logs_add', label: 'Add logs' },
    ],
  },
  {
    key: 'ai',
    label: 'AI Insights',
    permissions: [
      { key: 'ai_view', label: 'View AI summaries, forecasts, and chat' },
    ],
  },
  {
    key: 'team',
    label: 'Team',
    permissions: [
      { key: 'team_view', label: 'View team' },
      { key: 'team_manage', label: 'Invite/remove team members' },
    ],
  },
  {
    key: 'settings',
    label: 'Settings',
    permissions: [
      { key: 'settings_manage', label: 'Edit project info / delete project' },
    ],
  },
  {
    key: 'boardroom',
    label: 'Boardrooms',
    permissions: [
      { key: 'boardroom_manage', label: 'Create boardrooms and manage their membership' },
    ],
  },
]

export const ALL_PERMISSION_KEYS = PERMISSION_GROUPS.flatMap((g) =>
  g.permissions.map((p) => p.key)
)

const allTrue = Object.fromEntries(ALL_PERMISSION_KEYS.map((k) => [k, true]))
const allFalse = Object.fromEntries(ALL_PERMISSION_KEYS.map((k) => [k, false]))

// Role presets - the starting point when a role is picked. Every one
// of these is just a checklist state, so any individual permission
// can still be toggled per person after picking a preset.
export const ROLES = ['Super Admin', 'Manager', 'Supervisor', 'Consultant', 'Site Staff', 'Client']

export const ROLE_PRESETS = {
  'Super Admin': { ...allTrue },
  Manager: { ...allTrue },
  Supervisor: {
    ...allFalse,
    schedule_view: true,
    resources_view: true,
    resources_edit: true,
    budget_view: true,
    expenditure_view: true,
    expenditure_add: true,
    docs_view: true,
    docs_add: true,
    logs_view: true,
    logs_add: true,
    ai_view: true,
  },
  Consultant: {
    ...allFalse,
    schedule_view: true,
    docs_view: true,
    docs_add: true,
    logs_view: true,
    logs_add: true,
    ai_view: true,
  },
  'Site Staff': {
    ...allFalse,
    schedule_view: true,
    resources_view: true,
    resources_edit: true,
    expenditure_view: true,
    expenditure_add: true,
    logs_view: true,
    logs_add: true,
    ai_view: true,
  },
  // Read-only across every area that has a view permission. Doesn't
  // get settings_manage (no settings_view equivalent exists - a
  // client has no reason to touch project settings at all) or
  // team_manage. Like every other role, this is just a starting
  // point - any of these can still be unchecked per person.
  Client: Object.fromEntries(
    ALL_PERMISSION_KEYS.map((key) => [key, key.endsWith('_view')])
  ),
}

export const ROLE_DESCRIPTIONS = {
  'Super Admin': 'Full access across every project in the organization, including adding new projects.',
  Manager: 'Full access, but only within this project — cannot see or add other projects.',
  Supervisor: 'Can view schedule and budget, add expenditure, logs, resources, and docs. Cannot set budget or manage team.',
  Consultant: 'Read-only on schedule. Can add logs and docs. No access to budget, expenditure, team, or settings.',
  'Site Staff': 'Can add expenditure, logs, and resources, and view the schedule. No budget, team, or settings access.',
  Client: 'Read-only access across the project — can view schedule, budget, expenditure, resources, docs, logs, and team, but cannot add, edit, or delete anything.',
}
