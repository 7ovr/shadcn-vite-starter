import type { Client, Person } from '@/lib/types'

export const LANES = [
  { id: 'todo', title: 'To Do' },
  { id: 'progress', title: 'In Progress' },
  { id: 'review', title: 'Client Review' },
  { id: 'done', title: 'Signed Off' },
] as const

export type LaneId = (typeof LANES)[number]['id']

export const DISCIPLINES = ['Design', 'Content', 'Build'] as const

export type Discipline = (typeof DISCIPLINES)[number]

export type Step = { text: string; isDone: boolean }

export type Task = {
  id: string
  title: string
  discipline: Discipline
  lane: LaneId
  dueOn: string
  movedOn: string
  owner: Person
  steps: Step[]
  files: string[]
}

export type ProjectSummary = {
  id: string
  name: string
  brief: string
  cover: string
  coverAlt: string
  liveOn: string
  client: Client
  team: Person[]
  taskCount: number
  signedOffCount: number
  nextTasks: Pick<Task, 'id' | 'title' | 'lane' | 'dueOn' | 'owner'>[]
}

export type Project = {
  id: string
  name: string
  liveOn: string
  client: Client & { contact: Person }
  tasks: Task[]
}

// What a change to one task sends: where it goes, or its checklist.
export type TaskChange = { lane?: LaneId; position?: number; steps?: Step[] }
