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
    facebookCaption: { type: 'STRING' },
    imageHeadline: { type: 'STRING' },
    imageSubtext: { type: 'STRING' },
  },
  required: ['linkedinCaption', 'instagramCaption', 'facebookCaption', 'imageHeadline', 'imageSubtext'],
}

export async function buildSocialPrompt(theme, recentPosts) {
  const recentText =
    recentPosts.length > 0
      ? `Recent posts (do not repeat these angles, jokes, facts, or phrasing):\n${recentPosts.map((p) => `- [${p.platform}/${p.theme}] ${p.caption.slice(0, 200)}`).join('\n')}`
      : 'No recent posts yet - this is one of the first.'

  // Public URL used in post CTAs.
  const CALCULATOR_URL = 'https://dakiybuilds.online'
  const LINKEDIN_CALC_URL = `${CALCULATOR_URL}/?utm_source=linkedin&utm_medium=social&utm_campaign=daily_post`
  const FACEBOOK_CALC_URL = `${CALCULATOR_URL}/?utm_source=facebook&utm_medium=social&utm_campaign=daily_post`

  // EVERY post must push the free construction calculator at dakiybuilds.online
  const ctaInstruction = `CRITICAL MANDATORY REQUIREMENT: EVERY post must conclude with a call to action pushing our 100% free, no-login online construction calculator product, DakiyCalculator, at https://dakiybuilds.online (covering concrete volume & bags, brick & block masonry, rebar tonnage, drywall/paint, excavation truck haul, and project markups).
- For linkedinCaption specifically: Include this exact plain URL at the end of the caption: ${LINKEDIN_CALC_URL} - e.g. "Try DakiyCalculator (100% free construction calculators, zero signup required): ${LINKEDIN_CALC_URL}". If relevant to full job site tracking, add: "Want full site management? Start free on dakiybuilds.com".
- For facebookCaption specifically: Tailor for contractors and builders scrolling Facebook feeds. Include direct clickable link: ${FACEBOOK_CALC_URL} - e.g. "🛠️ Try DakiyCalculator 100% free on any phone (zero signup needed): ${FACEBOOK_CALC_URL}".
- For instagramCaption specifically: Instagram captions do not support clickable links, so direct them to the bio link: e.g. "🛠️ Try DakiyCalculator 100% free via link in our bio (no signup needed)".
- Make the transition into DakiyCalculator feel natural and relevant to the post topic (e.g., after discussing concrete headaches, point to the concrete calculator; after discussing delays/budgets, point to the free budget & rebar estimators).`

  return `You are writing social media content for DakiyBuilds, a construction project management app, and DakiyCalculator, its free online contractor estimation suite. 
Marketing Philosophy: Product-led growth — "Show, not tell". Do not shout or list corporate buzzwords. Start with a relatable job site moment or practical construction math (concrete waste, rebar overlap, schedule bottlenecks, change order headaches), then introduce the free tool or clean workflow. Be conversational, grounded, and relatable to contractors, site engineers, and subcontractors.

Today's theme: ${theme} - ${THEME_BRIEFS[theme]}

Write with real personality and a strong hook in the first line - something that makes someone in construction stop scrolling immediately. Aim for the kind of post people in the trades will nod along to, share, or tag a coworker in. That said, stay within these guardrails: never invent a statistic, date, customer, price, or fact you're not confident is true; never punch down at any trade, nationality, gender, or group; keep humor good-natured, not edgy or crude; nothing that could read as unsafe advice about an actual job site.

${PRODUCT_FACTS}

${recentText}

Write ONE post idea as JSON with these fields:
- linkedinCaption: 60-150 words. Professional but with real voice - a strong opening line, not corporate throat-clearing. Must include the free calculator link (${LINKEDIN_CALC_URL}). No hashtag spam - at most 3-5 relevant hashtags at the end.
- facebookCaption: 40-90 words. Relatable, conversational, directly addressing contractors, builders, or engineers. Include the direct clickable link (${FACEBOOK_CALC_URL}). Include 3-4 natural hashtags at the end.
- instagramCaption: 40-80 words. Punchy, scannable for mobile, formatted with short lines, 1-2 natural emojis. Point to link in bio. At most 4-6 relevant hashtags at the end.
- imageHeadline: A short, punchy headline (under 8 words) for a graphic to accompany the post - this is NOT the caption, it's a big display line for a branded image card. Make it stand alone and grab attention even without reading the caption.
- imageSubtext: One short supporting line (under 15 words) for the same graphic, or empty string if the headline stands alone.

${ctaInstruction}`
}
