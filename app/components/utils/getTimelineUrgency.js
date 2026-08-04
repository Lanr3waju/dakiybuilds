// Flags two situations the dashboard previously gave no signal for at
// all: a project that's run past its estimated finish date while
// still incomplete, and a project approaching its finish date whose
// progress is lagging behind (< 95%). Returns null when neither
// applies (project not started yet, dates missing, already
// complete, or comfortably on track) so callers can just check
// truthiness.
export default function getTimelineUrgency(startDate, finishDate, progress = 0) {
  const start = Date.parse(startDate)
  const end = Date.parse(finishDate)
  const now = Date.now()

  if (isNaN(start) || isNaN(end)) return null
  if (now < start) return null
  if (progress >= 100) return null

  const msPerWeek = 7 * 24 * 60 * 60 * 1000
  const totalWeeks = (end - start) / msPerWeek
  const weeksLeft = (end - now) / msPerWeek

  if (weeksLeft < 0) {
    return {
      level: 'overdue',
      message: `This project is ${Math.abs(weeksLeft).toFixed(1)} week(s) past its estimated finish date and still at ${progress}% progress.`,
    }
  }

  // "Close to deadline" scales with the project's own planned
  // duration (15%) but is never less than a week, so short projects
  // still get a meaningful heads-up window.
  const closeThreshold = Math.max(1, totalWeeks * 0.15)
  if (weeksLeft <= closeThreshold && progress < 95) {
    return {
      level: 'behind',
      message: `Only ${weeksLeft.toFixed(1)} week(s) left until the estimated finish date and progress is at ${progress}% - you may be behind schedule.`,
    }
  }

  return null
}
