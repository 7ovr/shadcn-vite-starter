import type { Client, Person } from '@/lib/types'

export type ClientRecord = Client & {
  contact: Person & { email: string }
  activeProjects: number
  paid: number
  outstanding: number
}

export const ACCESS_LEVELS = ['Owner', 'Admin', 'Editor'] as const

export type Member = Person & {
  email: string
  access: (typeof ACCESS_LEVELS)[number]
  openTasks: number
  lastActiveAt: string
}
