// Social post prompt builder for DakiyBuilds
// Two pillars only:
//   1. Landlord & Client Build Companion (dakiybuilds.app)
//   2. Free Structural Engineering Calculator (dakiybuilds.online)
// NO construction trivia, NO contractor ERP messaging, NO demo/sandbox references.

// ─────────────────────────────────────────────
// NEW API (used by components & cron route)
// ─────────────────────────────────────────────

const COMPANION_HOOKS = [
  'Most landlords lose money in silence — not from bad luck, but from paying ahead of verified site work.',
  'Your contractor asked for 70% upfront. Here is what you should have said instead.',
  'The 5 questions every prospective landlord must ask before releasing any payment to a contractor.',
  'What actually happens on a building site between Foundation and Roofing — and what to watch for.',
  'A client checklist for your first site visit: 20 red flags, one tap to share via WhatsApp.',
  'You do not need to be an engineer to protect your money on site. You just need the right checklist.',
  'Milestone payments are not optional — they are your single biggest protection as a building client.',
  'Foundation approved. First payment released. What happens next? Here is your stage-by-stage guide.',
  'Soil test: done. Survey beacons: in place. Building permit: approved. THEN you release mobilisation funds.',
  'Free tool for clients and prospective landlords: stage planner, payment milestone guard, site checklist — zero sign-up.',
]

const CALCULATOR_HOOKS = [
  'Concrete slab for a 100m² floor. How many bags of cement? Answer in 10 seconds at dakiybuilds.online',
  'Free rebar weight calculator for site engineers and contractors — dakiybuilds.online',
  'The concrete volume calculator that site engineers actually use — no ads, no paywall.',
  'Y12 at 150mm centres across a 6m × 12m slab. Total rebar weight? Use our free calculator.',
  'Know your numbers before your contractor does. Concrete, rebar, and mix ratio — all free.',
]

export const PILLAR = { COMPANION: 'companion', CALCULATOR: 'calculator' }

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function getHook(pillar) {
  return pillar === PILLAR.CALCULATOR ? pickRandom(CALCULATOR_HOOKS) : pickRandom(COMPANION_HOOKS)
}

export function buildInstagramPrompt({ pillar = PILLAR.COMPANION } = {}) {
  const hook = getHook(pillar)
  const cta =
    pillar === PILLAR.CALCULATOR
      ? 'Try the free calculator → dakiybuilds.online (link in bio)'
      : 'Start your free build plan → dakiybuilds.app (link in bio)'

  return `Generate an Instagram carousel post for DakiyBuilds.

HOOK (slide 1 headline): "${hook}"

PILLAR: ${pillar === PILLAR.CALCULATOR ? 'Free Structural Calculator' : 'Landlord & Client Build Companion'}

TONE: Practical, founder-led, plain-English. No hype. Speak directly to prospective landlords, homeowners, and building clients — NOT contractors.

FORMAT:
- Slide 1: Bold hook headline (max 10 words). Vibrant graphic with safety-orange accent.
- Slides 2–4: Short, practical points. Each slide = one idea, three to five words max on the visual.
- Slide 5: CTA — "${cta}"
- Caption (below post): 150–200 words. Expand on the hook. End with the CTA. 5–8 hashtags max: #Landlord #BuildingInNigeria #ConstructionTips #HomeOwner #DakiyBuilds

Do NOT mention contractors, ERP, demos, sandboxes, or construction management.`
}

export function buildLinkedInPrompt({ pillar = PILLAR.COMPANION } = {}) {
  const hook = getHook(pillar)
  const cta =
    pillar === PILLAR.CALCULATOR
      ? 'dakiybuilds.online — free, no account needed.'
      : 'dakiybuilds.app — free, no sign-up, works immediately.'

  return `Generate a LinkedIn post for DakiyBuilds.

OPENING LINE: "${hook}"

PILLAR: ${pillar === PILLAR.CALCULATOR ? 'Free Structural Calculator' : 'Landlord & Client Build Companion'}

TONE: Founder-led storytelling. Credible, practical, human. First-person perspective from a site engineer who built this tool from real construction experience.

FORMAT:
- Opening line (verbatim hook above)
- 3–4 short paragraphs expanding the idea with a real-world scenario
- Transition: "So I built DakiyBuilds to fix this." or similar
- CTA: "${cta}"
- 3–5 hashtags max: #Landlord #ConstructionInAfrica #RealEstate #DakiyBuilds

Do NOT mention contractors, ERP, demos, sandboxes, or construction management.`
}

export function buildXPrompt({ pillar = PILLAR.COMPANION, format = 'single' } = {}) {
  const hook = getHook(pillar)
  const url = pillar === PILLAR.CALCULATOR ? 'dakiybuilds.online' : 'dakiybuilds.app'

  if (format === 'thread') {
    return `Generate a 4-tweet Twitter/X thread for DakiyBuilds.

TOPIC: "${hook}"
PILLAR: ${pillar === PILLAR.CALCULATOR ? 'Free Structural Calculator' : 'Landlord & Client Build Companion'}

FORMAT:
- Tweet 1: Hook (the topic sentence above, ≤ 240 chars). End with "🧵"
- Tweet 2: The core problem (1–3 sentences, plain English, no jargon)
- Tweet 3: The solution / what DakiyBuilds does about it (1–3 sentences)
- Tweet 4: CTA — "Free at ${url} — no sign-up." + 2–3 relevant hashtags

TONE: Punchy, honest, zero fluff. No hype. Speaks to prospective landlords and homeowners.
Do NOT mention contractors, ERP, demos, or sandboxes.`
  }

  return `Generate a single tweet for DakiyBuilds (≤ 280 chars including URL).

HOOK: "${hook}"
URL: ${url}
HASHTAGS: 1–2 max (e.g. #Landlord #DakiyBuilds)

TONE: Punchy, plain-English, practical. Zero hype. Speaks to prospective landlords and homeowners.
Do NOT mention contractors, ERP, demos, or sandboxes.`
}

// Convenience: get all three platform prompts for a given pillar
export function buildAllPrompts(pillar = PILLAR.COMPANION) {
  return {
    instagram: buildInstagramPrompt({ pillar }),
    linkedin: buildLinkedInPrompt({ pillar }),
    x_single: buildXPrompt({ pillar, format: 'single' }),
    x_thread: buildXPrompt({ pillar, format: 'thread' }),
  }
}

export default buildAllPrompts

// ─────────────────────────────────────────────
// LEGACY SHIMS — keep runSocialPostCycle.js building
// These map the old API surface to the new two-pillar model.
// ─────────────────────────────────────────────

export const THEMES = ['companion', 'free_calculator']

export const THEME_STYLES = {
  companion: 'blueprint',
  free_calculator: 'bold',
}

// Zod-compatible schema stub — runSocialPostCycle passes this to generateContent.
// The actual Gemini response shape hasn't changed; we just ensure the export exists.
export const socialPostResponseSchema = {
  type: 'object',
  properties: {
    imageHeadline: { type: 'string' },
    imageSubtext: { type: 'string' },
    instagramCaption: { type: 'string' },
    linkedinCaption: { type: 'string' },
    twitterCaption: { type: 'string' },
    facebookCaption: { type: 'string' },
  },
  required: ['imageHeadline', 'instagramCaption', 'linkedinCaption', 'twitterCaption'],
}

// Legacy async function used by runSocialPostCycle
// Maps old theme names to the new pillar-based prompts
export async function buildSocialPrompt(theme) {
  const pillar = theme === 'free_calculator' ? PILLAR.CALCULATOR : PILLAR.COMPANION
  const hook = getHook(pillar)
  const url = pillar === PILLAR.CALCULATOR ? 'https://dakiybuilds.online' : 'https://dakiybuilds.app'

  const prompt = `You are a social media content generator for DakiyBuilds.
Generate a JSON object with the following fields:
- imageHeadline (string, ≤ 12 words): Bold visual headline for the post card
- imageSubtext (string, ≤ 20 words): Short supporting line under headline
- instagramCaption (string, 150–220 words): Instagram post caption ending with the CTA URL and 5–8 hashtags
- linkedinCaption (string, 180–250 words): LinkedIn post, founder-led tone
- twitterCaption (string, ≤ 275 chars including URL): Twitter/X post
- facebookCaption (string, 100–180 words): Facebook post

HOOK TO USE: "${hook}"
CTA URL: ${url}
PILLAR: ${pillar === PILLAR.CALCULATOR ? 'Free Structural Engineering Calculator' : 'Landlord & Client Build Companion App'}
AUDIENCE: Prospective landlords, homeowners, building clients in Africa. NOT contractors or construction managers.
TONE: Practical, honest, founder-led. No hype. No construction trivia. No ERP/demo/sandbox references.`

  return prompt
}
