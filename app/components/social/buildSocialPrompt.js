// Not a Server Action boundary - just a plain helper imported by the
// social-post cron route. Deliberately no 'use server' here: this
// file exports socialPostResponseSchema, a plain object, and mixing
// that with 'use server' fails the build the same way it did earlier
// for app/components/ai/buildPrompts.js ("A 'use server' file can
// only export async functions, found object").

// Rotated round-robin by how many posts of each theme already exist,
// not a fixed day-of-week mapping - keeps the mix even over time
// regardless of gaps (a paused cron, a failed run, etc.) without
// needing to track "day N of the cycle" anywhere. Roughly half of
// these are product-focused, half are general/entertaining -
// deliberately, so the account doesn't read as a wall of pitches.
export const THEMES = [
  'problem',
  'feature_explainer',
  'industry_fact',
  'beta_cta',
  'how_it_works',
  'behind_the_build',
  'fun_fact',
  'joke',
  'historical_fact',
]

// Which posts should push toward a demo/beta ask vs. just be worth
// reading/sharing on its own. Hard-CTA-ing every single post reads as
// spammy and works against the "aim for shareability" goal - real
// accounts earn attention with content that isn't always selling
// something, then convert on a smaller share of posts.
const CTA_THEMES = new Set(['problem', 'feature_explainer', 'beta_cta', 'how_it_works'])

// Maps each theme to a graphic style (see runSocialPostCycle.js) -
// picking a style that actually fits the content is most of what
// makes this feel varied rather than "the same blueprint card every
// day."
export const THEME_STYLES = {
  problem: 'blueprint',
  feature_explainer: 'blueprint',
  industry_fact: 'stat',
  beta_cta: 'bold',
  how_it_works: 'blueprint',
  behind_the_build: 'quote',
  fun_fact: 'stat',
  joke: 'bold',
  historical_fact: 'quote',
}

const THEME_BRIEFS = {
  problem: 'The pain of tracking a construction project across scattered notebooks, spreadsheets, and WhatsApp - and what that costs in practice (missed cost overruns, schedule surprises).',
  feature_explainer: 'Explain ONE specific dakiyBuilds feature in plain language, framed around the problem it solves and the direct benefit to the user - never a technical description of what the feature does under the hood. Options to rotate through: automatic AI daily summaries; AI forecasting (day/week/month/year/whole project with feasibility and risk flags); granular per-person permissions; budget-vs-expenditure tracking; the Gantt schedule with automatic progress rollup; never starting a new project\'s schedule from a blank page - a phase-by-phase plan tailored to the job is already there the moment a project is created; switching from Microsoft Project without losing months of planning - upload an existing schedule and it lands straight on the Gantt chart, dates and all; knowing a task assignment actually reached the right person - an email lands the moment a task is assigned to someone on the crew, instead of a message getting lost in a group chat; knowing exactly which delay threatens the finish date versus which one has room to breathe - one tap shows the tasks that cannot slip without pushing the whole project back; keeping project decisions out of a WhatsApp group that half the team eventually mutes - every project gets its own boardroom chat, with an email to the whole group the moment someone posts, so nothing depends on who happened to have their phone out. Pick a different one than recent posts if possible.',
  industry_fact: 'A genuinely true, well-known construction-industry fact or statistic relevant to project management, cost overruns, or scheduling. Do not invent a statistic or a source - if unsure of an exact figure, speak qualitatively instead ("most construction projects run over budget") rather than stating a precise number you are not certain of.',
  beta_cta: 'A direct call to action: dakiyBuilds is in early access, taking on a small number of beta partners, no pricing pitch, no free-trial framing - request a demo or ask to join.',
  how_it_works: 'Walk through the actual workflow: set up a job, crew logs from the site as work happens, AI keeps the manager briefed daily. Concrete, not abstract.',
  behind_the_build: 'A "building in public" style post about developing dakiyBuilds itself - being built alongside a small group of real construction firms rather than in isolation, or a specific product decision explained honestly (e.g. why there is no pricing published yet).',
  fun_fact: 'A genuinely interesting, true, well-known fact about construction, architecture, engineering, or famous buildings/structures - NOT about dakiyBuilds at all. Something a person in the trade would want to share because it is surprising or cool, not because it sells anything. If unsure of an exact figure or date, say so qualitatively rather than inventing a precise number.',
  joke: 'A genuinely funny, good-natured joke, one-liner, or bit of relatable humor about construction/site life/contractor life - the kind of thing that makes someone in the trade laugh and tag a coworker. Not corporate, not cringe, not a pun forced onto the product. Keep it good-natured - never punch down at any trade, nationality, or group.',
  historical_fact: 'A true, verifiable historical fact about construction, architecture, or a famous engineering feat/structure - not about dakiyBuilds. If you are not confident of an exact date/figure, describe it in general terms ("centuries ago", "one of the tallest of its time") rather than stating a precise number or date you are not sure of.',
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

Never invent: specific customer names, specific user counts, specific revenue figures, or pricing, or a statistic/date/source you are not confident is real.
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
      ? `Recent posts (do not repeat these angles, jokes, facts, or phrasing):\n${recentPosts.map((p) => `- [${p.platform}/${p.theme}] ${p.caption.slice(0, 200)}`).join('\n')}`
      : 'No recent posts yet - this is one of the first.'

  // Public URL used in post CTAs. LinkedIn renders a plain URL in post
  // text as a live clickable link, so it's inserted directly into the
  // caption there. Instagram never makes caption links clickable
  // (their platform rule, not something a caption can work around) -
  // the only clickable path is the profile's bio link, so Instagram
  // captions point there by name instead of repeating a dead URL.
  const SITE_URL = 'https://dakiybuilds.vercel.app'
  const LINKEDIN_CTA_URL = `${SITE_URL}/?utm_source=linkedin&utm_medium=social&utm_campaign=organic`

  const ctaInstruction = CTA_THEMES.has(theme)
    ? `Both captions should end with a clear call to action pointing toward requesting a demo - never toward a free trial, self-serve signup, or any pricing. For linkedinCaption specifically: the call to action MUST include this exact URL as plain text so it renders as a clickable link: ${LINKEDIN_CTA_URL} - e.g. "Request a demo: ${LINKEDIN_CTA_URL}". For instagramCaption specifically: Instagram never makes links in captions clickable, so do NOT include a URL - instead say "link in bio" (or equivalent) as the way to act on the CTA.`
    : "This post is meant to be genuinely worth reading/sharing on its own, not a pitch - do NOT force a call to action onto it. A light, natural mention that this is from the dakiyBuilds team is fine (e.g. in a sign-off or hashtag), but the content itself should stand alone. No 'request a demo', URL, or 'link in bio' language here."

  return `You are writing social media content for dakiyBuilds, a construction project management app. The goal is a genuinely engaging, varied account - not a wall of product pitches. Today's theme: ${theme} - ${THEME_BRIEFS[theme]}

Write with real personality and a strong hook in the first line - something that makes someone stop scrolling. Aim for the kind of post people in construction would actually want to share or tag a coworker in. That said, stay within these guardrails: never invent a statistic, date, customer, price, or fact you're not confident is true; never punch down at any trade, nationality, gender, or group; keep humor good-natured, not edgy or crude; nothing that could read as unsafe advice about an actual job site.

${PRODUCT_FACTS}

${recentText}

Write ONE post idea as JSON with these fields:
- linkedinCaption: 60-150 words. Professional but with real voice - a strong opening line, not corporate throat-clearing. No hashtag spam - at most 3-5 relevant hashtags at the end.
- instagramCaption: 30-100 words, punchier and more casual than LinkedIn, can use 1-2 emojis naturally (not excessive). At most 5-8 relevant hashtags at the end.
- imageHeadline: A short, punchy headline (under 8 words) for a graphic to accompany the post - this is NOT the caption, it's a big display line for a branded image card. Make it stand alone and grab attention even without reading the caption.
- imageSubtext: One short supporting line (under 15 words) for the same graphic, or empty string if the headline stands alone.

${ctaInstruction}`
}
