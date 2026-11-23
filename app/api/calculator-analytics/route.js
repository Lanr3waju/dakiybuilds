import { createClient } from '../../components/utils/supabase/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

function parseReferrer(rawReferrer, details = {}) {
  const utmSource = (details?.utm_source || '').toLowerCase().trim()
  const utmMedium = (details?.utm_medium || '').toLowerCase().trim()
  const refParam = (details?.ref || '').toLowerCase().trim()
  const docRef = (details?.documentReferrer || rawReferrer || '').toLowerCase().trim()

  // 1. UTM source overrides
  if (utmSource) {
    if (utmSource.includes('google')) return { source: 'Google Search', channel: 'Search Engines', host: 'google.com' }
    if (utmSource.includes('linkedin')) return { source: 'LinkedIn', channel: 'Social Media', host: 'linkedin.com' }
    if (utmSource.includes('twitter') || utmSource.includes('x.com')) return { source: 'X / Twitter', channel: 'Social Media', host: 'x.com' }
    if (utmSource.includes('facebook') || utmSource.includes('fb')) return { source: 'Facebook', channel: 'Social Media', host: 'facebook.com' }
    if (utmSource.includes('instagram')) return { source: 'Instagram', channel: 'Social Media', host: 'instagram.com' }
    if (utmSource.includes('reddit')) return { source: 'Reddit', channel: 'Social Media', host: 'reddit.com' }
    if (utmSource.includes('dakiybuilds.com') || utmSource.includes('marketing')) return { source: 'dakiybuilds.com', channel: 'dakiyBuilds Ecosystem', host: 'dakiybuilds.com' }
    if (utmSource.includes('dakiybuilds.app')) return { source: 'dakiybuilds.app', channel: 'dakiyBuilds Ecosystem', host: 'dakiybuilds.app' }
    return { source: utmSource, channel: utmMedium ? `Campaign (${utmMedium})` : 'Social & Campaigns', host: utmSource }
  }

  if (refParam) {
    if (refParam.includes('dakiybuilds.com')) return { source: 'dakiybuilds.com', channel: 'dakiyBuilds Ecosystem', host: 'dakiybuilds.com' }
    if (refParam.includes('linkedin')) return { source: 'LinkedIn', channel: 'Social Media', host: 'linkedin.com' }
  }

  // 2. Direct or unknown
  if (!docRef || docRef === 'unknown' || docRef === 'direct') {
    return { source: 'Direct / Bookmarks', channel: 'Direct Traffic', host: 'direct' }
  }

  try {
    let hostname = ''
    if (docRef.startsWith('http://') || docRef.startsWith('https://')) {
      hostname = new URL(docRef).hostname.replace(/^www\./, '')
    } else {
      hostname = docRef.split('/')[0].replace(/^www\./, '')
    }

    if (!hostname || hostname.includes('dakiybuilds.online')) {
      return { source: 'Direct / Bookmarks', channel: 'Direct Traffic', host: 'direct' }
    }
    if (hostname.includes('google')) {
      return { source: 'Google Search', channel: 'Search Engines', host: 'google.com' }
    }
    if (hostname.includes('bing')) {
      return { source: 'Bing Search', channel: 'Search Engines', host: 'bing.com' }
    }
    if (hostname.includes('duckduckgo')) {
      return { source: 'DuckDuckGo', channel: 'Search Engines', host: 'duckduckgo.com' }
    }
    if (hostname.includes('yahoo')) {
      return { source: 'Yahoo Search', channel: 'Search Engines', host: 'yahoo.com' }
    }
    if (hostname.includes('linkedin')) {
      return { source: 'LinkedIn', channel: 'Social Media', host: 'linkedin.com' }
    }
    if (hostname.includes('t.co') || hostname.includes('twitter') || hostname.includes('x.com')) {
      return { source: 'X / Twitter', channel: 'Social Media', host: 'x.com' }
    }
    if (hostname.includes('instagram')) {
      return { source: 'Instagram', channel: 'Social Media', host: 'instagram.com' }
    }
    if (hostname.includes('facebook') || hostname.includes('fb.com') || hostname.includes('l.facebook.com')) {
      return { source: 'Facebook', channel: 'Social Media', host: 'facebook.com' }
    }
    if (hostname.includes('reddit')) {
      return { source: 'Reddit', channel: 'Social Media', host: 'reddit.com' }
    }
    if (hostname.includes('youtube')) {
      return { source: 'YouTube', channel: 'Social Media', host: 'youtube.com' }
    }
    if (hostname.includes('dakiybuilds.com')) {
      return { source: 'dakiybuilds.com', channel: 'dakiyBuilds Ecosystem', host: 'dakiybuilds.com' }
    }
    if (hostname.includes('dakiybuilds.app')) {
      return { source: 'dakiybuilds.app', channel: 'dakiyBuilds Ecosystem', host: 'dakiybuilds.app' }
    }

    return { source: hostname, channel: 'Web Referrals', host: hostname }
  } catch {
    return { source: 'Direct / Bookmarks', channel: 'Direct Traffic', host: 'direct' }
  }
}

export async function GET() {
  try {
    const supabase = await createClient()

    // Query recent calculator events for rich live analytics
    const { data: events, error } = await supabase
      .from('calculator_events')
      .select('event_type, calculator_type, unit_system, country, created_at, details, referrer')
      .order('created_at', { ascending: false })
      .limit(3000)

    if (error) {
      console.error('Error fetching calculator analytics:', error.message)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    const totalEvents = events?.length || 0
    let totalArrivals = 0
    let totalCalculations = 0
    let totalExports = 0
    let totalCtaClicks = 0
    let totalDemoSessions = 0
    let totalPollResponses = 0

    const intentCounts = {
      checking_quantities: 0,
      pricing_costs: 0,
      just_exploring: 0,
    }

    const byCalculator = {
      concrete: 0,
      masonry: 0,
      rebar: 0,
      drywall: 0,
      excavation: 0,
      cost: 0,
      demo_sandbox: 0,
    }

    const byUnitSystem = {
      metric: 0,
      imperial: 0,
    }

    const countryCounts = {}
    const referrerCounts = {}
    const channelCounts = {
      'Search Engines': 0,
      'dakiyBuilds Ecosystem': 0,
      'Social Media': 0,
      'Direct Traffic': 0,
      'Web Referrals': 0,
    }
    const campaignCounts = {}

    for (const e of events || []) {
      if (e.event_type === 'page_view') {
        totalArrivals++
      } else if (e.event_type === 'demo_session_started' || e.calculator_type === 'demo_sandbox') {
        totalDemoSessions++
        if (byCalculator.demo_sandbox !== undefined) {
          byCalculator.demo_sandbox++
        }
      } else if (e.event_type === 'calculation') {
        totalCalculations++
        if (e.calculator_type && byCalculator[e.calculator_type] !== undefined) {
          byCalculator[e.calculator_type]++
        }
      } else if (e.event_type === 'export' || e.event_type === 'copy_summary') {
        totalExports++
      } else if (e.event_type === 'cta_click') {
        totalCtaClicks++
      } else if (e.event_type === 'visitor_intent') {
        totalPollResponses++
        const intentKey = e.details?.intent
        if (intentKey && intentCounts[intentKey] !== undefined) {
          intentCounts[intentKey]++
        }
      }

      if (e.unit_system === 'imperial') {
        byUnitSystem.imperial++
      } else {
        byUnitSystem.metric++
      }

      if (e.country && e.country !== 'unknown') {
        countryCounts[e.country] = (countryCounts[e.country] || 0) + 1
      }

      // Parse and aggregate referrer
      const parsedRef = parseReferrer(e.referrer, e.details)
      referrerCounts[parsedRef.source] = (referrerCounts[parsedRef.source] || 0) + 1

      if (channelCounts[parsedRef.channel] !== undefined) {
        channelCounts[parsedRef.channel]++
      } else {
        channelCounts['Web Referrals'] = (channelCounts['Web Referrals'] || 0) + 1
      }

      const campaign = e.details?.utm_campaign
      if (campaign) {
        campaignCounts[campaign] = (campaignCounts[campaign] || 0) + 1
      }
    }

    // If total arrivals was not explicitly logged prior to new version, estimate from baseline events
    const effectiveArrivals = Math.max(totalArrivals, Math.ceil(totalCalculations * 1.25) || totalEvents)

    const topReferrers = Object.entries(referrerCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([source, count]) => {
        const pct = totalEvents > 0 ? Math.round((count / totalEvents) * 100) : 0
        return { source, count, percentage: pct }
      })

    const topChannels = Object.entries(channelCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([channel, count]) => {
        const pct = totalEvents > 0 ? Math.round((count / totalEvents) * 100) : 0
        return { channel, count, percentage: pct }
      })

    const topCampaigns = Object.entries(campaignCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }))

    // Recent activity formatted for the live feed with referrer attribution
    const recentActivity = (events || []).slice(0, 30).map((item) => {
      const refInfo = parseReferrer(item.referrer, item.details)
      return {
        type: item.event_type,
        calculator: item.calculator_type,
        unit: item.unit_system,
        country: item.country || 'Global',
        timestamp: item.created_at,
        summary: item.details?.summary || null,
        referrerSource: refInfo.source,
        referrerChannel: refInfo.channel,
      }
    })

    const topCountries = Object.entries(countryCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([code, count]) => ({ code, count }))

    // Conversion funnel metrics
    const funnel = {
      arrivals: effectiveArrivals,
      calculations: totalCalculations,
      exports: totalExports,
      ctaClicks: totalCtaClicks,
      calcRate: effectiveArrivals > 0 ? Math.min(100, Math.round((totalCalculations / effectiveArrivals) * 100)) : 0,
      exportRate: totalCalculations > 0 ? Math.min(100, Math.round((totalExports / totalCalculations) * 100)) : 0,
      ctaRate: effectiveArrivals > 0 ? Math.min(100, Math.round((totalCtaClicks / effectiveArrivals) * 100)) : 0,
    }

    return NextResponse.json({
      success: true,
      stats: {
        totalEvents,
        totalArrivals: effectiveArrivals,
        totalCalculations,
        totalExports,
        totalCtaClicks,
        totalDemoSessions,
        byCalculator,
        byUnitSystem,
        topCountries,
        topReferrers,
        topChannels,
        topCampaigns,
        intentCounts,
        totalPollResponses,
        funnel,
        recentActivity,
      },
    })
  } catch (err) {
    console.error('Unexpected error in calculator-analytics API:', err)
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 })
  }
}

