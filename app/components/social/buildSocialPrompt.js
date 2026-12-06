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
  problem: 'A visceral, relatable pain point of running a construction project: late-night phone calls chasing trade status, client arguments over lost WhatsApp change orders, surprise budget overruns discovered weeks too late, or coordinating multiple subcontractors on messy spreadsheets. Focus on the emotional frustration and financial cost of site chaos. Vary the specific trade and situation each time (concrete, framing, MEP, roofing, earthworks, or finishing).',
  feature_explainer: 'Apple-style storytelling for ONE specific feature: never explain technical specs, always tell "THE WHY WE BUILT IT" and the specific human site headache it eliminates. Pick ONE distinct feature: 1) AI Daily Summaries waiting with your morning coffee; 2) Real-time planned vs. actual expenditure tracking with photo receipts; 3) 1-tap Critical Path bottleneck detection; 4) Pre-sequenced trade scheduling templates; 5) The permanent Project Boardroom audit trail; 6) Live mobile Gantt chart; or 7) Automated task assignment alerts.',
  industry_fact: 'A genuinely true, well-known construction-industry fact or statistic relevant to project management, cost overruns, material waste, labor productivity, or scheduling delays. Frame it through the lens of why construction is so hard and why systems matter. Speak qualitatively or cite well-known industry dynamics.',
  demo_cta: 'A direct invitation to explore the interactive DakiyBuilds live demo sandbox: test-drive real project budgets, trade Gantt schedules, daily logs, and AI summaries without having to sign up or create an account first.',
  how_it_works: 'Walk through the friction-free reality of how DakiyBuilds changes daily site life: job set up in 60 seconds with pre-built trade sequencing, crew logs in 30 seconds from their phones as work happens, and AI hands the manager a complete morning briefing with zero chasing. Tell the story of a smooth, dispute-free build.',
  behind_the_build: 'The founding philosophy of why we built DakiyBuilds: traditional construction software was built by accountants for desks, not for builders on the job site. Built alongside real contractors and site supervisors who were fed up with bloated enterprise tools and fragile spreadsheets.',
  free_calculator: 'Highlight our 100% free online contractor estimation suite at https://dakiybuilds.online for fast field math (concrete slab volume & bags, rebar tonnage, block counts, or markup vs margin). Completely free to the building community with zero login required.',
  fun_fact: 'A genuinely interesting, true fact about construction, architecture, engineering, or famous buildings/structures around the world - NOT a sales pitch. Something a builder or engineer would find cool and share with colleagues.',
  joke: 'A genuinely funny, good-natured joke, one-liner, or bit of relatable humor about construction/site life/contractor life. The kind of observation tradespeople laugh at and tag coworkers in. Keep it good-natured - never punch down.',
  historical_fact: 'A true, verifiable historical fact about ancient or historic construction, architecture, or famous engineering feats (e.g. Roman pozzolanic concrete, medieval cathedrals, early steel skyscrapers, ancient aqueducts). Focus on the timeless craft of building.',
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
    twitterCaption: { type: 'STRING' },
    imageHeadline: { type: 'STRING' },
    imageSubtext: { type: 'STRING' },
  },
  required: ['linkedinCaption', 'instagramCaption', 'facebookCaption', 'twitterCaption', 'imageHeadline', 'imageSubtext'],
}

export async function buildSocialPrompt(theme, recentPosts) {
  const recentCaptions = recentPosts && recentPosts.length > 0
    ? recentPosts.slice(0, 10).map((p) => `- [${p.platform}/${p.theme}] ${p.caption.slice(0, 160)}`).join('\n')
    : 'No recent posts found.'

  const recentText = `Recent posts (STRICT MANDATE: DO NOT REPEAT these exact angles, headlines, jokes, statistics, opening hooks, or phrasing):\n${recentCaptions}`

  // Public URLs
  const DEMO_URL = 'https://dakiybuilds.com'
  const LINKEDIN_DEMO_URL = `${DEMO_URL}/?utm_source=linkedin&utm_medium=social&utm_campaign=daily_post`
  const FACEBOOK_DEMO_URL = `${DEMO_URL}/?utm_source=facebook&utm_medium=social&utm_campaign=daily_post`
  const TWITTER_DEMO_URL = `${DEMO_URL}/?utm_source=twitter&utm_medium=social&utm_campaign=daily_post`

  const CALC_URL = 'https://dakiybuilds.online'
  const LINKEDIN_CALC_URL = `${CALC_URL}/?utm_source=linkedin&utm_medium=social&utm_campaign=daily_post`
  const FACEBOOK_CALC_URL = `${CALC_URL}/?utm_source=facebook&utm_medium=social&utm_campaign=daily_post`
  const TWITTER_CALC_URL = `${CALC_URL}/?utm_source=twitter&utm_medium=social&utm_campaign=daily_post`

  // Tailor CTA based on theme: if about material calculations or estimating, push calculator; otherwise push the live interactive demo sandbox!
  const isCalcTheme = theme === 'free_calculator'

  const ctaInstruction = isCalcTheme
    ? `CALL TO ACTION (Calculator focus): Conclude the post by inviting readers to try our free online construction calculator suite (concrete, rebar, blockwork, drywall) with zero signup required.
- LinkedIn: End with: "Try DakiyCalculator (100% free, zero signup needed): ${LINKEDIN_CALC_URL}".
- Facebook: End with: "🛠️ Try DakiyCalculator 100% free on any phone (no signup needed): ${FACEBOOK_CALC_URL}".
- Instagram: Direct to link in bio: "🛠️ Try DakiyCalculator 100% free via link in our bio (no signup needed)".
- Twitter/X: Under 200 chars total. End with: "Try free contractor calculators (no signup): ${TWITTER_CALC_URL}".`
    : `CALL TO ACTION (DakiyBuilds Live Interactive Demo Sandbox focus): Conclude the post by inviting builders to explore our live interactive demo projects on DakiyBuilds with NO signup required (they can test live budgets, trade Gantt schedules, and daily logs right in their browser).
- LinkedIn: End with: "Test-drive our live interactive project demo (zero signup required): ${LINKEDIN_DEMO_URL}".
- Facebook: End with: "🛠️ Explore our live interactive demo project (no signup needed): ${FACEBOOK_DEMO_URL}".
- Instagram: Direct to link in bio: "🛠️ Test-drive our live interactive project sandbox via link in our bio (zero signup required)".
- Twitter/X: Under 200 chars total. End with: "Test-drive live interactive demo (no signup): ${TWITTER_DEMO_URL}".`

  return `You are writing authentic social media content for DakiyBuilds, a modern construction project management web app engineered for general contractors, site supervisors, and specialty trades.
Voice & Tone: Grounded, conversational, respectful of the trades, showing not telling. Avoid corporate buzzwords, generic fluff, and robotic filler. Start with an arresting, relatable first line that immediately hooks someone in the building trades.

Today's theme: ${theme} - ${THEME_BRIEFS[theme]}

${PRODUCT_FACTS}

${recentText}

Write ONE fresh post idea as JSON with these fields:
- linkedinCaption: 60-140 words. Professional, sharp opening hook, conversational body. Must include the designated link. At most 3-4 hashtags at the end.
- facebookCaption: 40-80 words. Relatable, directly addressing contractors and site managers scrolling Facebook. Must include the designated link. At most 3 hashtags.
- instagramCaption: 35-70 words. Punchy, mobile-optimized, short lines, 1-2 natural emojis. Point to link in bio. At most 4-5 relevant hashtags.
- twitterCaption: STRICT LIMIT: under 200 characters total including the link. Punchy, sharp 1-2 line observation or hook, the designated link, and 1-2 relevant hashtags (e.g. #ConstructionTech #BuildSmart).
- imageHeadline: A bold display headline (under 7 words) for a graphic card. Make it punchy and memorable.
- imageSubtext: One short supporting line (under 12 words) for the graphic, or empty string.

${ctaInstruction}`
}
