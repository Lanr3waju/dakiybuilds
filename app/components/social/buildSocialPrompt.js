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
  'demo_cta',
  'how_it_works',
  'behind_the_build',
  'free_calculator',
  'fun_fact',
  'joke',
  'historical_fact',
]

// Which posts should push toward a demo request or free calculator vs. just be worth
// reading/sharing on its own. Hard-CTA-ing every single post reads as
// spammy and works against the "aim for shareability" goal - real
// accounts earn attention with content that isn't always selling
// something, then convert on a smaller share of posts.
const CTA_THEMES = new Set(['problem', 'feature_explainer', 'demo_cta', 'how_it_works', 'free_calculator'])

// Maps each theme to a graphic style (see runSocialPostCycle.js) -
// picking a style that actually fits the content is most of what
// makes this feel varied rather than "the same blueprint card every
// day."
export const THEME_STYLES = {
  problem: 'blueprint',
  feature_explainer: 'blueprint',
  industry_fact: 'stat',
  demo_cta: 'bold',
  how_it_works: 'blueprint',
  behind_the_build: 'quote',
  free_calculator: 'bold',
  fun_fact: 'stat',
  joke: 'bold',
  historical_fact: 'quote',
}

const THEME_BRIEFS = {
  problem: 'A visceral, relatable pain point of running a construction project: the chaotic 7 PM phone calls trying to verify if concrete was poured, client disputes over lost WhatsApp change orders, discovering a 15% budget overrun weeks after the slab, or trying to coordinate 5 trades on messy spreadsheets. Focus on the emotional frustration and financial cost of site chaos.',
  feature_explainer: 'Apple-style storytelling for ONE specific feature: never explain the "what" (technical specs), always tell "THE WHY WE BUILT IT" and the specific human site headache it eliminates. Open with the raw builder/contractor frustration, explain the turning point of why dakiyBuilds engineered the solution, and end with the feeling of total operational clarity. Rotate across: 1) The 6:30 AM status chase vs. AI Daily Summaries waiting with your morning coffee; 2) The surprise material cost overrun vs. real-time planned vs. actual expenditure tracking; 3) Panicking over every minor site hiccup vs. 1-tap Critical Path bottleneck detection; 4) Spending entire Sundays building 100-line WBS charts vs. instant pre-sequenced templates on project creation; 5) The dreaded "I thought you approved that change order" argument vs. the permanent Project Boardroom audit trail; 6) Having an MPP file nobody on site can open on their phone vs. 1-click import into a live collaborative mobile Gantt chart; 7) Trades standing idle waiting on predecessor work vs. automated instant task notifications. Pick a different one than recent posts if possible.',
  industry_fact: 'A genuinely true, well-known construction-industry fact or statistic relevant to project management, cost overruns, or scheduling delays. Frame it through the lens of why construction is so hard and why systems matter. Do not invent a statistic or a source - if unsure of an exact figure, speak qualitatively instead ("most construction projects run over budget") rather than stating a precise number you are not certain of.',
  demo_cta: 'A direct call to action: dakiyBuilds project management tailored for construction teams - request a demo now to see how it brings calm and clarity to your crew and projects.',
  how_it_works: 'Walk through the friction-free reality of how dakiyBuilds changes daily site life: job created in 60 seconds with pre-built trade sequencing, crew logs in 30 seconds from their phones as work happens, and AI hands the manager a complete morning briefing with zero chasing. Tell the story of a smooth, dispute-free build.',
  behind_the_build: 'The founding philosophy of why we built dakiyBuilds: because traditional construction software was built by accountants for desks, not for builders in the mud. Built alongside real contractors and site supervisors who were fed up with bloated enterprise tools and fragile spreadsheets.',
  free_calculator: 'We built a 100% free, no-login online construction calculator suite at https://dakiybuilds.online for contractors and estimators. Highlight how contractors waste hours with inaccurate guesswork on concrete slab volumes, rebar tonnage, brick & CMU block counts, or messy markup vs margin math. Announce that we made our precision calculators completely free to the building community with zero signup or paywall required. Emphasize that anyone worldwide can calculate and export PDF spec sheets in seconds.',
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
dakiyBuilds is a modern construction project management web app engineered specifically for contractors, builders, and trades.

Why we built it: To replace disjointed binders, lost WhatsApp change orders, and blind cost overruns with one unified, real-time screen.

What it does: tracks budgets (by category: Labor, Material, Equipment, Subcontractor, Others) against actual expenditure; a Gantt chart schedule with milestones, critical path, and automatic progress rollup; daily site logs; document storage; project boardroom chat; team management with granular per-person permissions; and AI Insights - automatic morning executive project summaries, on-demand forecasts that assess feasibility and flag risks, and a chatbot for asking questions about a project's own data.

Built for: construction business owners/admins, project managers, site supervisors, and trades (electricians, plumbers, HVAC, masons, roofers) - not just general contractors.

Honest limitations, never contradict these: no payment/invoicing processing; not a full accounting system; AI summaries/forecasts can be wrong and depend on data quality entered into the project; single currency per project; call to action should always point to requesting a demo now.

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
  const SITE_URL = 'https://dakiybuilds.com'
  const CALCULATOR_URL = 'https://dakiybuilds.online'
  const LINKEDIN_CTA_URL = `${SITE_URL}/?utm_source=linkedin&utm_medium=social&utm_campaign=organic`
  const LINKEDIN_CALC_URL = `${CALCULATOR_URL}/?utm_source=linkedin&utm_medium=social&utm_campaign=free_calculators`

  let ctaInstruction = ''
  if (theme === 'free_calculator') {
    ctaInstruction = `Both captions should urge contractors, estimators, and builders to use our 100% free construction calculators with zero signup. For linkedinCaption specifically: the call to action MUST include this exact URL as plain text so it renders as a clickable link: ${LINKEDIN_CALC_URL} - e.g. "Try the free construction calculators: ${LINKEDIN_CALC_URL}". For instagramCaption specifically: Instagram never makes links in captions clickable, so do NOT include a URL - instead say "link in bio" (or equivalent) to try the free calculators.`
  } else if (CTA_THEMES.has(theme)) {
    ctaInstruction = `Both captions should end with a clear call to action pointing toward requesting a demo now - never mention early access, beta, free trials, self-serve signup, or pricing. For linkedinCaption specifically: the call to action MUST include this exact URL as plain text so it renders as a clickable link: ${LINKEDIN_CTA_URL} - e.g. "Request a demo now: ${LINKEDIN_CTA_URL}". For instagramCaption specifically: Instagram never makes links in captions clickable, so do NOT include a URL - instead say "link in bio" (or equivalent) to request a demo.`
  } else {
    ctaInstruction = "This post is meant to be genuinely worth reading/sharing on its own, not a pitch - do NOT force a call to action onto it. A light, natural mention that this is from the dakiyBuilds team is fine (e.g. in a sign-off or hashtag), but the content itself should stand alone. No 'request a demo', URL, or 'link in bio' language here."
  }

  return `You are writing social media content for dakiyBuilds, a construction project management app. 
Marketing Philosophy: Write like Apple. Do not list dry technical specifications. Always tell THE WHY and walk through relatable builder pain points. Start with the emotional reality of job site friction—the late-night spreadsheet panic, the disputed change order, the stand-down time on site—then introduce the breakthrough of why dakiyBuilds was built to solve it.

Today's theme: ${theme} - ${THEME_BRIEFS[theme]}

Write with real personality and a strong hook in the first line - something that makes someone in construction stop scrolling immediately. Aim for the kind of post people in the trades will nod along to, share, or tag a coworker in. That said, stay within these guardrails: never invent a statistic, date, customer, price, or fact you're not confident is true; never punch down at any trade, nationality, gender, or group; keep humor good-natured, not edgy or crude; nothing that could read as unsafe advice about an actual job site.

${PRODUCT_FACTS}

${recentText}

Write ONE post idea as JSON with these fields:
- linkedinCaption: 60-150 words. Professional but with real voice - a strong opening line, not corporate throat-clearing. No hashtag spam - at most 3-5 relevant hashtags at the end.
- instagramCaption: 30-100 words, punchier and more casual than LinkedIn, can use 1-2 emojis naturally (not excessive). At most 5-8 relevant hashtags at the end.
- imageHeadline: A short, punchy headline (under 8 words) for a graphic to accompany the post - this is NOT the caption, it's a big display line for a branded image card. Make it stand alone and grab attention even without reading the caption.
- imageSubtext: One short supporting line (under 15 words) for the same graphic, or empty string if the headline stands alone.

${ctaInstruction}`
}
