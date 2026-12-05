import { FOUNDER } from '@/app/config/founder'

// Social post prompt builder for DakiyBuilds.
// Deliberately NO 'use server' here because this module exports plain
// objects/constants (`THEMES`, `THEME_STYLES`, `socialPostResponseSchema`).
//
// Focused strictly on two product pillars:
//   1. Landlord & Client Build Companion (https://dakiybuilds.app)
//   2. Free Structural & Material Calculator (https://dakiybuilds.online)
//
// Zero contractor-ERP SaaS pitches, zero demo/sandbox mentions, zero generic trivia.
// Anti-repetition design for 3-4 posts/day:
//   - 8 distinct sub-themes rotated LRU across cycles
//   - 10+ concrete scenario seeds per theme, scored against recent posts
//   - Full cycle-deduplicated history (up to 30 unique past posts) injected as hard bans

export const THEMES = [
  'landlord_pain_point',
  'milestone_payment_guard',
  'stage_clarity',
  'site_inspection_red_flags',
  'founder_story',
  'client_mindset_myth',
  'concrete_rebar_math',
  'estimating_and_waste',
]

export const CALCULATOR_THEMES = new Set(['concrete_rebar_math', 'estimating_and_waste'])

// Maps each theme to one of the 4 visual card templates in runSocialPostCycle.js
export const THEME_STYLES = {
  landlord_pain_point: 'blueprint',
  milestone_payment_guard: 'bold',
  stage_clarity: 'blueprint',
  site_inspection_red_flags: 'stat',
  founder_story: 'quote',
  client_mindset_myth: 'bold',
  concrete_rebar_math: 'stat',
  estimating_and_waste: 'blueprint',
}

export const THEME_LABELS = {
  landlord_pain_point: 'Costly Landlord & Client Site Pain Points',
  milestone_payment_guard: 'Milestone Payment Protection & Variation Control',
  stage_clarity: 'Phase-by-Phase Construction Clarity',
  site_inspection_red_flags: 'Site Visit Red Flags & Inspection Checkpoints',
  founder_story: 'Builder & Ground-Up Project Management Perspective',
  client_mindset_myth: 'Common Building Client Myths Busted',
  concrete_rebar_math: 'Free Concrete & Rebar Quantity Verification',
  estimating_and_waste: 'Blocks, Drywall, Excavation & Cost-Padding Checks',
}

// Distinct, non-overlapping scenario seeds per theme so 3-4 daily runs never converge
// on the exact same situation or opening example.
export const THEME_ANGLES = {
  landlord_pain_point: [
    { key: 'upfront_mobilization', focus: 'Wire-transferring 60-70% mobilization cash on day one before trenching or material delivery, then losing all leverage when work stalls.' },
    { key: 'verbal_variations', focus: 'Accepting casual phone/WhatsApp "extra work" claims mid-build that inflate final costs by 30%+ because nothing was logged upfront.' },
    { key: 'soil_test_skipped', focus: 'Skipping a soil bearing test to save a small fee, only to discover waterlogged clay mid-foundation and face massive remedial underpinning costs.' },
    { key: 'diaspora_remote_blindspot', focus: 'Building from abroad or another city while relying solely on celebratory WhatsApp photos instead of structured verification checkpoints.' },
    { key: 'buying_unverified_steel', focus: 'Paying for full-gauge high-yield rebar or 42.5 cement on paper while undersized bars or mixed-grade bags quietly reach site.' },
    { key: 'missing_building_permit', focus: 'Breaking ground on a handshake before survey beacons and municipal planning endorsement are cleared, risking a costly stop-work seal.' },
    { key: 'lump_sum_confusion', focus: 'Signing a vague one-page lump-sum quote with no breakdown of finishes, leaving sanitary ware, tiles, and doors open to cheap substitutions.' },
    { key: 'paying_without_curing', focus: 'Releasing slab payment the morning concrete is poured before verifying vibration, cover blocks, or curing.' },
    { key: 'concealed_pipe_coverup', focus: 'Plastering and tiling over concealed plumbing lines without a pressure test, leading to damp walls and hacked tiles months after handover.' },
    { key: 'drainage_setback_trap', focus: 'Building too fast without verifying drainage easement or road setbacks, forcing perimeter wall demolition later.' },
  ],
  milestone_payment_guard: [
    { key: 'rule_of_thumb_20', focus: 'Why keeping initial mobilization to verifiable site setup / first delivery (15-20% max) preserves client leverage.' },
    { key: 'physical_not_calendar', focus: 'Tying disbursements strictly to inspected physical deliverables rather than "end of the month" calendar promises.' },
    { key: 'variation_register', focus: 'Using a written variation log where every extra claim shows reason, cost impact, and approved vs rejected status before cash moves.' },
    { key: 'retention_snag_hold', focus: 'Holding back the final finishing tranche until bathroom floor slopes, window caulking, and paint snags actually pass inspection.' },
    { key: 'roof_ring_beam_gate', focus: 'Requiring proof of continuous concrete lintel/ring beam and galvanized roof tie-down straps before paying the roofing balance.' },
    { key: 'rebar_pre_pour_lock', focus: 'Never paying the slab stage tranche until video/photo proof shows spacer cover blocks and correct bar spacing BEFORE concrete hides the steel.' },
    { key: 'mep_roughin_split', focus: 'Splitting MEP (plumbing & electrical) payments between first-fix concealed piping/testing and final-fix fittings.' },
    { key: 'locked_reserve_clarity', focus: 'Knowing at every single moment how much of your budget is released vs locked in reserve so you never accidentally overpay.' },
    { key: 'unforeseen_vs_change', focus: 'Separating genuine unforeseen ground conditions from contractor estimating errors so you do not pay twice for quoted work.' },
    { key: 'delivery_vs_installation', focus: 'Distinguishing paying for materials physically verified on site vs paying labor only after installation passes checks.' },
  ],
  stage_clarity: [
    { key: 'stage1_due_diligence', focus: 'Stage 1 (Land Due Diligence & Approvals): beacons, soil test, stamped drawings, and planning permit before the first shovel touches soil.' },
    { key: 'stage2_foundation', focus: 'Stage 2 (Foundation & Substructure): trench depth, blinding concrete, starter columns, DPC damp-proof membrane, and backfill compaction.' },
    { key: 'stage3_superstructure', focus: 'Stage 3 (Blockwork, Lintel & Roofing): wall plumbness, continuous lintels, concrete curing, roof truss anchoring, and flashing.' },
    { key: 'stage4_mep_finishing', focus: 'Stage 4 (MEP & Finishing): electrical conduit depth, pipe pressure tests, waterproofing wet areas, screed slope, and handover keys.' },
    { key: 'foundation_to_dpc', focus: 'What happens specifically between foundation trenches and oversite German floor/DPC — and why rushing backfill ruins floors.' },
    { key: 'dpc_anti_damp', focus: 'Why damp-proof course / polythene membrane under slabs prevents rising dampness that destroys paint in rainy seasons.' },
    { key: 'lintel_chain_vs_window', focus: 'Understanding full-perimeter chain lintels vs short window-only lintels for structural crack prevention.' },
    { key: 'curing_28_days_why', focus: 'What actually happens chemically while concrete cures for 7 to 28 days — and why stripping props early causes hidden sag.' },
    { key: 'first_fix_before_plaster', focus: 'Everything that MUST be documented (pipe routes, junction boxes, conduit runs) before mortar plaster seals the walls forever.' },
    { key: 'snag_walkthrough_stage', focus: 'How to run a structured final handover walkthrough so you catch misaligned doors, leaks, and tile hollowing before signing off.' },
  ],
  site_inspection_red_flags: [
    { key: 'cover_blocks_check', focus: 'Checking concrete biscuit/spacer cover blocks (30-40mm) lifting rebar off formwork so steel never rusts from soil contact.' },
    { key: 'sharp_sand_silt_test', focus: 'Checking sand for clay/dirt balls and verifying Grade 42.5 cement is stacked dry on timber pallets, not bare damp ground.' },
    { key: 'plumb_line_walls', focus: 'Taking a 1.2m spirit level or plumb bob to corner walls to spot leaning masonry before plaster tries to disguise it.' },
    { key: 'roof_strap_anchoring', focus: 'Confirming timber roof trusses are tied down into the ring beam with galvanized hoop iron straps rather than loose binding wire.' },
    { key: '24hr_pipe_pressure', focus: 'Requiring a 24-hour capped water-pressure gauge test on concealed supply pipes BEFORE tiling or screeding begins.' },
    { key: 'half_bucket_slope_test', focus: 'The 30-second half-bucket water pour test on bathroom and balcony floors to verify instant drainage with zero ponding.' },
    { key: 'hollow_tile_tap_test', focus: 'Tapping laid floor and wall tiles with a wooden handle to spot air pockets where adhesive coverage was skipped.' },
    { key: 'concrete_honeycomb_check', focus: 'Inspecting freshly stripped columns and beams for honeycombing/exposed aggregate caused by skipping a poker vibrator.' },
    { key: 'door_frame_squaring', focus: 'Checking diagonal measurements and plumb alignment on door frames before mortar sets permanently.' },
    { key: 'whatsapp_snag_sharing', focus: 'Capturing site inspection flags on your phone and sending a structured WhatsApp snag report immediately so fixes happen before trades leave.' },
  ],
  founder_story: [
    { key: 'why_free_forever', focus: `Why ${FOUNDER.shortName} made DakiyBuilds 100% free with zero login walls — clients should verify before paying, not face another paywall.` },
    { key: 'site_engineer_lens', focus: 'What managing construction projects from the ground up taught a builder about real disputes between homeowners and contractors on site.' },
    { key: 'spreadsheets_fail_clients', focus: 'Why prospective landlords need plain-English checkpoints and red flags, not intimidating engineering textbooks or complex contractor software.' },
    { key: 'whatsapp_chaos_cost', focus: 'How important site approvals and cost changes get buried in months of WhatsApp voice notes and why a structured companion prevents amnesia.' },
    { key: 'calculator_plus_companion', focus: 'How building free structural math tools at dakiybuilds.online naturally led to building the full client protection companion at dakiybuilds.app.' },
    { key: 'saving_one_mistake', focus: 'Even one caught mistake — a missed pipe pressure test or an oversized upfront payment — pays for years of caution.' },
    { key: 'respecting_good_builders', focus: 'Clear milestones and checklists do not hurt honest contractors; they protect both the client and the disciplined builder from misunderstandings.' },
    { key: 'built_for_first_timers', focus: 'Building your first rental property or family home should feel empowering instead of anxious.' },
  ],
  client_mindset_myth: [
    { key: 'myth_family_referral', focus: 'Myth: "My cousin recommended the builder so I do not need written milestones." Reality: Clear checkpoints protect relationships AND budgets.' },
    { key: 'myth_daily_visits_enough', focus: 'Myth: "I visit site every Saturday so nothing can go wrong." Reality: Without knowing what to inspect before concrete covers it, visits miss critical defects.' },
    { key: 'myth_cheapest_quote', focus: 'Myth: "Picking the lowest quote saves money." Reality: Lowball bids almost always turn into aggressive mid-build variation claims.' },
    { key: 'myth_upfront_buys_all', focus: 'Myth: "Giving 70% upfront locks in material prices." Reality: Unverified bulk cash removes accountability; verified staged deliveries protect you.' },
    { key: 'myth_engineers_only', focus: 'Myth: "Only engineers can check site quality." Reality: Any landlord armed with clear plain-English tests (bucket slope test, cover blocks, pressure gauge) spots major red flags.' },
    { key: 'myth_plaster_fixes_all', focus: 'Myth: "Plaster and paint will clean that up." Reality: Crooked blockwork, poor concrete vibration, and damp walls leak costs later.' },
    { key: 'myth_finish_is_cheap', focus: 'Myth: "Once roofing is on, the expensive part is over." Reality: MEP, tiling, sanitary ware, doors, and painting regularly take 35-45% of total spend.' },
    { key: 'myth_math_is_guesswork', focus: 'Myth: "Only the site foreman knows how many bags of cement or tons of steel a slab needs." Reality: A 10-second check gives you the exact ballpark.' },
  ],
  concrete_rebar_math: [
    { key: 'slab_cement_bags', focus: 'Checking how many 50kg bags of cement, tons of sharp sand, and granite gravel a 150mm suspended or ground slab actually takes (1:2:4 mix + waste).' },
    { key: 'rebar_y12_y16_weight', focus: 'Converting rebar bar count, bar length, and diameter (Y10, Y12, Y16, Y20) into exact tonnage so steel deliveries match your structural drawings.' },
    { key: 'column_concrete_volume', focus: 'Calculating wet concrete volume and cement bags for circular or rectangular concrete columns without over-ordering by 30%.' },
    { key: 'strip_footing_trench', focus: 'Estimating strip footing concrete quantities from trench length, width, and depth before mixing begins.' },
    { key: 'waste_margin_sanity', focus: 'Understanding why a realistic 5-10% waste margin differs from inflated 35% material padding — and checking it instantly.' },
    { key: 'imperial_metric_switch', focus: 'Switching smoothly between metric (m³, cm, 50kg bags) and imperial (yd³, ft, inches) on site depending on supplier units.' },
    { key: 'pre_order_cost_check', focus: 'Plugging local cement bag and aggregate unit prices into the quick-cost estimator before wiring supplier funds.' },
    { key: 'tie_wire_and_bars', focus: 'Estimating total steel bars (12m standard lengths) + lap/waste allowance for grid reinforcement across floors.' },
  ],
  estimating_and_waste: [
    { key: 'cmu_block_and_mortar', focus: 'Calculating exact concrete/CMU block counts and mortar bags for perimeter walls or room partitions with door/window openings subtracted.' },
    { key: 'drywall_and_screws', focus: 'Estimating drywall/gypsum board sheets, joint compound, and screws accurately for interior partitions and ceilings.' },
    { key: 'excavation_haulage', focus: 'Computing foundation/pool excavation volume plus soil swell factor so tipper-truck haulage trips are priced fairly.' },
    { key: 'foundation_blind_check', focus: 'Verifying supplier quotes for sharp sand and crushed stone deliveries before signing off tipper loads.' },
    { key: 'budget_unit_pricing', focus: 'Checking labor and material subtotals quickly with local currency pricing so vague estimates become transparent line items.' },
    { key: 'plaster_and_screed_sand', focus: 'Avoiding mid-finish emergency sand/cement runs by checking wall-area material requirements upfront.' },
    { key: 'perimeter_fence_blocks', focus: 'Quick-checking block and cement quantities for a plot perimeter fence wall before hiring labor.' },
    { key: 'stop_padding_quotes', focus: 'How taking 30 seconds on dakiybuilds.online exposes inflated material quantities before cash leaves your account.' },
  ],
}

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

const STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'your', 'you', 'are', 'not',
  'but', 'have', 'was', 'were', 'can', 'will', 'what', 'when', 'where', 'why', 'how',
  'before', 'after', 'into', 'about', 'they', 'their', 'them', 'just', 'free', 'dakiybuilds',
  'app', 'online', 'com', 'https', 'http', 'utm', 'source', 'medium', 'campaign', 'social',
  'daily', 'post', 'building', 'build', 'site', 'project', 'construction',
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

// Picks an angle in THEME_ANGLES[theme] that has least overlap with recent unique cycles
export function pickFreshAngle(theme, uniqueCycles = [], excludeKeys = []) {
  const fullPool = THEME_ANGLES[theme] || THEME_ANGLES.landlord_pain_point
  const filteredPool = fullPool.filter((a) => !excludeKeys.includes(a.key))
  const pool = filteredPool.length > 0 ? filteredPool : fullPool
  const recentCorpus = uniqueCycles
    .slice(0, 20)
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
  // Pick randomly among angles tied within 0.08 of the lowest overlap score
  const topCandidates = scored.filter((item) => item.maxOverlap <= bestScore + 0.08)
  const chosen = topCandidates[Math.floor(Math.random() * topCandidates.length)]
  return chosen ? chosen.angle : pool[0]
}

const PRODUCT_FACTS = `
DakiyBuilds is a 100% free ecosystem protecting homeowners, prospective landlords, and building clients — built from hands-on ground-up construction and project management experience (by ${FOUNDER.name}).

Two free tools (zero login wall, zero paywalls):
1. Landlord & Client Build Companion (https://dakiybuilds.app):
   - Interactive 4-stage Construction Clarity Planner (Land Due Diligence & Approvals -> Foundation & Substructure -> Blockwork, Lintel & Roofing -> MEP & Finishing) with plain-English explanations, mandatory client approval checkpoints, cost-creep red flags, and private stage notes.
   - Milestone Payment Guard: log contractor quotes, split disbursements strictly against physically inspected deliverables (with front-loading risk warnings if mobilization > 25%), and track scope variation / extra-work claims upfront.
   - Site Visit Inspection Checklist: tap through practical checks (rebar cover blocks, sand/cement checks, plumb walls, roof strap tie-downs, 24-hr pipe pressure tests, bathroom floor slope tests), add notes, and share snag reports via WhatsApp or PDF.
   - Local-first (works instantly in browser, optional free Supabase cloud sync).

2. Free Structural & Material Calculator Suite (https://dakiybuilds.online):
   - Instant calculators for concrete slabs/footings/columns (50kg & 25kg cement bags, sharp sand, gravel, water + waste margin), rebar weight by diameter & spacing, masonry CMU blocks & mortar, drywall sheets, excavation cut/fill with swell, and quick local unit-price estimating — dual Metric & Imperial, zero sign-up.

Strict boundaries:
- NEVER pitch contractor ERP, SaaS team seats, AI daily logs, Gantt charts, "try our demo", or "sandbox". All demo/ERP modes are retired.
- NEVER write random generic trivia ("Did you know Roman concrete...") or off-topic jokes.
- NEVER invent customer names, user counts, fake testimonials, revenue numbers, or unverified statistics.
`.trim()

export async function buildSocialPrompt(theme, recentPosts = [], options = {}) {
  const uniqueCycles = extractUniqueCycles(recentPosts)
  const isCalcTheme = CALCULATOR_THEMES.has(theme)
  const angle = options.angle || pickFreshAngle(theme, uniqueCycles)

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
      return `${idx + 1}. [${c.theme}] Opening: "${firstLine}" | Snippet: ${sample.slice(0, 175)}`
    })

  const recentHistoryBlock =
    recentSummaryLines.length > 0
      ? `RECENTLY PUBLISHED POSTS (LAST ${recentSummaryLines.length} UNIQUE CYCLES — STRICT DO-NOT-REPEAT LIST):
You MUST NOT reuse any opening line, scenario, headline, numeric example, metaphor, or core phrasing from ANY item below:
${recentSummaryLines.join('\n')}`
      : 'No prior published posts yet.'

  const rejectionBlock = options.rejectedDraft
    ? `\nCRITICAL RETRY NOTICE: Your previous draft was automatically REJECTED for being too similar to past posts (${options.rejectionReason}).
Rejected headline was: "${options.rejectedDraft.imageHeadline}"
Write a COMPLETELY DIFFERENT story, opening structure, and headline angle from scratch.\n`
    : ''

  const APP_URL = 'https://dakiybuilds.app'
  const CALC_URL = 'https://dakiybuilds.online'

  const ctaInstruction = isCalcTheme
    ? `CALL TO ACTION (Free Calculator Focus):
- LinkedIn: End with "Check your exact quantities free (no account needed): ${CALC_URL}/?utm_source=linkedin&utm_medium=social&utm_campaign=daily_post"
- Facebook: End with "Check your material numbers free on any phone: ${CALC_URL}/?utm_source=facebook&utm_medium=social&utm_campaign=daily_post"
- Instagram: Direct readers to the free calculator link in bio ("Check your exact numbers free at dakiybuilds.online — link in bio").
- Twitter/X: STRICTLY under 230 chars total, ending with "${CALC_URL}/?utm_source=twitter&utm_medium=social&utm_campaign=daily_post".`
    : `CALL TO ACTION (Free Client & Landlord Build Companion Focus):
- LinkedIn: End with "Use the free Client Build Companion (no sign-up needed): ${APP_URL}/?utm_source=linkedin&utm_medium=social&utm_campaign=daily_post"
- Facebook: End with "Start your free build plan & milestone checklist today: ${APP_URL}/?utm_source=facebook&utm_medium=social&utm_campaign=daily_post"
- Instagram: Direct readers to the free companion link in bio ("Start your free build plan at dakiybuilds.app — link in bio").
- Twitter/X: STRICTLY under 230 chars total, ending with "${APP_URL}/?utm_source=twitter&utm_medium=social&utm_campaign=daily_post".`

  const nowTag = new Date().toISOString()

  return `You are writing fresh, practical social media content for DakiyBuilds.
Audience: Prospective landlords, aspiring homeowners, and everyday building clients (plus engineers/builders verifying numbers for ${isCalcTheme ? 'dakiybuilds.online' : 'clients'}).
Voice & Tone: Plain-English, honest, grounded in real construction site experience, founder-led. Zero corporate jargon, zero hype.

Current Theme: ${theme} (${THEME_LABELS[theme] || theme})
Mandatory Specific Focus / Angle for THIS post: [${angle.key}] ${angle.focus}
Run Slot / Uniqueness Seed: ${nowTag} | rand=${Math.random().toString(36).slice(2, 8)}
${rejectionBlock}
${PRODUCT_FACTS}

${recentHistoryBlock}

ANTI-REPETITION RULES (THIS RUN IS PART OF A 3-4 POSTS/DAY SCHEDULE):
1. Do NOT copy-paste the focus description word-for-word; turn it into a vivid, original scenario, question, short dialogue, micro-story, or sharp checklist breakdown.
2. Vary your opening style from recent posts (e.g., use a short real-site moment, a blunt warning, a direct question to a future landlord, a specific dimension/check, or a myth-vs-reality contrast — never start two posts the same way).
3. Make the \`imageHeadline\` punchy, concrete, and distinct (under 7 words) so the graphic card looks brand new in the feed.

Generate ONE JSON object with these exact fields:
- linkedinCaption: 80-150 words. Founder-led, crisp opening hook, short readable paragraphs, ends with the exact LinkedIn CTA link and 3-4 hashtags (e.g. #Landlord #HomeOwner #BuildingTips #DakiyBuilds).
- facebookCaption: 50-95 words. Conversational and practical for homeowners and landlords scrolling Facebook. Ends with the exact Facebook CTA link and 2-3 hashtags.
- instagramCaption: 55-100 words. Short punchy lines, practical takeaway, 1-2 restrained emojis, link-in-bio CTA, 4-6 relevant hashtags.
- twitterCaption: STRICT LIMIT under 230 characters INCLUDING the exact Twitter URL and 1-2 short hashtags. Punchy and sharp.
- imageHeadline: Bold display headline under 7 words for the 1080x1080 card.
- imageSubtext: Supporting line under 12 words for the 1080x1080 card.

${ctaInstruction}`
}

// ─────────────────────────────────────────────
// Manual prompt helpers (kept for tooling / PROMPTS_SOCIAL_MEDIA.md)
// ─────────────────────────────────────────────

export const PILLAR = { COMPANION: 'companion', CALCULATOR: 'calculator' }

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function buildInstagramPrompt({ pillar = PILLAR.COMPANION } = {}) {
  const theme =
    pillar === PILLAR.CALCULATOR
      ? pickRandom(['concrete_rebar_math', 'estimating_and_waste'])
      : pickRandom([
          'landlord_pain_point',
          'milestone_payment_guard',
          'stage_clarity',
          'site_inspection_red_flags',
          'client_mindset_myth',
        ])
  const angle = pickRandom(THEME_ANGLES[theme])
  const cta =
    pillar === PILLAR.CALCULATOR
      ? 'Check your exact numbers free → dakiybuilds.online (link in bio)'
      : 'Start your free build plan → dakiybuilds.app (link in bio)'

  return `Generate an original Instagram carousel post for DakiyBuilds.

THEME: ${THEME_LABELS[theme]}
SCENARIO SEED: ${angle.focus}
TONE: Practical, founder-led, plain-English for prospective landlords and homeowners.

FORMAT:
- Slide 1: Bold hook headline (max 7 words, fresh phrasing).
- Slides 2–4: Practical actionable points (one concrete check or safeguard per slide).
- Slide 5: CTA — "${cta}"
- Caption: 100–160 words expanding the scenario. 5–7 hashtags max: #Landlord #HomeOwner #ConstructionTips #DakiyBuilds

Do NOT repeat previous post hooks, and do NOT mention contractor ERP, demos, sandboxes, or trivia.`
}

export function buildLinkedInPrompt({ pillar = PILLAR.COMPANION } = {}) {
  const theme =
    pillar === PILLAR.CALCULATOR
      ? pickRandom(['concrete_rebar_math', 'estimating_and_waste'])
      : pickRandom([
          'landlord_pain_point',
          'milestone_payment_guard',
          'stage_clarity',
          'founder_story',
          'client_mindset_myth',
        ])
  const angle = pickRandom(THEME_ANGLES[theme])
  const cta =
    pillar === PILLAR.CALCULATOR
      ? 'dakiybuilds.online — free, no account needed.'
      : 'dakiybuilds.app — free, no sign-up, works immediately.'

  return `Generate an original LinkedIn post for DakiyBuilds from the perspective of a builder who has managed construction projects from the ground up (${FOUNDER.name}).

THEME: ${THEME_LABELS[theme]}
SCENARIO SEED: ${angle.focus}

FORMAT:
- Arresting opening hook tailored to this specific scenario (do not reuse clichés)
- 3–4 short paragraphs with one concrete site detail
- CTA: "${cta}"
- 3–5 hashtags max: #Landlord #RealEstate #Construction #DakiyBuilds

Do NOT mention contractor ERP, demos, sandboxes, or construction trivia.`
}

export function buildXPrompt({ pillar = PILLAR.COMPANION, format = 'single' } = {}) {
  const theme =
    pillar === PILLAR.CALCULATOR
      ? pickRandom(['concrete_rebar_math', 'estimating_and_waste'])
      : pickRandom([
          'landlord_pain_point',
          'milestone_payment_guard',
          'site_inspection_red_flags',
          'client_mindset_myth',
        ])
  const angle = pickRandom(THEME_ANGLES[theme])
  const url = pillar === PILLAR.CALCULATOR ? 'dakiybuilds.online' : 'dakiybuilds.app'

  if (format === 'thread') {
    return `Generate an original 4-tweet X/Twitter thread for DakiyBuilds.

THEME: ${THEME_LABELS[theme]}
SCENARIO SEED: ${angle.focus}

FORMAT:
- Tweet 1: Sharp hook based on the scenario (≤ 240 chars) + "🧵"
- Tweet 2: Why clients lose money or get stuck here (1–2 concrete sentences)
- Tweet 3: Practical check/safeguard to use before paying (1–2 concrete sentences)
- Tweet 4: CTA — "Free at ${url} — no sign-up." + #Landlord #DakiyBuilds`
  }

  return `Generate one original tweet for DakiyBuilds (≤ 240 chars including ${url}).

THEME: ${THEME_LABELS[theme]}
SCENARIO SEED: ${angle.focus}
HASHTAGS: 1–2 max (#Landlord #DakiyBuilds)`
}

export function buildAllPrompts(pillar = PILLAR.COMPANION) {
  return {
    instagram: buildInstagramPrompt({ pillar }),
    linkedin: buildLinkedInPrompt({ pillar }),
    x_single: buildXPrompt({ pillar, format: 'single' }),
    x_thread: buildXPrompt({ pillar, format: 'thread' }),
  }
}

export default buildAllPrompts
