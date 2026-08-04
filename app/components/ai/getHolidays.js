'use server'

// Nager.Date is a free, no-API-key public holiday API - a reasonable
// fit here since holiday-awareness is a "nice to have" input to the
// forecast, not something worth paying for or gating the whole
// feature on. countryCode is the org's holiday_country setting,
// expected as a 2-letter ISO code (e.g. "NG", "US", "GB") - the
// settings UI where that's entered says so. Never throws - a forecast
// should still generate even if this fails, just without holiday
// awareness for that run.
export default async function getHolidays(countryCode, year) {
  if (!countryCode) return []

  try {
    const response = await fetch(
      `https://date.nager.at/api/v3/publicholidays/${year}/${countryCode.toUpperCase()}`,
      // Holiday calendars don't change within a year - safe to cache
      // for a day rather than re-fetching on every forecast request.
      { next: { revalidate: 60 * 60 * 24 } }
    )
    if (!response.ok) return []
    const holidays = await response.json()
    return (holidays || []).map(({ date, name, localName }) => ({
      date,
      name: localName || name,
    }))
  } catch {
    return []
  }
}

// Fetches whichever year(s) a [startDate, endDate] window spans (a
// "year" or "project" horizon can cross a Dec 31 boundary) and
// filters down to just the dates that fall inside it.
export async function getHolidaysInRange(countryCode, startDate, endDate) {
  if (!countryCode) return []

  const startYear = new Date(startDate).getFullYear()
  const endYear = new Date(endDate).getFullYear()
  const years = []
  for (let y = startYear; y <= endYear; y++) years.push(y)

  const allHolidays = (await Promise.all(years.map((y) => getHolidays(countryCode, y)))).flat()

  return allHolidays.filter((h) => h.date >= startDate && h.date <= endDate)
}
