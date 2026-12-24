const DAY = 86_400_000

const clock = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })

// The calendar day of a moment where the person is, such as 2026-12-24.
export function toDay(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

export function addDays(day: string, amount: number) {
  return new Date(Date.parse(day) + amount * DAY).toISOString().slice(0, 10)
}

// Counts up through today, then shows the time of day.
export function timeAgo(at: string, now = new Date()) {
  const date = new Date(at)
  if (toDay(date) !== toDay(now)) return clock.format(date).replace('\u202f', ' ')
  const minutes = Math.round((now.getTime() - date.getTime()) / 60_000)
  if (minutes < 1) return 'Now'
  return minutes < 60 ? `${minutes} min ago` : `${Math.floor(minutes / 60)} h ago`
}
