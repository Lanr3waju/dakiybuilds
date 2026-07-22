'use client'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

const supabase = createClientComponentClient()

// Pulls the most recent rows from each project-scoped table and merges
// them into a single chronological activity timeline. Each row is
// normalized to a common shape so the feed can render any of them the
// same way.
export const getRecentActivity = async (projectId, limit = 10) => {
  if (!projectId) return []

  const [logs, resources, documents, team, expenditures] = await Promise.all([
    supabase
      .from('logs')
      .select('id, title, created_at')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('resources')
      .select('id, name, resource_group, quantity, unit, added_by_name, created_at')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('documents')
      .select('id, name, category, created_at')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('team_members')
      .select('id, name, email, created_at')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('expenditures')
      .select('id, amount, category, description, created_at')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(6),
  ])

  const feed = [
    ...(logs.data || []).map((row) => ({
      id: `log-${row.id}`,
      type: 'log',
      title: row.title || 'Site log added',
      subtitle: null,
      timestamp: row.created_at,
    })),
    ...(resources.data || []).map((row) => ({
      id: `resource-${row.id}`,
      type: 'resource',
      title: `${row.quantity ?? ''} ${row.unit || ''} of ${row.name}`.trim(),
      subtitle: `Added to ${row.resource_group || 'Resources'}${row.added_by_name ? ` by ${row.added_by_name}` : ''}`,
      timestamp: row.created_at,
    })),
    ...(documents.data || []).map((row) => ({
      id: `document-${row.id}`,
      type: 'document',
      title: row.name,
      subtitle: row.category ? `Filed under ${row.category}` : 'Document uploaded',
      timestamp: row.created_at,
    })),
    ...(team.data || []).map((row) => ({
      id: `team-${row.id}`,
      type: 'team',
      title: row.name || row.email,
      subtitle: 'Invited to the project',
      timestamp: row.created_at,
    })),
    ...(expenditures.data || []).map((row) => ({
      id: `expenditure-${row.id}`,
      type: 'expenditure',
      title: row.description || `${row.category} expense logged`,
      subtitle: `${row.category} — ${row.amount}`,
      timestamp: row.created_at,
    })),
  ]

  return feed
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, limit)
}

// Lightweight counts for the KPI row - avoids pulling full row sets
// just to display a number.
export const getProjectStats = async (projectId) => {
  if (!projectId) return { teamCount: 0, documentCount: 0, resourceCount: 0 }

  const [team, documents, resources] = await Promise.all([
    supabase
      .from('team_members')
      .select('id', { count: 'exact', head: true })
      .eq('project_id', projectId),
    supabase
      .from('documents')
      .select('id', { count: 'exact', head: true })
      .eq('project_id', projectId),
    supabase
      .from('resources')
      .select('id', { count: 'exact', head: true })
      .eq('project_id', projectId),
  ])

  return {
    teamCount: team.count || 0,
    documentCount: documents.count || 0,
    resourceCount: resources.count || 0,
  }
}
