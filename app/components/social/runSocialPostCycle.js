import { ImageResponse } from 'next/og'
import { createElement } from 'react'
import { generateContent } from '@/app/components/ai/geminiClient'
import {
  THEMES,
  THEME_STYLES,
  buildSocialPrompt,
  extractUniqueCycles,
  pickFreshAngle,
  socialPostResponseSchema,
  tokenizeNormalized,
} from '@/app/components/social/buildSocialPrompt'
import { getBufferChannels, createBufferPost } from '@/app/components/social/bufferClient'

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

function renderBlueprintCard(headline, subtext) {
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
        'DakiyX Marketplace: dakiybuilds.online'
      )
    ),
    { width: 1080, height: 1080 }
  )
}

function renderBoldCard(headline, subtext) {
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
        { style: { fontSize: 22, letterSpacing: 3, textTransform: 'uppercase', color: PALETTE.ink, marginTop: 56, display: 'flex' } },
        'dakiyBuilds · DakiyX Marketplace: dakiybuilds.online'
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
      createElement(
        'div',
        { style: { marginTop: 56, fontSize: 22, letterSpacing: 2, textTransform: 'uppercase', color: PALETTE.steel, display: 'flex' } },
        'dakiyBuilds · DakiyX Marketplace: dakiybuilds.online'
      )
    ),
    { width: 1080, height: 1080 }
  )
}

function renderStatCard(headline, subtext) {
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
        'Site Reality Check'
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
      createElement(
        'div',
        { style: { marginTop: 60, fontSize: 22, letterSpacing: 2, textTransform: 'uppercase', color: PALETTE.safety, display: 'flex' } },
        'dakiyBuilds · DakiyX Marketplace: dakiybuilds.online'
      )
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

function renderCardImage(headline, subtext, style) {
  const render = STYLE_RENDERERS[style] || renderBlueprintCard
  return render(headline, subtext)
}

function selectNextTheme(uniqueCycles) {
  const lastPostedAt = Object.fromEntries(THEMES.map((t) => [t, 0]))
  for (const cycle of uniqueCycles) {
    if (cycle.theme && lastPostedAt[cycle.theme] === 0 && cycle.created_at) {
      lastPostedAt[cycle.theme] = new Date(cycle.created_at).getTime()
    }
  }

  // Exclude the last 3 cycles' themes so multiple daily posts never cluster on the same theme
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

// Evaluates candidate content against the last 30 unique cycles across platforms.
// Returns { score, reason } where reason is non-null if overlap exceeds safety thresholds.
function evaluateSimilarity(content, uniqueCycles) {
  const candidateBody = content.linkedinCaption || content.instagramCaption || content.twitterCaption || ''
  const candidateOpenTokens = tokenizeNormalized(getOpeningSentence(candidateBody))
  const candidateTwitterOpenTokens = tokenizeNormalized(getOpeningSentence(content.twitterCaption || ''))
  const candidateBodyTokens = tokenizeNormalized(candidateBody)
  const candidateBigrams = toBigrams(candidateBodyTokens)
  const candidateHeadlineTokens = tokenizeNormalized(content.imageHeadline || '')

  let highestScore = 0
  let flagReason = null

  for (const past of uniqueCycles.slice(0, 30)) {
    const pastBody =
      past.captionsByPlatform.linkedin ||
      past.captionsByPlatform.instagram ||
      past.captionsByPlatform.twitter ||
      past.caption ||
      ''
    const pastOpenTokens = tokenizeNormalized(getOpeningSentence(pastBody))
    const pastTwitterOpenTokens = tokenizeNormalized(getOpeningSentence(past.captionsByPlatform.twitter || pastBody))
    const pastBodyTokens = tokenizeNormalized(pastBody)
    const pastBigrams = toBigrams(pastBodyTokens)

    const openSim = jaccardSimilarity(candidateOpenTokens, pastOpenTokens)
    const twOpenSim = jaccardSimilarity(candidateTwitterOpenTokens, pastTwitterOpenTokens)
    const headlineSim = jaccardSimilarity(candidateHeadlineTokens, pastOpenTokens)
    const wordSim = jaccardSimilarity(candidateBodyTokens, pastBodyTokens)
    const bigramSim = jaccardSimilarity(candidateBigrams, pastBigrams)

    const maxHere = Math.max(openSim, twOpenSim, headlineSim, wordSim, bigramSim)
    if (maxHere > highestScore) highestScore = maxHere

    if (!flagReason) {
      if (candidateOpenTokens.length >= 3 && openSim >= 0.6) {
        flagReason = `Opening hook overlaps (${Math.round(openSim * 100)}%) with recent ${past.theme} post`
      } else if (candidateTwitterOpenTokens.length >= 3 && twOpenSim >= 0.65) {
        flagReason = `Twitter hook overlaps (${Math.round(twOpenSim * 100)}%) with recent ${past.theme} post`
      } else if (candidateHeadlineTokens.length >= 3 && headlineSim >= 0.6) {
        flagReason = `Card headline overlaps (${Math.round(headlineSim * 100)}%) with recent ${past.theme} opening`
      } else if (wordSim >= 0.42 || bigramSim >= 0.25) {
        flagReason = `Body overlaps (${Math.round(wordSim * 100)}% words / ${Math.round(bigramSim * 100)}% phrases) with recent ${past.theme} post`
      }
    }
  }

  return { score: highestScore, reason: flagReason }
}

function fitTwitterCaption(caption, targetUrl) {
  const mpSuffix = `Hire pros or bid builds on DakiyX: ${targetUrl || 'https://dakiybuilds.online'}`.trim()
  if (!caption) {
    return `Stop managing builds across scattered chats and spreadsheets. Book a DakiyBuilds walkthrough.\n\n${mpSuffix}`
  }
  if (caption.length <= 280) {
    return caption
  }
  if (targetUrl && caption.includes(targetUrl)) {
    const textBefore = caption.replace(targetUrl, '').trim()
    const maxTextLen = Math.max(40, 275 - targetUrl.length)
    return `${textBefore.slice(0, maxTextLen).trim()}...\n${targetUrl}`
  }
  const maxBodyLen = Math.max(40, 274 - mpSuffix.length)
  return `${caption.slice(0, maxBodyLen).trim()}...\n${mpSuffix}`
}

// supabaseClient must be a service-role client (writes across social_posts and public storage bucket).
export async function runSocialPostCycle(supabaseClient) {
  const { data: recentPosts, error: recentErr } = await supabaseClient
    .from('social_posts')
    .select('platform, theme, caption, image_url, created_at')
    .eq('status', 'posted')
    .order('created_at', { ascending: false })
    .limit(120)

  if (recentErr) {
    console.warn('[social_posts] Failed to read recent history:', recentErr.message)
  }

  const posts = recentPosts || []
  const uniqueCycles = extractUniqueCycles(posts)
  const theme = selectNextTheme(uniqueCycles)

  let bestCandidate = null
  let bestScore = Infinity
  let rejectedDraft = null
  let rejectionReason = null
  const triedAngleKeys = []

  // Generate up to 3 attempts, stopping as soon as a fresh unique draft passes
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

    const { score, reason } = evaluateSimilarity(draft, uniqueCycles)
    if (score < bestScore) {
      bestScore = score
      bestCandidate = draft
    }

    if (!reason) {
      bestCandidate = draft
      break
    }

    console.warn(`[social] Attempt ${attempt + 1} (${theme}/${angle.key}) flagged: ${reason}`)
    rejectedDraft = draft
    rejectionReason = reason
  }

  const content = bestCandidate

  const image = renderCardImage(content.imageHeadline, content.imageSubtext, THEME_STYLES[theme])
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
      const targetUrl = 'https://dakiybuilds.online/?utm_source=twitter&utm_medium=social&utm_campaign=daily_post'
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
