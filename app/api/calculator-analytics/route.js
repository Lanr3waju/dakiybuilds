import { createClient } from '../../components/utils/supabase/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const supabase = await createClient()

    // Query all calculator events limited to recent 2000 for aggregation
    const { data: events, error } = await supabase
      .from('calculator_events')
      .select('event_type, calculator_type, unit_system, country, created_at, details')
      .order('created_at', { ascending: false })
      .limit(2000)

    if (error) {
      console.error('Error fetching calculator analytics:', error.message)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    const totalEvents = events?.length || 0
    let totalCalculations = 0
    let totalExports = 0
    let totalCtaClicks = 0
    const byCalculator = {
      concrete: 0,
      masonry: 0,
      rebar: 0,
      drywall: 0,
      excavation: 0,
      cost: 0,
    }
    const byUnitSystem = {
      metric: 0,
      imperial: 0,
    }
    const countryCounts = {}

    for (const e of events || []) {
      if (e.event_type === 'calculation') {
        totalCalculations++
        if (e.calculator_type && byCalculator[e.calculator_type] !== undefined) {
          byCalculator[e.calculator_type]++
        }
      } else if (e.event_type === 'export' || e.event_type === 'copy_summary') {
        totalExports++
      } else if (e.event_type === 'cta_click') {
        totalCtaClicks++
      }

      if (e.unit_system === 'imperial') {
        byUnitSystem.imperial++
      } else {
        byUnitSystem.metric++
      }

      if (e.country && e.country !== 'unknown') {
        countryCounts[e.country] = (countryCounts[e.country] || 0) + 1
      }
    }

    // Recent activity formatted for the live feed
    const recentActivity = (events || []).slice(0, 30).map((item) => ({
      type: item.event_type,
      calculator: item.calculator_type,
      unit: item.unit_system,
      country: item.country || 'Global',
      timestamp: item.created_at,
      summary: item.details?.summary || null,
    }))

    const topCountries = Object.entries(countryCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([code, count]) => ({ code, count }))

    return NextResponse.json({
      success: true,
      stats: {
        totalEvents,
        totalCalculations,
        totalExports,
        totalCtaClicks,
        byCalculator,
        byUnitSystem,
        topCountries,
        recentActivity,
      },
    })
  } catch (err) {
    console.error('Unexpected error in calculator-analytics API:', err)
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 })
  }
}
