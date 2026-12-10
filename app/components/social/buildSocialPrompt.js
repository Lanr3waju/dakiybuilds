// Not a Server Action boundary - plain helper imported by social-post cron & actions.
// Deliberately no 'use server' here because it exports plain objects/constants.

// Every cycle spotlights ONE specific DakiyBuilds feature framed through
// a real construction pain point it solves, ending with a callout to
// DakiyX (our global construction marketplace) at https://dakiybuilds.online.
export const THEMES = [
  'ai_daily_summary',
  'ai_forecasting',
  'ai_reports',
  'ai_chatbot',
  'budget_and_variations',
  'gantt_critical_path',
  'mobile_daily_logs',
  'document_vault',
  'granular_permissions',
  'boardrooms_and_alerts',
]

export const THEME_STYLES = {
  ai_daily_summary: 'blueprint',
  ai_forecasting: 'stat',
  ai_reports: 'quote',
  ai_chatbot: 'blueprint',
  budget_and_variations: 'bold',
  gantt_critical_path: 'blueprint',
  mobile_daily_logs: 'stat',
  document_vault: 'quote',
  granular_permissions: 'blueprint',
  boardrooms_and_alerts: 'bold',
}

const THEME_BRIEFS = {
  ai_daily_summary:
    'PAIN POINT: Waking up blind to what actually happened on site yesterday and digging through 40 chaotic messages before 8 AM. FEATURE SPOTLIGHT (this post ONLY): DakiyBuilds Automatic Daily & Weekly AI Summaries—turning raw field logs, expenses, and schedule updates into a crisp briefing every morning.',
  ai_forecasting:
    'PAIN POINT: Only finding out a milestone will slip weeks after it has already stalled downstream crews and burned cash. FEATURE SPOTLIGHT (this post ONLY): DakiyBuilds AI Project Forecasting—predicting Day, Week, Month, Year, or Whole-Project feasibility risks and mitigation actions early.',
  ai_reports:
    'PAIN POINT: Losing Sunday evenings manually copying budget numbers, receipts, and daily notes into client progress reports. FEATURE SPOTLIGHT (this post ONLY): DakiyBuilds 1-Click AI-Generated Reports—exporting client-ready PDF and Word executive reports in seconds.',
  ai_chatbot:
    'PAIN POINT: Hunting through folders, Excel sheets, and WhatsApp threads just to answer "Which tasks are overdue right now?" FEATURE SPOTLIGHT (this post ONLY): DakiyBuilds Project-Aware AI Chatbot—answering plain questions using your live schedule, budgets, and logs.',
  budget_and_variations:
    'PAIN POINT: Profit quietly bleeding out through untracked site purchases and client "small extra favors" never added to the contract sum. FEATURE SPOTLIGHT (this post ONLY): DakiyBuilds Budget vs. Actual Expense Ledger (Labor, Material, Equipment, Subcontractor, Others) & Variation/Change Orders Register.',
  gantt_critical_path:
    'PAIN POINT: One delayed inspection or concrete pour setting off a costly domino effect across four downstream trades. FEATURE SPOTLIGHT (this post ONLY): DakiyBuilds Live Gantt Schedule with Critical Path alerts, pre-sequenced trade templates, and MS Project XML import.',
  mobile_daily_logs:
    'PAIN POINT: Paper site notebooks getting rained on, lost, or reconstructed inaccurately from memory on Fridays. FEATURE SPOTLIGHT (this post ONLY): DakiyBuilds Mobile Daily Site Logs with automatic weather snapshots and timestamped site activity.',
  document_vault:
    'PAIN POINT: Revised architectural drawings, municipal permits, and supplier receipts trapped on different personal phones when someone needs proof. FEATURE SPOTLIGHT (this post ONLY): DakiyBuilds Centralized Project Document Vault with category filters and search.',
  granular_permissions:
    'PAIN POINT: Wanting foremen, subcontractors, or clients to check schedules without accidentally exposing confidential company cost margins. FEATURE SPOTLIGHT (this post ONLY): DakiyBuilds Granular Role Presets & Per-Person View/Edit Permissions across every module.',
  boardrooms_and_alerts:
    'PAIN POINT: Critical site instructions and scope approvals buried under memes and voice notes in generic group chats. FEATURE SPOTLIGHT (this post ONLY): DakiyBuilds Structured Project Boardrooms & Automated Task Assignment Alerts.',
}

// Distinct pain-point scenario seeds per feature so repeated runs pick fresh angles
export const THEME_ANGLES = {
  ai_daily_summary: [
    { key: 'morning_coffee_clarity', focus: 'Pain of reading 50 overnight messages vs. opening one 15-second AI Daily Summary before leaving home.' },
    { key: 'multi_site_blindness', focus: 'Pain of managing two sites at once without driving across town just to ask what finished yesterday.' },
    { key: 'monday_weekly_catchup', focus: 'Pain of Monday morning status scramble solved by automated Monday Weekly Summaries alongside daily briefs.' },
    { key: 'supervisor_no_show_update', focus: 'Pain of chasing foremen by phone at 7 AM solved by yesterday’s field logs turning into an automatic morning digest.' },
  ],
  ai_forecasting: [
    { key: 'domino_delay_warning', focus: 'Pain of a tiny upstream conduit delay silently pushing handover back 2 weeks—flagged early by AI Project Forecasting.' },
    { key: 'rain_weather_impact', focus: 'Pain of open slab or exterior work meeting bad weather—caught with mitigation steps before pouring.' },
    { key: 'burn_rate_mismatch', focus: 'Pain of spending 70% of budget while only 45% physically complete—surfaced early by Whole-Project feasibility forecasting.' },
    { key: 'milestone_feasibility', focus: 'Pain of promising a client a Friday milestone blindly vs. testing Day/Week/Month forecast feasibility with real action steps.' },
  ],
  ai_reports: [
    { key: 'sunday_night_reporting', focus: 'Pain of spending 3 hours every Sunday night assembling Excel screenshots into a client update vs. 1-click PDF/Word reports.' },
    { key: 'client_trust_gap', focus: 'Pain of anxious clients texting "what did my money buy this month?" answered with structured financial & milestone exports.' },
    { key: 'selective_section_export', focus: 'Pain of 40-page bloated reports nobody reads vs. clean configurable sections (KPIs, variance, milestones, deliveries, AI risk notes).' },
    { key: 'consultant_signoff_pack', focus: 'Pain of hunting five folders for valuations and logs before a consultant meeting vs. instant Word (.doc) and PDF export.' },
  ],
  ai_chatbot: [
    { key: 'which_tasks_overdue', focus: 'Pain of wasting 30 minutes checking spreadsheets just to find overdue tasks vs. asking "Which tasks are overdue on this project?" directly.' },
    { key: 'material_budget_check_chat', focus: 'Pain of calling an accountant mid-site-walk vs. asking the project chatbot how much Material budget remains today.' },
    { key: 'yesterday_site_check', focus: 'Pain of paging through logs to recall yesterday’s site deliveries vs. asking the project-aware AI assistant in plain English.' },
    { key: 'feasibility_followup', focus: 'Pain of guessing schedule buffers on your feet during a client meeting vs. querying live project context on your phone.' },
  ],
  budget_and_variations: [
    { key: 'whatsapp_change_order_loss', focus: 'Pain of losing thousands on verbal "go ahead" client extras solved by a dedicated Variation / Change Orders register.' },
    { key: 'silent_cash_bleed', focus: 'Pain of uncategorized petty cash and equipment rentals erasing margin solved by 5-category budget vs. actual alerts.' },
    { key: 'contract_overrun_blindspot', focus: 'Pain of realizing expenditure passed contract value after money is already spent vs. automatic contract-sum overrun warnings.' },
    { key: 'receipt_amnesia', focus: 'Pain of missing supplier receipts at closeout solved by logging every payment right alongside its category balance.' },
  ],
  gantt_critical_path: [
    { key: 'idle_downstream_crews', focus: 'Pain of electricians showing up to an unready site and billing anyway solved by 1-screen trade dependencies & critical path.' },
    { key: 'blank_excel_gantt', focus: 'Pain of spending half a day building Gantt bars from scratch solved by ready trade templates and MS Project XML import.' },
    { key: 'false_progress_illusion', focus: 'Pain of thinking a job is 70% done while critical work lags behind solved by automatic task-weighted progress rollup.' },
    { key: 'late_structural_handover', focus: 'Pain of not knowing which single task moves the final handover date solved by instant Critical Path highlighting.' },
  ],
  mobile_daily_logs: [
    { key: 'memory_reconstruction', focus: 'Pain of reconstructing last week’s crew count and concrete pour notes from guesswork on Friday afternoon.' },
    { key: 'weather_dispute_proof', focus: 'Pain of clients blaming crews for rain delays without timestamped daily logs and automatic weather snapshots.' },
    { key: 'paper_binder_damage', focus: 'Pain of mud-stained or missing site logbooks replaced by permanent mobile daily field entries.' },
    { key: 'missing_delivery_record', focus: 'Pain of arguing with a supplier over whether Tuesday’s cement batch landed on site vs. clean daily site log records.' },
  ],
  document_vault: [
    { key: 'wrong_drawing_revision', focus: 'Pain of a foreman building from outdated Revision A drawings because Revision C sat unshared in someone’s email.' },
    { key: 'lost_permit_inspector', focus: 'Pain of scrambling when a building inspector asks for approvals or structural permits nowhere near the site.' },
    { key: 'buried_supplier_receipt', focus: 'Pain of scrolling six months of chat photos for one steel invoice solved by searchable document categories.' },
    { key: 'handover_folder_chaos', focus: 'Pain of assembling as-built drawings, contracts, and receipts at handover vs. one clean project vault from Day 1.' },
  ],
  granular_permissions: [
    { key: 'exposing_company_margin', focus: 'Pain of wanting to share task schedules with subcontractors without letting them see your internal company profit or contract sum.' },
    { key: 'accidental_schedule_edits', focus: 'Pain of a collaborator accidentally deleting a baseline schedule solved by separate View vs. Edit toggles per module.' },
    { key: 'client_over_shoulder', focus: 'Pain of sending endless WhatsApp screenshots to owners vs. clean Client role access showing only approved progress and docs.' },
    { key: 'contractor_team_turnover', focus: 'Pain of tightening project access cleanly across Super Admin, Manager, Supervisor, Consultant, Site Staff, and Client roles.' },
  ],
  boardrooms_and_alerts: [
    { key: 'group_chat_graveyard', focus: 'Pain of critical concrete pour decisions buried under casual chatter solved by topic-specific Project Boardrooms.' },
    { key: 'nobody_saw_the_task', focus: 'Pain of "I didn’t know that task was mine" solved by direct assignee selection and automated task assignment notifications.' },
    { key: 'consultant_alignment', focus: 'Pain of structural engineers, PMs, and foremen misaligned across private DMs vs. dedicated Boardrooms per team.' },
    { key: 'client_scope_record', focus: 'Pain of verbal scope amnesia solved by permanent project boardroom threads kept inside the build record.' },
  ],
}

const PRODUCT_FACTS = `
dakiyBuilds is a construction management web app built for general contractors, site engineers, project managers, and trades.

Core Rule for this post:
1. Spotlight ONLY the ONE assigned feature below.
2. Open with the specific site/management pain point that makes the reader feel "this happened to me last week", then show clearly how this single DakiyBuilds feature eliminates it.
3. End EVERY post (all platforms) by inviting readers to check DakiyBuilds AND directing them to DakiyX (https://dakiybuilds.online) — our global construction services marketplace to post building projects or discover construction professionals for free.

Honest limits (never contradict):
- No invoice/payment processing; single currency per project; AI outputs depend on logged project data.
- Never invent specific customer names, customer counts, revenue stats, or unverified industry statistics.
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
  'dakiyx', 'marketplace', 'professionals', 'com', 'online', 'https', 'http', 'utm',
  'source', 'medium', 'campaign', 'social', 'daily', 'post', 'construction', 'project', 'site',
  'builders', 'contractors',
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
  const fullPool = THEME_ANGLES[theme] || THEME_ANGLES.ai_daily_summary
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
  'Mid-crisis scene ("Friday at 4:45 PM. Two trades just clashed because...")',
  'Blunt warning ("Read this before another change order dies in WhatsApp...")',
  'Curiosity gap ("The tiny blind spot quietly eating construction margin...")',
  'Quick test ("Pull up yesterday’s site updates right now and check one thing...")',
  'Calm contrast ("Notice how calm project managers never play phone detective on Monday...")',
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
NEVER repeat or paraphrase ANY headline, opening hook, scenario, or phrasing from ANY item below:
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

  const MARKETPLACE_URL = 'https://dakiybuilds.online'
  const LINKEDIN_MARKETPLACE_URL = `${MARKETPLACE_URL}/?utm_source=linkedin&utm_medium=social&utm_campaign=daily_post`
  const FACEBOOK_MARKETPLACE_URL = `${MARKETPLACE_URL}/?utm_source=facebook&utm_medium=social&utm_campaign=daily_post`
  const TWITTER_MARKETPLACE_URL = `${MARKETPLACE_URL}/?utm_source=twitter&utm_medium=social&utm_campaign=daily_post`

  const ctaInstruction = `MANDATORY ENDING FOR EVERY PLATFORM (Do NOT skip the DakiyX Marketplace callout at the end!):
- LinkedIn: End with:
"Book a DakiyBuilds walkthrough: ${LINKEDIN_DEMO_URL}

Hiring vetted builders, engineers & trades—or bidding on active builds worldwide? Join DakiyX (our free global construction marketplace): ${LINKEDIN_MARKETPLACE_URL}"
- Facebook: End with:
"Book a DakiyBuilds demo: ${FACEBOOK_DEMO_URL}
🏗️ Looking to hire construction professionals or win building projects? Post free on DakiyX: ${FACEBOOK_MARKETPLACE_URL}"
- Instagram: End with:
"Book a walkthrough at dakiybuilds.com — and find construction pros or win building projects free on DakiyX at dakiybuilds.online (link in bio)."
- Twitter/X: STRICT LIMIT under 235 chars INCLUDING the exact DakiyX link! Mention DakiyBuilds + this single feature pain point cleanly in 1-2 punchy lines and end with: "Hire pros or bid builds on DakiyX: ${TWITTER_MARKETPLACE_URL}"`

  return `You are writing scroll-stopping, emotionally resonant social media content for DakiyBuilds.
Voice & Tone: Grounded, sharp, candid, emotionally alive—start with a relatable construction pain point that makes contractors and project managers stop scrolling, then introduce the ONE DakiyBuilds feature that fixes it, and close with DakiyBuilds + DakiyX (https://dakiybuilds.online). NO generic corporate fluff ("In today's fast-paced world...", "Are you struggling with...").

Today's SINGLE feature theme: ${theme} — ${THEME_BRIEFS[theme]}
Mandatory Pain-Point Angle: [${angle.key}] ${angle.focus}
Suggested Opening Energy: ${hookStyle}
Uniqueness Seed: ${new Date().toISOString()} | ${Math.random().toString(36).slice(2, 8)}
${rejectionBlock}
${PRODUCT_FACTS}

${recentText}

Write ONE completely fresh post idea focusing ONLY on this single feature + pain point as JSON:
- linkedinCaption: 75-145 words. Emotionally resonant pain-point hook, clear explanation of how this ONE DakiyBuilds feature fixes it, ending with the exact LinkedIn CTA + DakiyX Marketplace link and 3-4 hashtags.
- facebookCaption: 45-90 words. High-relatability site pain point + single DakiyBuilds feature reveal, ending with the exact Facebook CTA + DakiyX Marketplace link and max 3 hashtags.
- instagramCaption: 40-80 words. Short punchy lines, pain point -> single feature -> DakiyX bio CTA at the end, max 4-5 hashtags.
- twitterCaption: STRICT LIMIT under 235 chars total INCLUDING the exact Twitter DakiyX URL and 1-2 short hashtags.
- imageHeadline: Bold scroll-stopping pain-point or feature headline under 7 words for the 1080x1080 card.
- imageSubtext: Punchy supporting line under 12 words highlighting the single feature.`
    + `\n\n${ctaInstruction}`
}
