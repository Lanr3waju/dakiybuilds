import { ImageResponse } from 'next/og'
import { createElement } from 'react'
import { generateContent } from '@/app/components/ai/geminiClient'
import {
  THEMES,
  buildSocialPrompt,
  socialPostResponseSchema,
} from '@/app/components/social/buildSocialPrompt'
import { getBufferChannels, createBufferPost } from '@/app/components/social/bufferClient'

// Renders a simple on-brand "quote card" - deliberately NOT an
// AI-generated image. A deterministic, always-on-brand graphic
// (same palette/type as the rest of the marketing site) carries far
// less risk than an unreviewed AI image going out on a real public
// account every day. Uses React.createElement rather than JSX so
// this stays a plain .js file with no bundler ambiguity.
function renderCardImage(headline, subtext) {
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
          backgroundColor: '#0E1420',
          backgroundImage:
            'linear-gradient(#2A3648 1px, transparent 1px), linear-gradient(90deg, #2A3648 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        },
      },
      createElement(
        'div',
        {
          style: {
            fontSize: 28,
            letterSpacing: 4,
            textTransform: 'uppercase',
            color: '#4FC3E0',
            marginBottom: 24,
            display: 'flex',
          },
        },
        'dakiyBuilds'
      ),
      createElement(
        'div',
        {
          style: {
            fontSize: 72,
            fontWeight: 900,
            textTransform: 'uppercase',
            lineHeight: 1.1,
            color: '#EDEAE3',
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
              style: {
                fontSize: 32,
                color: '#5B6B7F',
                marginTop: 28,
                display: 'flex',
                maxWidth: '780px',
              },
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
            color: '#FF6A13',
            marginTop: 60,
            display: 'flex',
          },
        },
        'Now taking on early access partners'
      )
    ),
    { width: 1080, height: 1080 }
  )
}

// supabaseClient must be a service-role client (this writes across
// the social_posts table and a public storage bucket with no
// per-user RLS angle) - both callers (the cron route, and the manual
// trigger action) construct one and pass it in, rather than this
// function creating its own, so each caller's auth context stays
// explicit at the call site.
export async function runSocialPostCycle(supabaseClient) {
  const { data: recentPosts } = await supabaseClient
    .from('social_posts')
    .select('platform, theme, caption, created_at')
    .eq('status', 'posted')
    .order('created_at', { ascending: false })
    .limit(12)

  const themeCounts = Object.fromEntries(THEMES.map((t) => [t, 0]))
  const posts = recentPosts || []
  posts.forEach((p) => {
    if (themeCounts[p.theme] !== undefined) themeCounts[p.theme]++
  })
  const theme = THEMES.reduce((least, t) => (themeCounts[t] < themeCounts[least] ? t : least))

  const prompt = await buildSocialPrompt(theme, recentPosts || [])
  const content = await generateContent({ prompt, responseSchema: socialPostResponseSchema })

  const image = renderCardImage(content.imageHeadline, content.imageSubtext)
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
  ]) {
    if (!channel) {
      results.push({ platform, status: 'skipped', reason: 'No channel connected' })
      continue
    }

    const caption = platform === 'instagram' ? content.instagramCaption : content.linkedinCaption

    try {
      const post = await createBufferPost({
        channelId: channel.id,
        service: platform,
        text: caption,
        imageUrl,
      })
      await supabaseClient.from('social_posts').insert({
        platform,
        theme,
        caption,
        image_url: imageUrl,
        buffer_post_id: post.id,
        status: 'posted',
      })
      results.push({ platform, status: 'posted', bufferPostId: post.id })
    } catch (err) {
      await supabaseClient.from('social_posts').insert({
        platform,
        theme,
        caption,
        image_url: imageUrl,
        status: 'failed',
        error_message: err.message,
      })
      results.push({ platform, status: 'failed', error: err.message })
    }
  }

  return { theme, imageUrl, results }
}
