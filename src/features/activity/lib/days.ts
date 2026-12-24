import type { ActivityEvent } from '@/features/activity/lib/types'
import { addDays, toDay } from '@/lib/days'

const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' })

export function groupByDay(events: ActivityEvent[]) {
  const groups: { day: string; events: ActivityEvent[] }[] = []
  for (const event of events) {
    const day = toDay(new Date(event.at))
    const last = groups.at(-1)
    if (last?.day === day) last.events.push(event)
    else groups.push({ day, events: [event] })
  }
  return groups
}

export function dayLabel(day: string, now = new Date()) {
  const today = toDay(now)
  if (day === today) return 'Today'
  if (day === addDays(today, -1)) return 'Yesterday'
  return weekday.format(new Date(day))
}
