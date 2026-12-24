import type { LaneId } from '@/features/projects/lib/types'
import type { Client, Person } from '@/lib/types'

type EventBase = {
  id: string
  at: string
  actor: Person
  project: { id: string; name: string }
  client: Client
}

export type ActivityEvent = EventBase &
  (
    | { type: 'approved'; task: string; note?: string }
    | { type: 'commented'; task: string; note: string }
    | { type: 'moved'; task: string; from: LaneId; to: LaneId }
    | { type: 'uploaded'; folder: string; photos: { src: string; alt: string }[] }
    | { type: 'paid'; invoice: string; amount: number }
    | { type: 'invoiced'; invoice: string; amount: number; dueOn: string }
    | { type: 'change'; title: string; hours: number; price: number; isApproved: boolean }
  )

export type ActivityPage = { events: ActivityEvent[]; nextCursor: string | null }
