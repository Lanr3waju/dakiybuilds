'use client'
import { createClient } from '@/app/components/utils/supabase/client'

const supabase = createClient()

const BUDGET_CATEGORIES = ['Labor', 'Material', 'Equipment', 'Subcontractor', 'Others']

// Time-elapsed-vs-progress heuristic - NOT a true critical-path or
// earned-value analysis, just start_date/finish_date vs the project's
// own rolled-up progress%. A 10-point buffer avoids flagging every
// project that's merely a little behind pace as a crisis. This is a
// real, visible limitation worth keeping in mind: a project can be
// technically "on pace" by this math while still being in real
// trouble, or vice versa.
function computeScheduleStatus(project) {
  const finishDate = project.new_finish_date || project.finish_date
  if (!project.start_date || !finishDate) return 'unknown'

  const start = new Date(project.start_date)
  const finish = new Date(finishDate)
  const now = new Date()
  const progress = project.progress || 0

  if (now < start) return 'not_started'
  if (progress >= 100) return 'complete'
  if (now > finish) return 'overdue'

  const totalDays = (finish - start) / 86400000
  const elapsedDays = (now - start) / 86400000
  const expectedProgress = totalDays > 0 ? Math.min(100, Math.round((elapsedDays / totalDays) * 100)) : 0

  return progress < expectedProgress - 10 ? 'behind' : 'on_track'
}

// Fetches every project the current user's RLS grants access to
// (in practice, an org-wide list for a Super Admin), plus each
// project's budget and expenditure totals, aggregated client-side -
// deliberately not relying on a database-level GROUP BY/aggregate
// query through the JS client, since bulk raw-row + client-side
// reduce is the same pattern this app already uses elsewhere
// (context.js sums a project's own expenditures the same way).
export const getPortfolioData = async () => {
  const { data: projects, error: projectsError } = await supabase.from('projects').select('*')
  if (projectsError) {
    console.error('Error fetching projects for portfolio:', projectsError.message)
    return { projects: [], byCurrency: {} }
  }
  if (!projects || projects.length === 0) {
    return { projects: [], byCurrency: {} }
  }

  const projectIds = projects.map((p) => p.id)

  const [{ data: budgetRows }, { data: expenditureRows }] = await Promise.all([
    supabase.from('budgets').select('project_id, Labor, Material, Equipment, Subcontractor, Others').in('project_id', projectIds),
    supabase.from('expenditures').select('project_id, amount').in('project_id', projectIds),
  ])

  const budgetByProject = {}
  for (const row of budgetRows || []) {
    const total = BUDGET_CATEGORIES.reduce((sum, cat) => sum + (parseFloat(row[cat]) || 0), 0)
    budgetByProject[row.project_id] = (budgetByProject[row.project_id] || 0) + total
  }

  const spentByProject = {}
  for (const row of expenditureRows || []) {
    spentByProject[row.project_id] = (spentByProject[row.project_id] || 0) + (parseFloat(row.amount) || 0)
  }

  const enrichedProjects = projects.map((project) => {
    const contractSum = parseFloat(project.new_contract_sum || project.contract_sum || 0)
    const totalBudget = budgetByProject[project.id] || 0
    const totalSpent = spentByProject[project.id] || 0

    return {
      ...project,
      contractSum,
      totalBudget,
      totalSpent,
      remainingBudget: totalBudget - totalSpent,
      percentSpent: totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : null,
      scheduleStatus: computeScheduleStatus(project),
    }
  })

  // Grouped by currency deliberately, never summed together across
  // currencies - this app is single-currency-per-project, so a
  // portfolio spanning multiple currencies would produce a
  // meaningless combined number if just added up.
  const byCurrency = {}
  for (const project of enrichedProjects) {
    const currency = project.currency || 'Unspecified'
    if (!byCurrency[currency]) {
      byCurrency[currency] = { currency, totalContractSum: 0, totalBudget: 0, totalSpent: 0, projectCount: 0 }
    }
    byCurrency[currency].totalContractSum += project.contractSum
    byCurrency[currency].totalBudget += project.totalBudget
    byCurrency[currency].totalSpent += project.totalSpent
    byCurrency[currency].projectCount += 1
  }

  return { projects: enrichedProjects, byCurrency }
}
