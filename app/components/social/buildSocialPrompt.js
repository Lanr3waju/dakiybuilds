// Not a Server Action boundary - just a plain helper imported by the
// social-post cron route. Deliberately no 'use server' here: this
// file exports socialPostResponseSchema, a plain object, and mixing
// that with 'use server' fails the build the same way it did earlier
// for app/components/ai/buildPrompts.js ("A 'use server' file can
// only export async functions, found object").

// Rotated round-robin by how many posts of each theme already exist,
// not a fixed day-of-week mapping - keeps the mix even over time
// regardless of gaps (a paused cron, a failed run, etc.) without
// needing to track "day N of the cycle" anywhere.
export const THEMES = [
  'problem',
  'feature_explainer',
  'industry_fact',
  'beta_cta',
  'how_it_works',
  'behind_the_build',
]

const THEME_BRIEFS = {
  problem: 'The pain of tracking a construction project across scattered notebooks, spreadsheets, and WhatsApp - and what that costs in practice (missed cost overruns, schedule surprises).',
  feature_explainer: 'Explain ONE specific dakiyBuilds feature in plain language: automatic AI daily summaries, AI forecasting (day/week/month/year/whole project with feasibility and risk flags), granular per-person permissions, budget-vs-expenditure tracking, or the Gantt schedule with automatic progress rollup. Pick a different one than recent posts if possible.',
  industry_fact: 'A genuinely true, well-known construction-industry fact or statistic relevant to project management, cost overruns, or scheduling. Do not invent a statistic or a source - if unsure of an exact figure, speak qualitatively instead ("most construction projects run over budget") rather than stating a precise number you are not certain of.',
  beta_cta: 'A direct call to action: dakiyBuilds is in early access, taking on a small number of beta partners, no pricing pitch, no free-trial framing - request a demo or ask to join.',
  how_it_works: 'Walk through the actual workflow: set up a job, crew logs from the site as work happens, AI keeps the manager briefed daily. Concrete, not abstract.',
  behind_the_build: 'A "building in public" style post about developing dakiyBuilds itself - being built alongside a small group of real construction firms rather than in isolation, or a specific product decision explained honestly (e.g. why there is no pricing published yet).',
}

// Hardcoded rather than pulled from BUSINESS.md at runtime - these
// are the load-bearing facts that must never drift into something
// inaccurate or overstated, so they're reviewed here deliberately
// rather than the model reading a doc that could change without this
// prompt being revisited.
const PRODUCT_FACTS = `
dakiyBuilds is a construction project management web app, currently in early access / pre-launch beta (not a finished, widely-launched product - do not claim otherwise).

What it does: tracks budgets (by category: Labor, Material, Equipment, Subcontractor, Others) against actual expenditure; a Gantt chart schedule with milestones and automatic progress rollup; daily site logs; document storage; team management with granular per-person permissions (schedule/budget/expenditure/documents/logs/team/AI access can each be granted independently); and AI Insights - automatic daily/weekly project summaries, on-demand forecasts (day/week/month/year/whole project) that assess feasibility and flag risks, and a chatbot for asking questions about a project's own data.

Built for: construction business owners/admins, project managers, site supervisors, and other trades (electricians, plumbers, HVAC, masons, roofers) - not just general contractors.

Honest limitations, never contradict these: no payment/invoicing processing; not a full accounting system; AI summaries/forecasts can be wrong and depend on data quality entered into the project; single currency per project; no free trial (early access demo + beta instead); no public pricing yet.

Never invent: specific customer names, specific user counts, specific revenue figures, or pricing.
`.trim()

export const socialPostResponseSchema = {
  type: 'OBJECT',
  properties: {
    linkedinCaption: { type: 'STRING' },
    instagramCaption: { type: 'STRING' },
    imageHeadline: { type: 'STRING' },
    imageSubtext: { type: 'STRING' },
  },
  required: ['linkedinCaption', 'instagramCaption', 'imageHeadline', 'imageSubtext'],
}

export async function buildSocialPrompt(theme, recentPosts) {
  const recentText =
    recentPosts.length > 0
      ? `Recent posts (do not repeat these angles or phrasing):\n${recentPosts.map((p) => `- [${p.platform}/${p.theme}] ${p.caption.slice(0, 200)}`).join('\n')}`
      : 'No recent posts yet - this is one of the first.'

  return `You are writing social media content for dakiyBuilds, a construction project management app. Today's theme: ${theme} - ${THEME_BRIEFS[theme]}

${PRODUCT_FACTS}

${recentText}

Write ONE post idea as JSON with these fields:
- linkedinCaption: 80-150 words, professional but not corporate-stiff, can use a stat or a direct question as a hook. No hashtag spam - at most 3-5 relevant hashtags at the end.
- instagramCaption: 40-100 words, punchier and more casual than LinkedIn, can use 1-2 emojis naturally (not excessive). At most 5-8 relevant hashtags at the end.
- imageHeadline: A short, bold headline (under 8 words) for a graphic to accompany the post - this is NOT the caption, it's a big display line for a branded image card.
- imageSubtext: One short supporting line (under 15 words) for the same graphic, or empty string if the headline stands alone.

Both captions should end with a clear call to action pointing toward requesting a demo or joining the beta waitlist - never toward a free trial, self-serve signup, or any pricing.`
}
