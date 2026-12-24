import {
  activityEvent,
  createDatabase,
  type ClientId,
  type InvoiceRecord,
  type ProjectRecord,
} from '@/fake-api/data'
import type { ActivityPage } from '@/features/activity/lib/types'
import type { Invoice, InvoicePage, InvoiceSort, NewInvoice } from '@/features/invoices/lib/types'
import type { ClientRecord, Member } from '@/features/people/lib/types'
import type { Project, ProjectSummary, TaskChange } from '@/features/projects/lib/types'
import type { Revenue } from '@/features/revenue/lib/types'
import { addDays, toDay } from '@/lib/days'
import type { Client } from '@/lib/types'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

type ApiRequest = {
  method: string
  path: string
  query: Record<string, unknown>
  body: unknown
}

type Handler = (request: {
  id: string
  childId: string
  query: Record<string, unknown>
  body: unknown
}) => unknown

let db = createDatabase()

// Tests start from fresh data; in the browser a reload does the same.
export function resetDatabase() {
  db = createDatabase()
}

const EVENTS_PER_PAGE = 8

function find<T extends { id: string }>(items: T[], id: string, what: string): T {
  const item = items.find((entry) => entry.id === id)
  if (!item) throw new ApiError(404, `${what} not found.`)
  return item
}

function clientOf(id: string): Client {
  const { contact: _, ...client } = find(db.clients, id, 'Client')
  return client
}

function record(
  ...event: Parameters<typeof activityEvent> extends [string, string, ...infer R] ? R : never
) {
  db.events.unshift(
    activityEvent(`event-${crypto.randomUUID()}`, new Date().toISOString(), ...event),
  )
}

const uniqueById = <T extends { id: string }>(items: T[]) => [
  ...new Map(items.map((item) => [item.id, item])).values(),
]

function toSummary({ tasks, clientId, ...project }: ProjectRecord): ProjectSummary {
  const open = tasks.filter((task) => task.lane !== 'done')
  return {
    ...project,
    client: clientOf(clientId),
    team: uniqueById(tasks.map((task) => task.owner)).slice(0, 4),
    taskCount: tasks.length,
    signedOffCount: tasks.length - open.length,
    nextTasks: open
      .toSorted((a, b) => a.dueOn.localeCompare(b.dueOn))
      .slice(0, 3)
      .map(({ id, title, lane, dueOn, owner }) => ({ id, title, lane, dueOn, owner })),
  }
}

function toProject({ id, name, liveOn, clientId, tasks }: ProjectRecord): Project {
  return { id, name, liveOn, tasks, client: find(db.clients, clientId, 'Client') }
}

function changeTask(projectId: string, taskId: string, change: TaskChange): Project {
  const project = find(db.projects, projectId, 'Project')
  const task = find(project.tasks, taskId, 'Task')
  const steps = change.steps ?? task.steps
  const lane = change.lane ?? task.lane
  if (lane === 'done' && task.lane !== 'done' && steps.some((step) => !step.isDone))
    throw new ApiError(409, 'Finish its checklist before the client signs it off.')

  const changed = {
    ...task,
    steps,
    lane,
    movedOn: lane === task.lane ? task.movedOn : toDay(),
  }
  if (change.lane === undefined) {
    project.tasks = project.tasks.map((item) => (item.id === taskId ? changed : item))
    return toProject(project)
  }

  const rest = project.tasks.filter((item) => item.id !== taskId)
  const before = rest.filter((item) => item.lane === lane)[change.position ?? 0]
  project.tasks = rest.toSpliced(before ? rest.indexOf(before) : rest.length, 0, changed)
  if (lane === 'done' && task.lane !== 'done')
    record('client', project.clientId, { type: 'approved', task: task.title })
  else if (lane !== task.lane)
    record('grace', project.clientId, {
      type: 'moved',
      task: task.title,
      from: task.lane,
      to: lane,
    })
  return toProject(project)
}

function toInvoice({ clientId, ...invoice }: InvoiceRecord): Invoice {
  const status = invoice.paidOn ? 'Paid' : invoice.dueOn < toDay() ? 'Overdue' : 'Pending'
  return { ...invoice, client: clientOf(clientId), status }
}

const sum = (rows: { amount: number }[]) => rows.reduce((total, row) => total + row.amount, 0)

const SORT_KEYS: Record<InvoiceSort, (invoice: Invoice) => string | number> = {
  number: (invoice) => invoice.number,
  client: (invoice) => invoice.client.name,
  due: (invoice) => invoice.dueOn,
  amount: (invoice) => invoice.amount,
}

function listInvoices(query: Record<string, unknown>): InvoicePage {
  const {
    search = '',
    status,
    method,
    sort = 'number',
    desc = true,
    page = 1,
    size = 8,
  } = query as {
    search?: string
    status?: string[]
    method?: string[]
    sort?: InvoiceSort
    desc?: boolean
    page?: number
    size?: number
  }
  const all = db.invoices.map(toInvoice)
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const key = SORT_KEYS[sort]
  const matches = all
    .filter((row) => {
      const text = `${row.client.name} ${row.project} ${row.number}`.toLowerCase()
      return (
        words.every((word) => text.includes(word)) &&
        (!status?.length || status.includes(row.status)) &&
        (!method?.length || method.includes(row.method))
      )
    })
    .toSorted((a, b) => {
      const [left, right] = [key(a), key(b)]
      const order = left < right ? -1 : left > right ? 1 : b.number.localeCompare(a.number)
      return desc ? -order : order
    })
  const overdue = all.filter((row) => row.status === 'Overdue')
  return {
    invoices: matches.slice((page - 1) * size, page * size),
    total: matches.length,
    outstanding: sum(all.filter((row) => row.status !== 'Paid')),
    overdue: sum(overdue),
    overdueClients: uniqueById(overdue.map((row) => row.client)),
  }
}

function createInvoice(input: NewInvoice): Invoice {
  const project = find(db.projects, input.projectId, 'Project')
  if (project.clientId !== input.clientId)
    throw new ApiError(422, 'That project belongs to another client.')
  const number = String(Math.max(...db.invoices.map((row) => Number(row.number))) + 1).padStart(
    3,
    '0',
  )
  const [line] = input.lines
  const invoice: InvoiceRecord = {
    id: `invoice-${Number(number)}`,
    number,
    clientId: project.clientId,
    project: line ? `${project.name}, ${line.description}` : project.name,
    method: input.method,
    issuedOn: toDay(),
    dueOn: addDays(toDay(), input.termDays),
    paidOn: null,
    amount: input.lines.reduce((total, item) => total + item.hours * item.rate, 0),
  }
  db.invoices.unshift(invoice)
  record('grace', project.clientId, {
    type: 'invoiced',
    invoice: number,
    amount: invoice.amount,
    dueOn: invoice.dueOn,
  })
  return toInvoice(invoice)
}

function payInvoices({ ids, isPaid }: { ids: string[]; isPaid: boolean }): Invoice[] {
  for (const { id, clientId, number, amount, paidOn } of db.invoices) {
    if (!ids.includes(id) || Boolean(paidOn) === isPaid) continue
    if (isPaid) record('client', clientId, { type: 'paid', invoice: number, amount })
    else db.events = db.events.filter((event) => event.type !== 'paid' || event.invoice !== number)
  }
  db.invoices = db.invoices.map((row) =>
    ids.includes(row.id) ? { ...row, paidOn: isPaid ? toDay() : null } : row,
  )
  return db.invoices.filter((row) => ids.includes(row.id)).map(toInvoice)
}

function listActivity(cursor: unknown): ActivityPage {
  const start = cursor ? db.events.findIndex((event) => event.id === cursor) : 0
  const next = db.events[start + EVENTS_PER_PAGE]
  return {
    events: db.events.slice(start, start + EVENTS_PER_PAGE),
    nextCursor: next?.id ?? null,
  }
}

function listClients(): ClientRecord[] {
  const invoices = db.invoices.map(toInvoice)
  return db.clients.map(({ contact, ...client }) => {
    const own = invoices.filter((row) => row.client.id === client.id)
    return {
      ...client,
      contact: { ...contact, email: `${contact.id}@${client.id}.example` },
      activeProjects: db.projects.filter((project) => project.clientId === client.id).length,
      paid: sum(own.filter((row) => row.status === 'Paid')),
      outstanding: sum(own.filter((row) => row.status !== 'Paid')),
    }
  })
}

function listTeam(): Member[] {
  const open = db.projects
    .flatMap((project) => project.tasks)
    .filter((task) => task.lane !== 'done')
  return db.team.map((member) => ({
    ...member,
    openTasks: open.filter((task) => task.owner.id === member.id).length,
  }))
}

function getRevenue(): Revenue {
  const [year, month] = toDay().split('-').map(Number) as [number, number]
  const months = Array.from({ length: 12 }, (_, index) =>
    new Date(Date.UTC(year, month - 12 + index, 1)).toISOString().slice(0, 7),
  )
  const total = (clientId: ClientId, date: 'issuedOn' | 'paidOn', of: string) =>
    sum(db.invoices.filter((row) => row.clientId === clientId && row[date]?.startsWith(of)))
  return {
    months,
    clients: db.clients.map((client) => clientOf(client.id)),
    entries: months.flatMap((of) =>
      db.clients.map(({ id }) => ({
        month: of,
        clientId: id,
        billed: total(id as ClientId, 'issuedOn', of),
        paid: total(id as ClientId, 'paidOn', of),
      })),
    ),
  }
}

const ROUTES: Record<string, Handler> = {
  'GET /me': () => db.me,
  'GET /projects': ({ query }) =>
    db.projects
      .filter((project) => !query.clientId || project.clientId === query.clientId)
      .toSorted((a, b) => a.liveOn.localeCompare(b.liveOn))
      .map(toSummary),
  'GET /projects/:id': ({ id }) => toProject(find(db.projects, id, 'Project')),
  'PATCH /projects/:id/tasks/:childId': ({ id, childId, body }) =>
    changeTask(id, childId, body as TaskChange),
  'GET /invoices': ({ query }) => listInvoices(query),
  'POST /invoices': ({ body }) => createInvoice(body as NewInvoice),
  'PATCH /invoices': ({ body }) => payInvoices(body as { ids: string[]; isPaid: boolean }),
  'GET /activity': ({ query }) => listActivity(query.cursor),
  'GET /clients': () => listClients(),
  'GET /team': () => listTeam(),
  'GET /revenue': () => getRevenue(),
}

export function handleRequest({ method, path, query, body }: ApiRequest): unknown {
  const [resource = '', id = '', child = '', childId = ''] = path
    .split('/')
    .filter(Boolean)
    .map(decodeURIComponent)
  const pattern = [resource, id && ':id', child, childId && ':childId'].filter(Boolean).join('/')
  const handler = ROUTES[`${method} /${pattern}`]
  if (!handler) throw new ApiError(404, 'Nothing lives at this address.')
  return handler({ id, childId, query, body })
}
