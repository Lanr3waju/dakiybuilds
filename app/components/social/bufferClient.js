'use server'

// Verified against developers.buffer.com as of Aug 2026 - a single
// GraphQL endpoint, personal API key as a Bearer token. If Buffer's
// schema changes and this starts failing, check
// https://developers.buffer.com/examples/ for the current shape
// (Get Organizations, Get Channels, Create Image Post).
const BUFFER_API_URL = 'https://api.buffer.com'

async function bufferRequest(query, variables) {
  const apiKey = process.env.BUFFER_API_KEY
  if (!apiKey) {
    throw new Error('BUFFER_API_KEY is not set.')
  }

  const response = await fetch(BUFFER_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ query, variables }),
    cache: 'no-store',
  })

  const json = await response.json()
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join('; '))
  }
  return json.data
}

// Resolves the Instagram and LinkedIn channel IDs for the account
// tied to BUFFER_API_KEY, by service name - avoids needing you to
// hunt down and hardcode channel IDs by hand. Returns null for a
// platform that isn't connected in Buffer yet, so the caller can
// skip it instead of crashing the whole run.
export async function getBufferChannels() {
  const orgData = await bufferRequest(`
    query GetOrganizations {
      account {
        organizations {
          id
          name
        }
      }
    }
  `)

  const organizationId = orgData?.account?.organizations?.[0]?.id
  if (!organizationId) {
    throw new Error('No Buffer organization found for this API key.')
  }

  const channelData = await bufferRequest(
    `
    query GetChannels($organizationId: OrganizationId!) {
      channels(input: { organizationId: $organizationId }) {
        id
        service
        displayName
      }
    }
  `,
    { organizationId }
  )

  const channels = channelData?.channels || []

  let twitterChannel =
    channels.find((c) => {
      const s = c.service?.toLowerCase()
      return s === 'twitter' || s === 'x'
    }) || null

  // If Twitter wasn't in the organization's channel list, look it up directly by ID
  if (!twitterChannel) {
    const knownTwitterId = process.env.BUFFER_TWITTER_CHANNEL_ID || '6aff7487ece6dfde5f269cbe'
    try {
      const direct = await bufferRequest(`
        query GetDirectTwitterChannel {
          channel(input: { id: "${knownTwitterId}" }) {
            id
            service
            displayName
          }
        }
      `)
      if (direct?.channel) {
        twitterChannel = direct.channel
      }
    } catch (err) {
      console.warn('[getBufferChannels] Direct twitter channel lookup failed:', err.message)
    }
  }

  return {
    instagram: channels.find((c) => c.service?.toLowerCase() === 'instagram') || null,
    linkedin: channels.find((c) => c.service?.toLowerCase() === 'linkedin') || null,
    facebook: channels.find((c) => c.service?.toLowerCase() === 'facebook') || null,
    twitter: twitterChannel,
  }
}

// imageUrl is optional (LinkedIn posts fine without one) but should
// always be passed for Instagram - Instagram's platform rules
// generally require a feed post to carry media.
//
// service is needed (not just channelId) because Instagram posts
// specifically require a `metadata.instagram.type` - Buffer's error
// for a missing one is "Instagram posts require a type (post, story,
// or reel)". Per Buffer's schema (InstagramPostMetadataInput),
// shouldShareToFeed is also required once type is set - true here
// since these are meant to land in the main feed, not just stories.
// LinkedIn has no equivalent requirement, so this is only added when
// posting to Instagram.
//
// Uses customScheduled with a near-immediate dueAt rather than
// addToQueue - addToQueue relies on the channel having its own
// configured posting-time schedule in Buffer, which a freshly
// connected channel may not have set up, and would otherwise leave
// posts sitting unpublished indefinitely. A fixed few-minutes-out
// dueAt is predictable regardless of queue configuration.
export async function createBufferPost({ channelId, service, text, imageUrl }) {
  const dueAt = new Date(Date.now() + 5 * 60 * 1000).toISOString()

  const data = await bufferRequest(
    `
    mutation CreatePost($input: CreatePostInput!) {
      createPost(input: $input) {
        ... on PostActionSuccess {
          post { id text }
        }
        ... on MutationError {
          message
        }
      }
    }
  `,
    {
      input: {
        text,
        channelId,
        schedulingType: 'automatic',
        mode: 'customScheduled',
        dueAt,
        ...(imageUrl && { assets: [{ image: { url: imageUrl } }] }),
        ...(service?.toLowerCase() === 'instagram' && {
          metadata: { instagram: { type: 'post', shouldShareToFeed: true } },
        }),
      },
    }
  )

  const result = data?.createPost
  if (result?.message) {
    throw new Error(result.message)
  }
  if (!result?.post?.id) {
    throw new Error('Buffer did not return a created post.')
  }
  return result.post
}
