import { ImageResponse } from 'next/og'
import { createElement } from 'react'
import { generateContent } from '@/app/components/ai/geminiClient'
import {
  THEMES,
  CALCULATOR_THEMES,
  THEME_STYLES,
  buildSocialPrompt,
  extractUniqueCycles,
  pickFreshAngle,
  socialPostResponseSchema,
  tokenizeNormalized,
} from '@/app/components/social/buildSocialPrompt'
import { getBufferChannels, createBufferPost } from '@/app/components/social/bufferClient'

// Four distinct, deterministic visual styles - NOT AI-generated
// images (Gemini's image-gen model has no free tier). Each theme
// maps to whichever style fits it best (see THEME_STYLES in
// buildSocialPrompt.js), so 3-4 daily posts look distinct in the feed.
const PALETTE = {
  ink: '#0E1420',
  panel: '#161E2E',
  line: '#2A3648',
  concrete: '#EDEAE3',
  steel: '#5B6B7F',
  safety: '#FF6A13',
  chalk: '#4FC3E0',
}

function wordmark(color) {
  return createElement(
    'div',
    {
      style: {
        fontSize: 28,
        letterSpacing: 4,
        textTransform: 'uppercase',
        color,
        display: 'flex',
      },
    },
    'dakiyBuilds'
  )
}

function renderBlueprintCard(headline, subtext, footerText) {
  return new ImageResponse(
    createElement(
      'div',
      {
        style: {
          width: '1080px',
          height: '1080px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '90px',
          backgroundColor: PALETTE.ink,
          backgroundImage: `linear-gradient(${PALETTE.line} 1px, transparent 1px), linear-gradient(90deg, ${PALETTE.line} 1px, transparent 1px)`,
          backgroundSize: '48px 48px',
        },
      },
      createElement('div', { style: { marginBottom: 24, display: 'flex' } }, wordmark(PALETTE.chalk)),
      createElement(
        'div',
        {
          style: {
            fontSize: 72,
            fontWeight: 900,
            textTransform: 'uppercase',
            lineHeight: 1.1,
            color: PALETTE.concrete,
            display: 'flex',
            maxWidth: '820px',
          },
        },
        headline
      ),
      subtext
        ? createElement(
            'div',
            {
              style: { fontSize: 32, color: PALETTE.steel, marginTop: 28, display: 'flex', maxWidth: '780px' },
            },
            subtext
          )
        : null,
      createElement(
        'div',
        {
          style: {
            fontSize: 24,
            letterSpacing: 3,
            textTransform: 'uppercase',
            color: PALETTE.safety,
            marginTop: 60,
            display: 'flex',
          },
        },
        footerText
      )
    ),
    { width: 1080, height: 1080 }
  )
}

function renderBoldCard(headline, subtext, footerText) {
  return new ImageResponse(
    createElement(
      'div',
      {
        style: {
          width: '1080px',
          height: '1080px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '100px',
          backgroundColor: PALETTE.safety,
        },
      },
      createElement(
        'div',
        {
          style: {
            fontSize: 80,
            fontWeight: 900,
            textTransform: 'uppercase',
            lineHeight: 1.05,
            color: PALETTE.ink,
            display: 'flex',
            maxWidth: '860px',
          },
        },
        headline
      ),
      subtext
        ? createElement(
            'div',
            {
              style: { fontSize: 34, color: PALETTE.ink, opacity: 0.85, marginTop: 32, display: 'flex', maxWidth: '760px' },
            },
            subtext
          )
        : null,
      createElement(
        'div',
        { style: { fontSize: 24, letterSpacing: 4, textTransform: 'uppercase', color: PALETTE.ink, marginTop: 56, display: 'flex' } },
        footerText
      )
    ),
    { width: 1080, height: 1080 }
  )
}

function renderQuoteCard(headline, subtext) {
  return new ImageResponse(
    createElement(
      'div',
      {
        style: {
          width: '1080px',
          height: '1080px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '110px',
          backgroundColor: PALETTE.panel,
        },
      },
      createElement(
        'div',
        { style: { fontSize: 160, lineHeight: 1, color: PALETTE.line, display: 'flex', marginBottom: '-20px' } },
        '\u201C'
      ),
      createElement(
        'div',
        {
          style: {
            fontSize: 58,
            fontWeight: 700,
            lineHeight: 1.25,
            color: PALETTE.concrete,
            display: 'flex',
            maxWidth: '800px',
          },
        },
        headline
      ),
      subtext
        ? createElement(
            'div',
            { style: { fontSize: 30, color: PALETTE.chalk, marginTop: 32, display: 'flex', maxWidth: '700px' } },
            subtext
          )
        : null,
      createElement('div', { style: { marginTop: 56, display: 'flex' } }, wordmark(PALETTE.steel))
    ),
    { width: 1080, height: 1080 }
  )
}

function renderStatCard(headline, subtext, _footerText, eyebrowText) {
  return new ImageResponse(
    createElement(
      'div',
      {
        style: {
          width: '1080px',
          height: '1080px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '100px',
          backgroundColor: PALETTE.ink,
          position: 'relative',
        },
      },
      createElement('div', {
        style: {
          position: 'absolute',
          top: '-180px',
          right: '-180px',
          width: '520px',
          height: '520px',
          borderRadius: '260px',
          backgroundColor: PALETTE.chalk,
          opacity: 0.14,
          display: 'flex',
        },
      }),
      createElement(
        'div',
        { style: { fontSize: 26, letterSpacing: 4, textTransform: 'uppercase', color: PALETTE.chalk, marginBottom: 20, display: 'flex' } },
        eyebrowText || 'Site Reality Check'
      ),
      createElement(
        'div',
        {
          style: {
            fontSize: 68,
            fontWeight: 900,
            lineHeight: 1.15,
            color: PALETTE.concrete,
            display: 'flex',
            maxWidth: '840px',
          },
        },
        headline
      ),
      subtext
        ? createElement(
            'div',
            { style: { fontSize: 32, color: PALETTE.steel, marginTop: 28, display: 'flex', maxWidth: '780px' } },
            subtext
          )
        : null,
      createElement('div', { style: { marginTop: 60, display: 'flex' } }, wordmark(PALETTE.safety))
    ),
    { width: 1080, height: 1080 }
  )
}

const STYLE_RENDERERS = {
  blueprint: renderBlueprintCard,
  bold: renderBoldCard,
  quote: renderQuoteCard,
  stat: renderStatCard,
}

function renderCardImage(headline, subtext, style, theme) {
  const isCalc = CALCULATOR_THEMES.has(theme)
  const footerText = isCalc
    ? 'Free Calculators: dakiybuilds.online'
    : 'Free Build Companion: dakiybuilds.app'
  const eyebrowText = isCalc
    ? 'Check Your Numbers'
    : theme === 'site_inspection_red_flags'
      ? 'Site Inspection Check'
      : 'Client Protection'
  const render = STYLE_RENDERERS[style] || renderBlueprintCard
  return render(headline, subtext, footerText, eyebrowText)
}

// Picks the least-recently-used theme while guaranteeing we do not repeat
// any of the last 3 unique cycles' themes on the same day.
function selectNextTheme(uniqueCycles) {
  const lastPostedAt = Object.fromEntries(THEMES.map((t) => [t, 0]))
  for (const cycle of uniqueCycles) {
    if (cycle.theme && lastPostedAt[cycle.theme] === 0 && cycle.created_at) {
      lastPostedAt[cycle.theme] = new Date(cycle.created_at).getTime()
    }
  }

  const recentThreeThemes = new Set(
    uniqueCycles.slice(0, 3).map((c) => c.theme).filter(Boolean)
  )
  const eligibleThemes = THEMES.filter((t) => !recentThreeThemes.has(t))
  const pool = eligibleThemes.length > 0 ? eligibleThemes : THEMES

  const minTime = Math.min(...pool.map((t) => lastPostedAt[t]))
  const candidateThemes = pool.filter((t) => lastPostedAt[t] === minTime)
  return candidateThemes[Math.floor(Math.random() * candidateThemes.length)]
}

function jaccardSimilarity(tokensA, tokensB) {
  if (!tokensA.length || !tokensB.length) return 0
  const setA = new Set(tokensA)
  const setB = new Set(tokensB)
  let intersection = 0
  for (const t of setA) {
    if (setB.has(t)) intersection++
  }
  const union = setA.size + setB.size - intersection
  return union > 0 ? intersection / union : 0
}

function toBigrams(tokens) {
  const out = []
  for (let i = 0; i < tokens.length - 1; i++) {
    out.push(`${tokens[i]}_${tokens[i + 1]}`)
  }
  return out
}

function getOpeningSentence(text = '') {
  return text.split(/[.!?\n]/)[0]?.trim() || text.slice(0, 100)
}

// Programmatic duplicate/near-duplicate check against recent cycles
function findSimilarRecentPost(content, uniqueCycles) {
  const candidateBody = content.linkedinCaption || content.instagramCaption || content.twitterCaption || ''
  const candidateOpenTokens = tokenizeNormalized(getOpeningSentence(candidateBody))
  const candidateBodyTokens = tokenizeNormalized(candidateBody)
  const candidateBigrams = toBigrams(candidateBodyTokens)
  const candidateHeadlineTokens = tokenizeNormalized(content.imageHeadline || '')

  for (const past of uniqueCycles.slice(0, 30)) {
    const pastBody =
      past.captionsByPlatform.linkedin ||
      past.captionsByPlatform.instagram ||
      past.captionsByPlatform.twitter ||
      past.caption ||
      ''
    const pastOpenTokens = tokenizeNormalized(getOpeningSentence(pastBody))
    const pastBodyTokens = tokenizeNormalized(pastBody)
    const pastBigrams = toBigrams(pastBodyTokens)

    const openSim = jaccardSimilarity(candidateOpenTokens, pastOpenTokens)
    if (candidateOpenTokens.length >= 3 && openSim >= 0.65) {
      return `Opening hook too similar (${Math.round(openSim * 100)}%) to recent ${past.theme} post`
    }

    const headlineSim = jaccardSimilarity(candidateHeadlineTokens, pastOpenTokens)
    if (candidateHeadlineTokens.length >= 3 && headlineSim >= 0.65) {
      return `Headline overlaps heavily (${Math.round(headlineSim * 100)}%) with recent ${past.theme} opening`
    }

    const wordSim = jaccardSimilarity(candidateBodyTokens, pastBodyTokens)
    const bigramSim = jaccardSimilarity(candidateBigrams, pastBigrams)
    if (wordSim >= 0.45 || bigramSim >= 0.28) {
      return `Body content overlaps (${Math.round(wordSim * 100)}% words / ${Math.round(bigramSim * 100)}% phrases) with recent ${past.theme} post`
    }
  }
  return null
}

function fitTwitterCaption(caption, targetUrl) {
  if (!caption) {
    return `Plan construction stages, lock milestones to verified site work, and protect your budget free.\n\n${targetUrl || ''}`.trim()
  }
  if (caption.length <= 280) {
    return caption
  }
  if (targetUrl && caption.includes(targetUrl)) {
    const textBefore = caption.replace(targetUrl, '').trim()
    const maxTextLen = Math.max(40, 275 - targetUrl.length)
    return `${textBefore.slice(0, maxTextLen).trim()}...\n${targetUrl}`
  }
  return caption.slice(0, 277) + '...'
}

// supabaseClient must be a service-role client (writes across social_posts and public storage bucket).
export async function runSocialPostCycle(supabaseClient) {
  // Fetch up to 120 rows (~30 unique multi-platform cycles) so 3-4 daily runs retain multi-day memory
  const { data: recentPosts } = await supabaseClient
    .from('social_posts')
    .select('platform, theme, caption, image_url, created_at')
    .eq('status', 'posted')
    .order('created_at', { ascending: false })
    .limit(120)

  const posts = recentPosts || []
  const uniqueCycles = extractUniqueCycles(posts)
  const theme = selectNextTheme(uniqueCycles)

  let content = null
  let rejectedDraft = null
  let rejectionReason = null
  const triedAngleKeys = []

  // Generate with up to 3 attempts if similarity guard flags repetition
  for (let attempt = 0; attempt < 3; attempt++) {
    const angle = pickFreshAngle(theme, uniqueCycles, triedAngleKeys)
    triedAngleKeys.push(angle.key)
    const prompt = await buildSocialPrompt(theme, posts, {
      angle,
      rejectedDraft,
      rejectionReason,
    })

    const draft = await generateContent({
      prompt,
      responseSchema: socialPostResponseSchema,
      temperature: attempt === 0 ? 0.9 : 0.98,
    })

    const similarityReason = findSimilarRecentPost(draft, uniqueCycles)
    if (!similarityReason) {
      content = draft
      break
    }

    console.warn(`[social] Attempt ${attempt + 1} (${theme}/${angle.key}) flagged as repetitive: ${similarityReason}`)
    rejectedDraft = draft
    rejectionReason = similarityReason
    content = draft // keep as final fallback only if all 3 attempts somehow trigger
  }

  const image = renderCardImage(content.imageHeadline, content.imageSubtext, THEME_STYLES[theme], theme)
  const imageBuffer = await image.arrayBuffer()
  const imagePath = `${Date.now()}-${theme}.png`

  const { error: uploadError } = await supabaseClient.storage
    .from('social-media-assets')
    .upload(imagePath, imageBuffer, { contentType: 'image/png' })
  if (uploadError) throw new Error(`Image upload failed: ${uploadError.message}`)

  const {
    data: { publicUrl: imageUrl },
  } = supabaseClient.storage.from('social-media-assets').getPublicUrl(imagePath)

  const channels = await getBufferChannels()
  const results = []
  const isCalcTheme = CALCULATOR_THEMES.has(theme)

  for (const [platform, channel] of [
    ['instagram', channels.instagram],
    ['linkedin', channels.linkedin],
    ['facebook', channels.facebook],
    ['twitter', channels.twitter],
  ]) {
    if (!channel) {
      results.push({ platform, status: 'skipped', reason: 'No channel connected' })
      continue
    }

    let caption =
      platform === 'instagram'
        ? content.instagramCaption
        : platform === 'facebook'
          ? (content.facebookCaption || content.instagramCaption)
          : platform === 'twitter'
            ? (content.twitterCaption || content.linkedinCaption)
            : content.linkedinCaption

    if (platform === 'twitter') {
      const targetUrl = isCalcTheme
        ? 'https://dakiybuilds.online/?utm_source=twitter&utm_medium=social&utm_campaign=daily_post'
        : 'https://dakiybuilds.app/?utm_source=twitter&utm_medium=social&utm_campaign=daily_post'
      caption = fitTwitterCaption(caption, targetUrl)
    }

    try {
      const post = await createBufferPost({
        channelId: channel.id,
        service: platform,
        text: caption,
        imageUrl,
      })
      const { error: insertErr } = await supabaseClient.from('social_posts').insert({
        platform,
        theme,
        caption,
        image_url: imageUrl,
        buffer_post_id: post.id,
        status: 'posted',
      })
      if (insertErr) {
        console.warn(`[social_posts] Failed to record posted row for ${platform}:`, insertErr.message)
      }
      results.push({ platform, status: 'posted', bufferPostId: post.id })
    } catch (err) {
      const { error: insertErr } = await supabaseClient.from('social_posts').insert({
        platform,
        theme,
        caption,
        image_url: imageUrl,
        status: 'failed',
        error_message: err.message,
      })
      if (insertErr) {
        console.warn(`[social_posts] Failed to record failed row for ${platform}:`, insertErr.message)
      }
      results.push({ platform, status: 'failed', error: err.message })
    }
  }

  return { theme, imageUrl, results }
}
