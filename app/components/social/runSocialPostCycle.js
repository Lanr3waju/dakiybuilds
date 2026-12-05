import { ImageResponse } from 'next/og'
import { createElement } from 'react'
import { generateContent } from '@/app/components/ai/geminiClient'
import {
  THEMES,
  THEME_STYLES,
  buildSocialPrompt,
  socialPostResponseSchema,
} from '@/app/components/social/buildSocialPrompt'
import { getBufferChannels, createBufferPost } from '@/app/components/social/bufferClient'

// Four distinct, deterministic visual styles - NOT AI-generated
// images (see conversation: Gemini's image-gen model has no free
// tier and needs a separate paid-billing decision). This is the
// lower-risk way to get real day-to-day visual variety instead of
// the same template every time: each theme maps to whichever style
// fits it best (see THEME_STYLES in buildSocialPrompt.js), so the
// account doesn't read as one repeating card design.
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

// The existing look: technical blueprint-grid background. Used for
// straightforwardly product-focused posts.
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
        'Free Calculators: dakiybuilds.online'
      )
    ),
    { width: 1080, height: 1080 }
  )
}

// Solid, high-contrast, minimal - built to stop a scroll. For jokes
// and direct CTAs, where a busy background would fight the line
// instead of landing it.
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
        { style: { fontSize: 24, letterSpacing: 4, textTransform: 'uppercase', color: PALETTE.ink, marginTop: 56, display: 'flex' } },
        'dakiyBuilds'
      )
    ),
    { width: 1080, height: 1080 }
  )
}

// A large decorative quotation mark behind centered text - for
// history/behind-the-scenes posts that read more like a shared
// thought than a product pitch.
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

// A big accent circle behind a short "spotlight" headline - for
// facts, figures, and trivia that deserve to feel like a standalone
// highlight rather than a quote or a pitch.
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
        'Did you know?'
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

function renderCardImage(headline, subtext, style) {
  const render = STYLE_RENDERERS[style] || renderBlueprintCard
  return render(headline, subtext)
}

// supabaseClient must be a service-role client (this writes across
// the social_posts table and a public storage bucket with no
// per-user RLS angle) - both callers (the cron route, and the manual
// trigger action) construct one and pass it in, rather than this
// function creating its own, so each caller's auth context stays
// explicit at the call site.
function fitTwitterCaption(caption, targetUrl) {
  if (!caption) {
    return `Plan your construction stages, verify milestones, and protect your building budget for free with DakiyBuilds.\n\n${targetUrl || ''}`.trim()
  }
  if (caption.length <= 280) {
    return caption
  }
  // If caption is longer than 280 chars, preserve targetUrl cleanly rather than slicing through it
  if (targetUrl && caption.includes(targetUrl)) {
    const textBefore = caption.replace(targetUrl, '').trim()
    const maxTextLen = Math.max(40, 275 - targetUrl.length)
    return `${textBefore.slice(0, maxTextLen).trim()}...\n${targetUrl}`
  }
  return caption.slice(0, 277) + '...'
}

export async function runSocialPostCycle(supabaseClient) {
  // Fetch a wider window of recent posts (up to 60) to accurately evaluate LRU across all themes
  const { data: recentPosts } = await supabaseClient
    .from('social_posts')
    .select('platform, theme, caption, created_at')
    .eq('status', 'posted')
    .order('created_at', { ascending: false })
    .limit(60)

  const posts = recentPosts || []

  // Track the most recent timestamp each theme was posted
  const lastPostedAt = Object.fromEntries(THEMES.map((t) => [t, 0]))
  for (const p of posts) {
    if (p.theme && lastPostedAt[p.theme] === 0 && p.created_at) {
      lastPostedAt[p.theme] = new Date(p.created_at).getTime()
    }
  }

  // Find the minimum timestamp among all themes (0 means never posted in recent history, or oldest)
  const minTime = Math.min(...THEMES.map((t) => lastPostedAt[t]))

  // All themes that share the oldest post date
  const candidateThemes = THEMES.filter((t) => lastPostedAt[t] === minTime)

  // Pick randomly among candidate themes so there is never a static alphabetical tie-break
  const theme = candidateThemes[Math.floor(Math.random() * candidateThemes.length)]

  const prompt = await buildSocialPrompt(theme, posts)
  const content = await generateContent({
    prompt,
    responseSchema: socialPostResponseSchema,
    temperature: 0.85,
  })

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

    // Safeguard: Ensure Twitter / X caption never exceeds 280 characters and never corrupts the link
    if (platform === 'twitter') {
      const targetUrl =
        theme === 'free_calculator'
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
