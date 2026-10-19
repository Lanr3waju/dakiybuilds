import { createClient } from '../../components/utils/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}))
    const {
      eventType = 'calculation',
      calculatorType = 'concrete',
      unitSystem = 'metric',
      details = {},
    } = body

    const userAgent = req.headers.get('user-agent') || 'unknown'
    // Prioritize client's actual document.referrer or UTM details over the internal API request URL
    const referrer =
      details.documentReferrer ||
      details.referrer ||
      body.referrer ||
      req.headers.get('referer') ||
      ''
    const country =
      req.headers.get('x-vercel-ip-country') ||
      req.headers.get('cf-ipcountry') ||
      'unknown'

    const supabase = await createClient()

    const { error } = await supabase.from('calculator_events').insert([
      {
        event_type: eventType,
        calculator_type: calculatorType,
        unit_system: unitSystem,
        details: details,
        user_agent: userAgent.slice(0, 255),
        referrer: String(referrer).slice(0, 255),
        country: country,
      },
    ])

    if (error) {
      console.error('Error inserting calculator event:', error.message)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Unexpected error in calculator-event API:', err)
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 })
  }
}
