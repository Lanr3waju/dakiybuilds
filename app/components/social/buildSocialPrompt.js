// Not a Server Action boundary - plain helper imported by social-post cron & actions.
// Deliberately no 'use server' here because it exports plain objects/constants.

// Rotated LRU across 10 themes with cooldown on the last 3 cycles so
// even 3-4 posts/day stay completely distinct in theme, visual card style,
// scenario angle, opening hook, and phrasing.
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
  problem:
    'A gut-punch, emotionally charged moment of real site chaos: late-night phone stress chasing subcontractors, explosive client arguments over buried WhatsApp change orders, silent budget bleed discovered three weeks too late, or spreadsheet mix-ups wrecking margin.',
  feature_explainer:
    'Dramatic "why we built it" reveal of ONE DakiyBuilds capability and the sleepless site headache it kills: morning AI project briefings, photo-backed budget-vs-actual tracking, 1-tap critical path bottleneck warnings, pre-sequenced trade templates, permanent Boardroom audit trails, live mobile Gantt charts, or instant task alerts.',
  industry_fact:
    'An eye-opening, uncomfortable construction reality about why cost overruns, rework, idle crews, or untracked schedule drift quietly destroy contractor profits—and why clear systems separate thriving builders from stressed ones.',
  demo_cta:
    'A high-curiosity, zero-friction dare inviting builders to test-drive DakiyBuilds live interactive sandbox projects right now—inspecting real budgets, Gantt schedules, daily logs, and AI briefings with zero signup or sales calls.',
  how_it_works:
    'A vivid before-and-after contrast showing what changes when a 60-second job setup, 30-second crew phone logs, and automated AI morning briefings replace binders and phone-tag.',
  behind_the_build:
    'Raw, unfiltered founder conviction on why traditional construction software fails builders—designed for accountants at desks instead of people standing in mud at 7 AM.',
  free_calculator:
    'High-urgency, practical spotlight on our 100% free online contractor calculator suite at https://dakiybuilds.online (concrete slab bags, rebar weight, CMU blocks, drywall, excavation, quick cost check) with zero login required.',
  fun_fact:
    'A jaw-dropping, verified fact about architecture, extreme engineering, or astonishing structures around the world—pure share-worthy awe (not a sales pitch).',
  joke:
    'A razor-sharp, good-natured, painfully relatable construction joke or site observation that tradespeople immediately send to their crew chat.',
  historical_fact:
    'A wild, true historical building feat or ancient engineering secret (Roman marine concrete, medieval master masons, Panama locks, Brooklyn Bridge caissons, skyscrapers) told with dramatic tension.',
}

// Distinct scenario seeds per theme so repeated runs pick fresh sub-topics
export const THEME_ANGLES = {
  problem: [
    { key: 'whatsapp_change_order', focus: 'Client refuses to pay for extra work because the "okay go ahead" WhatsApp message is buried under 400 voice notes.' },
    { key: 'post_framing_bleed', focus: 'The terrifying silence when budget looks fine on paper until concrete and framing invoices arrive 3 weeks late.' },
    { key: 'subcontractor_blame', focus: 'Electrician blames plumber, plumber blames framer, and the site supervisor loses 2 hours playing detective.' },
    { key: 'double_material_order', focus: 'Ordering extra rebar or cement twice because nobody checked yesterday’s site delivery log.' },
    { key: 'spreadsheet_overwrite', focus: 'The sinking feeling when two managers edit different copies of the same project budget spreadsheet.' },
    { key: 'weekend_call_burnout', focus: 'Sunday evening phone anxiety—not knowing what actually finished on site Friday without driving back.' },
    { key: 'vanishing_equipment_cost', focus: 'Small daily equipment rentals quietly turning into five-figure margin leaks nobody tagged to the job.' },
    { key: 'critical_path_domino', focus: 'One delayed inspection stalling four downstream trades who all still bill for showing up.' },
  ],
  feature_explainer: [
    { key: 'ai_morning_briefing', focus: 'AI Daily Summaries waiting with your morning coffee—every risk, delay, and log condensed before you step on site.' },
    { key: 'budget_vs_actual', focus: 'Real-time planned vs. actual spend across Labor, Material, Equipment, Subcontractor, and Others with photo receipts.' },
    { key: 'critical_path_alert', focus: '1-tap Critical Path view showing the exact task that will push your entire completion date back if it slips.' },
    { key: 'trade_templates', focus: 'Pre-sequenced trade scheduling templates so you never build a 40-line Gantt chart from a blank screen.' },
    { key: 'boardroom_audit', focus: 'Permanent Project Boardroom audit trail so agreements, decisions, and site notes never vanish.' },
    { key: 'mobile_daily_logs', focus: '30-second phone daily logs with automatic weather snapshots and site photos right from the field.' },
    { key: 'ai_feasibility_chat', focus: 'Asking the project AI chatbot directly: "Can we still hit handover if concrete slips 4 days?"' },
    { key: 'granular_permissions', focus: 'Giving specialty trades exact schedule visibility without exposing your sensitive company margins.' },
  ],
  industry_fact: [
    { key: 'rework_margin_killer', focus: 'How avoidable site rework and miscommunication quietly chew through 5–15% of contract value.' },
    { key: 'idle_crew_wait', focus: 'Why crews waiting on late decisions or upstream trades cost far more than materials ever do.' },
    { key: 'unlogged_variations', focus: 'Why contractors rarely lose money on big estimates—they bleed out on unrecorded "small favors" and variations.' },
    { key: 'late_reporting_lag', focus: 'Why discovering a budget overrun two weeks after it happens leaves zero room to recover it.' },
    { key: 'schedule_domino', focus: 'How a single 2-day slip on concrete or MEP rough-in turns into a 3-week finish bottleneck.' },
    { key: 'receipt_amnesia', focus: 'Why undocumented cash site expenses vanish from final client billing every single month.' },
  ],
  demo_cta: [
    { key: 'break_the_sandbox', focus: 'Dare builders to open the live interactive sandbox and inspect real budgets, Gantt bars, and AI logs with zero signup.' },
    { key: 'no_sales_call_wall', focus: 'Why you should never have to sit through a 45-minute sales call just to see if construction software works.' },
    { key: '10_second_gantt_peek', focus: 'See how a live construction schedule, critical path, and daily logs look on one screen—zero email required.' },
    { key: 'spot_the_overrun', focus: 'Step inside a live sample build right now and check how quickly budget variance jumps off the screen.' },
    { key: 'field_speed_test', focus: 'Open the live sandbox on your phone at lunch—if it takes more than 10 seconds to understand, close the tab.' },
  ],
  how_it_works: [
    { key: 'friday_5pm_calm', focus: 'Contrasting chaotic Friday afternoon crew chasing with checking one clean screen before heading home.' },
    { key: '60_second_setup', focus: 'Creating a job, loading trade sequences, and seeing your critical path in under a minute.' },
    { key: '30_second_field_log', focus: 'Crew logs work + photos on mobile in 30 seconds, turning raw site updates into morning executive clarity.' },
    { key: 'dispute_to_receipt', focus: 'Turning a tense client cost dispute into a calm 5-second look at timestamped logs and variation records.' },
    { key: 'morning_coffee_clarity', focus: 'Knowing which site needs attention before your truck even leaves the driveway.' },
  ],
  behind_the_build: [
    { key: 'boots_vs_desks', focus: 'Traditional construction tools were built for air-conditioned accounting desks, not muddy 7 AM site mornings.' },
    { key: 'why_we_refused_bloat', focus: 'Why we stripped away 40 enterprise menus so supervisors actually open the app every day.' },
    { key: 'whatsapp_burial_ground', focus: 'Built because important job decisions should never be buried under memes and voice notes in group chats.' },
    { key: 'respecting_trades', focus: 'Software only works on site when electricians, masons, and PMs find it faster than calling each other.' },
    { key: 'single_screen_truth', focus: 'The obsession behind putting budget, schedule, and daily logs on one honest screen.' },
  ],
  free_calculator: [
    { key: 'slab_cement_check', focus: 'Checking exact concrete slab volume and 50kg cement bag counts in 10 seconds before wiring supplier funds.' },
    { key: 'rebar_tonnage_audit', focus: 'Verifying Y12/Y16 steel bar weights before a supplier invoice quietly inflates your tonnage.' },
    { key: 'cmu_block_waste', focus: 'Calculating exact block counts, mortar, and realistic waste margins before masonry starts.' },
    { key: 'excavation_swell', focus: 'Checking cut volume + soil swell factor so tipper haulage trips do not blindside your earthwork budget.' },
    { key: 'drywall_quick_takeoff', focus: 'Fast sheet, compound, and screw takeoffs on your phone right during a walkthrough.' },
    { key: 'local_currency_costing', focus: 'Plugging your own local cement/sand unit prices into the free Quick Cost Estimator with zero login.' },
  ],
  fun_fact: [
    { key: 'burj_chilled_concrete', focus: 'How engineers pumped ice-chilled concrete through the night to pour the Burj Khalifa without thermal cracking.' },
    { key: 'eiffel_thermal_growth', focus: 'Why the Eiffel Tower literally grows up to 15 cm taller on blazing summer afternoons.' },
    { key: 'empire_state_speed', focus: 'How crews erected the 102-story Empire State Building at over four floors per week during the 1930s.' },
    { key: 'hoover_dam_cooling', focus: 'Why Hoover Dam had 580 miles of ice-water pipes embedded inside the pour—and would still be cooling today otherwise.' },
    { key: 'taipei_tuned_damper', focus: 'The 660-metric-ton golden steel pendulum hanging inside Taipei 101 to tame typhoons and earthquakes.' },
    { key: 'millau_viaduct_sky', focus: 'How engineers built a bridge taller than the Eiffel Tower across a misty French gorge.' },
  ],
  joke: [
    { key: 'architect_vs_engineer', focus: 'Good-natured tension when the drawing looks gorgeous on screen until gravity joins the chat.' },
    { key: 'friday_concrete_truck', focus: 'The universal heart-rate spike when a concrete mixer shows up at 4:45 PM on a Friday.' },
    { key: 'client_tiny_change', focus: 'When a client says "it’s just one quick little wall change" after electrical rough-in passed inspection.' },
    { key: 'missing_tape_measure', focus: 'The mysterious wormhole that steals every 10mm wrench, sharp pencil, and tape measure on site.' },
    { key: 'monday_7am_weather', focus: 'Checking clear sunny forecasts only for a sudden downpour the exact minute slab troweling begins.' },
    { key: 'coffee_and_drawings', focus: 'Deciphering revised Revision-G blueprints before the first cup of coffee kicks in.' },
  ],
  historical_fact: [
    { key: 'roman_pozzolan_concrete', focus: 'Why 2,000-year-old Roman seawater concrete heals its own micro-cracks while modern steel-reinforced piers corrode.' },
    { key: 'pantheon_unreinforced_dome', focus: 'How the Pantheon’s 43-meter unreinforced concrete dome still stands nearly two millennia later via graded aggregate.' },
    { key: 'brooklyn_bridge_caissons', focus: 'The harrowing underwater compressed-air caissons that anchored the Brooklyn Bridge bedrock.' },
    { key: 'edystone_lighthouse_cement', focus: 'How John Smeaton’s 1756 quest to stop a lighthouse washing into the sea birthed modern hydraulic cement.' },
    { key: 'chrysler_hidden_spire', focus: 'How crews secretly assembled the Chrysler Building’s 185-foot steel spire inside the tower to beat a rival skyscraper.' },
    { key: 'roman_aqueduct_grade', focus: 'How Pont du Gard drops just 17 meters across 50 kilometers of stone arches using gravity alone.' },
  ],
}

const PRODUCT_FACTS = `
dakiyBuilds is a modern construction project management web app engineered specifically for contractors, builders, and trades.

Why we built it: To replace disjointed binders, lost WhatsApp change orders, and blind cost overruns with one unified, real-time screen.

What it does: tracks budgets (by category: Labor, Material, Equipment, Subcontractor, Others) against actual expenditure; a Gantt chart schedule with milestones, critical path, and automatic progress rollup; daily site logs; document storage; project boardroom chat; team management with granular per-person permissions; and AI Insights - automatic morning executive project summaries, on-demand forecasts that assess feasibility and flag risks, and a chatbot for asking questions about a project's own data.

Built for: construction business owners/admins, project managers, site supervisors, and trades (electricians, plumbers, HVAC, masons, roofers) - not just general contractors.

Honest limitations, never contradict these: no payment/invoicing processing; not a full accounting system; AI summaries/forecasts can be wrong and depend on data quality entered into the project; single currency per project; call to action points to exploring the live interactive demo at https://dakiybuilds.com (or free calculators at https://dakiybuilds.online).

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
  required: [
    'linkedinCaption',
    'instagramCaption',
    'facebookCaption',
    'twitterCaption',
    'imageHeadline',
    'imageSubtext',
  ],
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'your', 'you', 'are', 'not',
  'but', 'have', 'was', 'were', 'can', 'will', 'what', 'when', 'where', 'why', 'how',
  'before', 'after', 'into', 'about', 'they', 'their', 'them', 'just', 'free', 'dakiybuilds',
  'dakiycalculator', 'com', 'online', 'https', 'http', 'utm', 'source', 'medium', 'campaign',
  'social', 'daily', 'post', 'construction', 'project', 'site', 'builders', 'contractors',
])

export function tokenizeNormalized(text = '') {
  return text
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/#[a-z0-9_]+/gi, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
}

// Collapse multi-platform DB rows from the same post cycle into unique post entries
export function extractUniqueCycles(recentPosts = []) {
  const seen = new Map()
  for (const row of recentPosts) {
    if (!row?.caption) continue
    const cycleKey =
      row.image_url ||
      `${row.theme || 'unknown'}::${(row.created_at || '').slice(0, 16)}`
    if (!seen.has(cycleKey)) {
      seen.set(cycleKey, {
        theme: row.theme || 'unknown',
        created_at: row.created_at || '',
        caption: row.caption,
        captionsByPlatform: { [row.platform]: row.caption },
      })
    } else {
      seen.get(cycleKey).captionsByPlatform[row.platform] = row.caption
    }
  }
  return Array.from(seen.values())
}

// Pick the least-covered angle for a theme relative to recent unique cycles
export function pickFreshAngle(theme, uniqueCycles = [], excludeKeys = []) {
  const fullPool = THEME_ANGLES[theme] || THEME_ANGLES.problem
  const filtered = fullPool.filter((a) => !excludeKeys.includes(a.key))
  const pool = filtered.length > 0 ? filtered : fullPool
  const recentCorpus = uniqueCycles
    .slice(0, 24)
    .map((c) => tokenizeNormalized(Object.values(c.captionsByPlatform).join(' ')))

  const scored = pool.map((angle) => {
    const angleTokens = new Set(tokenizeNormalized(angle.focus))
    let maxOverlap = 0
    for (const postTokens of recentCorpus) {
      if (postTokens.length === 0 || angleTokens.size === 0) continue
      const postSet = new Set(postTokens)
      let hits = 0
      for (const tok of angleTokens) {
        if (postSet.has(tok)) hits++
      }
      const score = hits / angleTokens.size
      if (score > maxOverlap) maxOverlap = score
    }
    return { angle, maxOverlap }
  })

  scored.sort((a, b) => a.maxOverlap - b.maxOverlap)
  const bestScore = scored[0]?.maxOverlap ?? 0
  const topCandidates = scored.filter((item) => item.maxOverlap <= bestScore + 0.08)
  const chosen = topCandidates[Math.floor(Math.random() * topCandidates.length)]
  return chosen ? chosen.angle : pool[0]
}

const HOOK_STYLES = [
  'Confession / raw truth ("Nobody wants to admit this on site, but...")',
  'Stomach-drop mid-crisis scene ("Friday at 4:50 PM. Three trucks just showed up and...")',
  'Blunt warning ("Read this before another change order dies in WhatsApp...")',
  'Curiosity gap ("The tiny line item silently eating 14% of your build margin...")',
  'Challenge / dare ("Pull up last month’s site receipts right now and check one thing...")',
  'Insider contrast ("Notice how calm jobs never scream on Monday morning?")',
]

export async function buildSocialPrompt(theme, recentPosts = [], options = {}) {
  const uniqueCycles = extractUniqueCycles(recentPosts)
  const angle = options.angle || pickFreshAngle(theme, uniqueCycles)
  const hookStyle = HOOK_STYLES[Math.floor(Math.random() * HOOK_STYLES.length)]

  const recentSummaryLines = uniqueCycles
    .slice(0, 28)
    .map((c, idx) => {
      const sample = (
        c.captionsByPlatform.linkedin ||
        c.captionsByPlatform.instagram ||
        c.captionsByPlatform.twitter ||
        c.caption ||
        ''
      )
        .replace(/\s+/g, ' ')
        .trim()
      const firstLine = sample.split(/[.!?\n]/)[0]?.slice(0, 110) || sample.slice(0, 110)
      return `${idx + 1}. [${c.theme}] Opening: "${firstLine}" | Snippet: ${sample.slice(0, 165)}`
    })

  const recentText =
    recentSummaryLines.length > 0
      ? `RECENTLY PUBLISHED POSTS (LAST ${recentSummaryLines.length} UNIQUE CYCLES — STRICT ZERO-REPEAT MANDATE):
NEVER repeat or paraphrase ANY headline, opening hook, scenario, joke, historical structure, stat, or phrasing from ANY item below:
${recentSummaryLines.join('\n')}`
      : 'No recent posts found.'

  const rejectionBlock = options.rejectedDraft
    ? `\nCRITICAL RETRY NOTICE: Your previous draft was automatically BLOCKED for overlapping a past post (${options.rejectionReason}).
Blocked headline was: "${options.rejectedDraft.imageHeadline}"
Write a 100% NEW angle, opening line, and headline from scratch.\n`
    : ''

  const DEMO_URL = 'https://dakiybuilds.com'
  const LINKEDIN_DEMO_URL = `${DEMO_URL}/?utm_source=linkedin&utm_medium=social&utm_campaign=daily_post`
  const FACEBOOK_DEMO_URL = `${DEMO_URL}/?utm_source=facebook&utm_medium=social&utm_campaign=daily_post`
  const TWITTER_DEMO_URL = `${DEMO_URL}/?utm_source=twitter&utm_medium=social&utm_campaign=daily_post`

  const CALC_URL = 'https://dakiybuilds.online'
  const LINKEDIN_CALC_URL = `${CALC_URL}/?utm_source=linkedin&utm_medium=social&utm_campaign=daily_post`
  const FACEBOOK_CALC_URL = `${CALC_URL}/?utm_source=facebook&utm_medium=social&utm_campaign=daily_post`
  const TWITTER_CALC_URL = `${CALC_URL}/?utm_source=twitter&utm_medium=social&utm_campaign=daily_post`

  const isCalcTheme = theme === 'free_calculator'

  const ctaInstruction = isCalcTheme
    ? `CALL TO ACTION (Calculator focus): Invite readers to check their numbers free with zero signup.
- LinkedIn: End with "Try DakiyCalculator (100% free, zero signup): ${LINKEDIN_CALC_URL}"
- Facebook: End with "🛠️ Try DakiyCalculator free on your phone (no signup): ${FACEBOOK_CALC_URL}"
- Instagram: Direct to bio: "🛠️ Try DakiyCalculator free via link in our bio (zero signup)"
- Twitter/X: Under 200 chars total, ending with: "${TWITTER_CALC_URL}"`
    : `CALL TO ACTION (DakiyBuilds Live Interactive Demo Sandbox focus): Invite builders to test-drive live interactive projects with NO signup required.
- LinkedIn: End with "Test-drive our live interactive project demo (zero signup): ${LINKEDIN_DEMO_URL}"
- Facebook: End with "🛠️ Explore our live interactive project sandbox (no signup): ${FACEBOOK_DEMO_URL}"
- Instagram: Direct to bio: "🛠️ Test-drive the live project sandbox via link in our bio (zero signup)"
- Twitter/X: Under 200 chars total, ending with: "${TWITTER_DEMO_URL}"`

  return `You are writing scroll-stopping, emotionally resonant social media content for DakiyBuilds.
Voice & Tone: Grounded, sharp, candid, emotionally alive—write hooks that genuinely stir curiosity, urgency, tension, or "wait, I need to read this" click energy without turning dishonest or spammy. NO bland corporate intros ("In today's construction world...", "Are you struggling with...").

Today's theme: ${theme} — ${THEME_BRIEFS[theme]}
Mandatory Specific Scenario Angle: [${angle.key}] ${angle.focus}
Suggested Opening Energy: ${hookStyle}
Uniqueness Seed: ${new Date().toISOString()} | ${Math.random().toString(36).slice(2, 8)}
${rejectionBlock}
${PRODUCT_FACTS}

${recentText}

Write ONE completely fresh post idea as JSON with these fields:
- linkedinCaption: 75-145 words. Arresting, emotion-stirring opening hook, tight punchy story/insight, ends with the exact LinkedIn link and 3-4 hashtags.
- facebookCaption: 45-85 words. High-relatability hook for contractors and site supervisors scrolling Facebook. Includes exact Facebook link and max 3 hashtags.
- instagramCaption: 40-75 words. Short punchy lines, emotional pull, 1-2 natural emojis, link-in-bio CTA, max 4-5 hashtags.
- twitterCaption: STRICT LIMIT under 200 chars INCLUDING the exact Twitter URL and 1-2 hashtags. Sharp, provocative 1-2 line punch.
- imageHeadline: Bold scroll-stopping display headline under 7 words for the 1080x1080 card.
- imageSubtext: Punchy supporting line under 12 words (or empty string).

${ctaInstruction}`
}
