// Not a Server Action boundary itself - just a plain helper module
// imported only by actions.js (which already has 'use server'). It
// deliberately does NOT have 'use server' here: this file exports
// forecastResponseSchema, a plain object, and Next.js requires every
// export of a 'use server' file to be an async function - mixing the
// two fails the build ("A 'use server' file can only export async
// functions, found object").

const HORIZON_LABELS = {
  day: 'the next day',
  week: 'the next 7 days',
  month: 'the next month',
  year: 'the next year',
  project: 'the remainder of the whole project, through to its estimated finish date',
}

// Shared "here's everything about the project" block every prompt
// below builds on. Kept as plain labeled text rather than raw JSON -
// noticeably easier for the model to reason over accurately than a
// wall of nested JSON, and uses meaningfully fewer tokens once
// field names aren't repeated as JSON keys everywhere.
function formatContext(context) {
  const { project, budget, expenditure, logs, tasks, milestones, nextMilestone, resourcesOnSite } = context

  const lines = []
  lines.push(`PROJECT: ${project.name} (${project.type || 'unspecified type'}) in ${project.location || 'unspecified location'}`)
  lines.push(`Description: ${project.description || 'none provided'}`)
  lines.push(`Currency: ${project.currency || 'USD'}`)
  lines.push(`Start date: ${project.startDate}, Estimated finish date: ${project.finishDate}`)
  lines.push(`Contract sum: ${project.contractSum}`)
  lines.push(`Overall progress: ${project.progressPercent}%`)
  lines.push('')

  lines.push(`BUDGET: total ${budget.total}${budget.byCategory ? ` (Labor: ${budget.byCategory.Labor}, Material: ${budget.byCategory.Material}, Equipment: ${budget.byCategory.Equipment}, Subcontractor: ${budget.byCategory.Subcontractor}, Others: ${budget.byCategory.Others})` : ''}`)
  lines.push(`EXPENDITURE TO DATE: total ${expenditure.total}`)
  if (expenditure.recentEntries.length > 0) {
    lines.push('Recent expenditure entries:')
    expenditure.recentEntries.slice(0, 12).forEach((e) => {
      const source =
        e.added_by_name === 'System (automated)'
          ? 'auto-billed equipment rental'
          : e.added_by_name
            ? `logged by ${e.added_by_name}`
            : 'source unknown'
      lines.push(`  - ${e.created_at?.slice(0, 10)}: ${e.category} - ${e.amount} (${e.description || 'no description'}) [${source}]`)
    })
  }
  lines.push('')

  lines.push(`GANTT CHART / SCHEDULE (${tasks.length} tasks):`)
  // Capped well below gatherProjectContext's fetch limit - trims
  // tokens sent to Gemini (smaller prompt = faster response), which
  // matters more as a project's task list grows. Doesn't affect the
  // total task count shown above, just how many are listed in detail.
  tasks.slice(0, 40).forEach((t) => {
    let line = `  - ${t.isMilestone ? '[MILESTONE] ' : ''}${t.name}: ${t.startDate} to ${t.endDate} (${t.progressPercent}% done)${t.predecessor ? `, depends on task ${t.predecessor}` : ''}`
    if (t.requiredResources?.length > 0) {
      const reqSummary = t.requiredResources
        .map((r) => `${r.name}${r.unit ? ` (${r.unit})` : ''}${r.availableOnSite ? '' : ' [NOT ON SITE]'}`)
        .join(', ')
      line += `\n    Requires: ${reqSummary}`
    }
    lines.push(line)
  })
  lines.push('')

  lines.push(`MATERIALS/TOOLS RECEIVED ON SITE (${(resourcesOnSite || []).length}):`)
  if ((resourcesOnSite || []).length === 0) {
    lines.push('  None logged yet.')
  } else {
    resourcesOnSite.forEach((r) => {
      lines.push(`  - ${r.name} (${r.group || 'ungrouped'})${r.quantity ? `: ${r.quantity}${r.unit ? ` ${r.unit}` : ''}` : ''}`)
    })
  }
  lines.push('')
  lines.push('When a task lists a required resource marked [NOT ON SITE], flag this plainly as a real risk to that task starting or finishing on time - do not soften or omit it.')
  lines.push('')

  if (nextMilestone) {
    lines.push(`NEXT UPCOMING MILESTONE: ${nextMilestone.name}, due ${nextMilestone.dueDate}, currently ${nextMilestone.progressPercent}% done`)
  } else if (milestones.length > 0) {
    lines.push('All milestones are in the past or completed.')
  } else {
    lines.push('No milestones have been marked on the gantt chart.')
  }
  lines.push('')

  lines.push(`RECENT SITE LOGS (${logs.length} shown, most recent first):`)
  logs.slice(0, 20).forEach((l) => {
    lines.push(`  - ${l.created_at?.slice(0, 10)} "${l.title}": ${l.note}`)
  })

  return lines.join('\n')
}

function formatHolidaysAndWeather(context, holidays, weather) {
  const lines = []
  if (holidays && holidays.length > 0) {
    lines.push('UPCOMING PUBLIC HOLIDAYS IN THIS PERIOD:')
    holidays.forEach((h) => lines.push(`  - ${h.date}: ${h.name}`))
  } else if (context.holidayCountry) {
    lines.push('No public holidays fall within this forecast period.')
  } else {
    lines.push('No holiday calendar is configured for this organization, so holidays are not factored in.')
  }
  lines.push('')

  if (weather && weather.length > 0) {
    lines.push('WEATHER FORECAST FOR THIS PERIOD (site location):')
    weather.forEach((w) => lines.push(`  - ${w.date}: ${w.tempC}°C, ${w.conditions}, ${w.rainProbabilityPercent}% chance of rain`))
  } else {
    lines.push('No day-level weather forecast is available for this horizon - reason about typical seasonal/regional weather for the site location in general terms if relevant, rather than citing specific numbers.')
  }
  return lines.join('\n')
}

export async function buildForecastPrompt(context, horizon, holidays, weather) {
  const contextText = formatContext(context)
  const environmentText = formatHolidaysAndWeather(context, holidays, weather)

  const prompt = `You are a construction project forecasting assistant. Based on the project data below, produce a forecast for ${HORIZON_LABELS[horizon]}.

Consider: current progress vs. the schedule, budget vs. expenditure trend, upcoming/overdue gantt tasks and milestones, recent site logs (delays, issues, weather disruptions mentioned in notes), public holidays and weather in the forecast window (weekends are non-working days by default - factor that into any day/week timeline math), and general feasibility of hitting the next milestone and the overall finish date. Expenditure entries are tagged with their source - "auto-billed equipment rental" charges are predictable/recurring, while "logged by [name]" entries are one-off human-recorded spend; weigh them differently when reasoning about spend trend (a spike from a new manual entry is a different signal than the same amount from a routine rental charge).

Be specific and grounded in the data given - cite concrete task names, dates, or figures rather than generic advice. If data is missing or too sparse to assess something, say so rather than guessing.

${contextText}

${environmentText}`

  return prompt
}

export async function buildSummaryPrompt(context, period) {
  const contextText = formatContext(context)
  const label = period === 'daily' ? "today's" : "this week's"

  return `You are a construction project assistant writing a short ${label} status summary for a project manager to read at a glance. Cover: what happened (from recent logs and expenditure entries), progress against schedule, and anything that needs attention. 3-5 sentences, plain prose, no headers or bullet points, no restating raw numbers that aren't meaningful without context.

${contextText}`
}

export async function buildChatSystemPrompt(context) {
  const contextText = formatContext(context)

  return `You are an assistant answering questions about ONE specific construction project, using only the data below (site logs, gantt chart/schedule, milestones, budget, expenditure). Answer concisely and directly. If the answer isn't in the data provided, say you don't have that information rather than guessing or making something up.

${contextText}`
}

export const forecastResponseSchema = {
  type: 'OBJECT',
  properties: {
    summary: {
      type: 'STRING',
      description: '2-4 sentence overview of the outlook for this horizon',
    },
    feasibilityStatus: {
      type: 'STRING',
      enum: ['on_track', 'at_risk', 'behind_schedule', 'not_feasible'],
    },
    feasibilityReason: { type: 'STRING' },
    risks: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          description: { type: 'STRING' },
          severity: { type: 'STRING', enum: ['low', 'medium', 'high'] },
          mitigation: { type: 'STRING' },
        },
        required: ['description', 'severity'],
      },
    },
    nextMilestoneStatus: {
      type: 'OBJECT',
      properties: {
        name: { type: 'STRING' },
        dueDate: { type: 'STRING' },
        status: { type: 'STRING', enum: ['on_track', 'at_risk', 'blocked', 'none'] },
        reason: { type: 'STRING' },
      },
    },
  },
  required: ['summary', 'feasibilityStatus', 'feasibilityReason', 'risks'],
}
