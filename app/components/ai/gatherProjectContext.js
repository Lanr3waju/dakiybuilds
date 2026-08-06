'use server'
import { createClient } from '@/app/components/utils/supabase/server'

// Every AI feature (cron-generated summaries, on-demand forecasts,
// the chatbot) needs the same underlying picture of a project - this
// is the one place that knows how to assemble it, so each feature
// only has to decide how to trim/frame it for its own prompt, not
// re-derive it from scratch. Every query here is scoped by
// project_id and goes through the normal RLS-protected client, so
// this can safely be called from a user-triggered Server Action; the
// cron route (which has no logged-in user) uses the service-role
// client instead - see app/api/cron/ai-summaries/route.js.
export default async function gatherProjectContext(projectId, supabaseOverride = null) {
  const supabase = supabaseOverride || (await createClient())

  const [
    { data: project, error: projectError },
    { data: budgetRows },
    { data: expenditures },
    { data: logs },
    { data: tasks },
  ] = await Promise.all([
    // Deliberately NOT embedding organizations(holiday_country) here.
    // Your `organizations` table's only RLS policy is org-admin-only
    // (org_admins_all) - a regular team member has no SELECT access
    // to it at all, even their own org's row. An embedded join into
    // an RLS-blocked table risks the whole projects row coming back
    // null depending on PostgREST/join behavior, which would show up
    // exactly as "Project not found" even though the project itself
    // was perfectly readable. Fetching it separately below means a
    // holiday-country lookup failure can only ever null out that one
    // field, never the whole project.
    supabase.from('projects').select('*').eq('id', projectId).maybeSingle(),
    supabase.from('budgets').select('*').eq('project_id', projectId),
    supabase
      .from('expenditures')
      .select('amount, category, description, beneficiary, added_by_name, created_at')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false }),
    supabase
      .from('logs')
      .select('title, note, created_at')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false }),
    supabase
      .from('tasks')
      .select('*')
      .eq('project_id', projectId)
      .order('gantt_id', { ascending: true }),
  ])

  if (projectError) {
    console.error('gatherProjectContext: failed to load project', projectError)
  }
  if (!project) return null

  // Best-effort - if this fails (RLS denial for a non-admin, missing
  // organization_id, network hiccup) the forecast/summary/chat still
  // generates, just without holiday-awareness for that run.
  let holidayCountry = null
  if (project.organization_id) {
    const { data: org } = await supabase
      .from('organizations')
      .select('holiday_country')
      .eq('id', project.organization_id)
      .maybeSingle()
    holidayCountry = org?.holiday_country || null
  }

  const budget = budgetRows?.[0] || null
  const totalBudget = budget
    ? ['Labor', 'Material', 'Equipment', 'Subcontractor', 'Others'].reduce(
        (sum, key) => sum + (parseFloat(budget[key]) || 0),
        0
      )
    : 0
  const totalExpenditure = (expenditures || []).reduce(
    (sum, { amount }) => sum + (parseFloat(amount) || 0),
    0
  )

  const milestones = (tasks || []).filter((t) => t.is_milestone)
  const today = new Date()
  const nextMilestone =
    milestones
      .filter((m) => m.end_date && new Date(m.end_date) >= today)
      .sort((a, b) => new Date(a.end_date) - new Date(b.end_date))[0] || null

  return {
    project: {
      name: project.name,
      location: project.location,
      type: project.type,
      description: project.project_description,
      currency: project.currency,
      startDate: project.start_date,
      finishDate: project.new_finish_date || project.finish_date,
      contractSum: project.new_contract_sum || project.contract_sum,
      progressPercent: project.progress || 0,
    },
    holidayCountry,
    budget: {
      total: totalBudget,
      byCategory: budget
        ? {
            Labor: parseFloat(budget.Labor) || 0,
            Material: parseFloat(budget.Material) || 0,
            Equipment: parseFloat(budget.Equipment) || 0,
            Subcontractor: parseFloat(budget.Subcontractor) || 0,
            Others: parseFloat(budget.Others) || 0,
          }
        : null,
    },
    expenditure: {
      total: totalExpenditure,
      recentEntries: (expenditures || []).slice(0, 20),
    },
    logs: (logs || []).slice(0, 30),
    tasks: (tasks || []).map((t) => ({
      name: t.name,
      startDate: t.start_date,
      endDate: t.end_date,
      duration: t.duration,
      progressPercent: t.progress,
      predecessor: t.predecessor,
      isMilestone: t.is_milestone,
    })),
    milestones: milestones.map((m) => ({
      name: m.name,
      dueDate: m.end_date,
      progressPercent: m.progress,
    })),
    nextMilestone: nextMilestone
      ? { name: nextMilestone.name, dueDate: nextMilestone.end_date, progressPercent: nextMilestone.progress }
      : null,
  }
}
