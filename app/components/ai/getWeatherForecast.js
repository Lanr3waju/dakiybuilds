'use server'

// Same OpenWeatherMap account the current-weather dashboard widget
// already uses (app/components/dashboard/getCurrentWeather/getWeather.js).
// The free plan's 5-day/3-hour forecast endpoint only meaningfully
// covers "day" and "week" horizons - there's no reliable free
// month/year weather forecast, so month/year/project forecasts
// reason about season/climate qualitatively instead (see
// buildForecastPrompt) rather than pretending to have daily numbers
// that don't exist. Never throws - a forecast should still generate
// without weather awareness if this fails.
const API_KEY = '194095d7d7f3bbd8e788854eb49fa87b'
const BASE_URL = 'https://api.openweathermap.org/data/2.5'

export default async function getWeatherForecast(city) {
  if (!city) return null

  try {
    const response = await fetch(
      `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`,
      { next: { revalidate: 60 * 60 * 3 } }
    )
    if (!response.ok) return null
    const data = await response.json()

    // Collapse the 3-hour buckets into one entry per day (noon
    // reading, as a representative sample) so the prompt gets a
    // short daily outline instead of ~40 raw 3-hour entries.
    const byDay = new Map()
    for (const entry of data.list || []) {
      const [date, time] = entry.dt_txt.split(' ')
      if (!byDay.has(date) || time === '12:00:00') {
        byDay.set(date, {
          date,
          tempC: Math.round(entry.main.temp),
          conditions: entry.weather?.[0]?.description || '',
          rainProbabilityPercent: Math.round((entry.pop || 0) * 100),
        })
      }
    }
    return Array.from(byDay.values())
  } catch {
    return null
  }
}
