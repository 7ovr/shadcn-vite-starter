import { DndContext, DragOverlay, useDroppable } from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  CodeXmlIcon,
  FileTextIcon,
  FlagIcon,
  ListChecksIcon,
  PaperclipIcon,
  PenToolIcon,
} from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { ClientLogo } from '@/components/client-logo'
import { Face } from '@/components/face'
import { Strong } from '@/components/strong'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTaskChange } from '@/features/projects/api/queries'
import { SHUFFLE, useBoard, type Board } from '@/features/projects/components/use-board'
import { positionOf } from '@/features/projects/lib/board'
import {
  DISCIPLINES,
  LANES,
  type Discipline,
  type LaneId,
  type Project,
  type Task,
} from '@/features/projects/lib/types'
import { formatDay } from '@/lib/format'
import type { Person } from '@/lib/types'
import { cn } from '@/lib/utils'

export function ProjectBoard({ project }: { project: Project }) {
  const taskChange = useTaskChange(project.id)
  const board = useBoard(project.tasks, taskChange.mutate)
  const [openId, setOpenId] = useState<string>()
  const [isOpen, setOpen] = useState(false)
  const opened = project.tasks.find((task) => task.id === openId)

  return (
    <div
      ref={board.root}
      data-dragging={board.held ? true : undefined}
      className="flex flex-col gap-6"
    >
      <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-12">
        <div className="flex min-w-0 items-center gap-3 lg:max-w-sm">
          <ClientLogo client={project.client} size="xl" />
          <h1 className="font-heading text-3xl leading-10 font-semibold tracking-tight">
            {/* The logo and the switcher above already name the client. */}
            <span className="sr-only">{project.client.name}</span> {project.name}
          </h1>
        </div>
        <LaunchPath tasks={project.tasks} liveOn={project.liveOn} />
      </header>
      <DndContext {...board.context}>
        <div
          role="region"
          aria-label="Project Lanes"
          data-lane-track
          className="relative no-scrollbar flex h-124 snap-x snap-mandatory gap-3 overflow-x-auto in-data-dragging:snap-none lg:h-136 lg:snap-none lg:overflow-x-hidden"
        >
          {LANES.map((lane) => (
            <Lane key={lane.id} board={board} contact={project.client.contact} {...lane}>
              {(task) => (
                <TaskCard
                  key={task.id}
                  board={board}
                  contact={project.client.contact}
                  task={task}
                  onOpen={() => {
                    setOpenId(task.id)
                    setOpen(true)
                  }}
                />
              )}
            </Lane>
          ))}
        </div>
        <DragOverlay {...board.overlay}>
          {board.held ? (
            <div className="cursor-grabbing rounded-lg bg-background shadow-xl ring-1 ring-primary/60">
              <TaskFace board={board} contact={project.client.contact} task={board.held.task} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <Dialog open={isOpen} onOpenChange={setOpen}>
        <DialogContent finalFocus={() => board.cardElement(openId)}>
          {opened ? <TaskDetail board={board} task={opened} /> : null}
        </DialogContent>
      </Dialog>
      <p role="status" className="sr-only">
        {board.status}
      </p>
    </div>
  )
}

const DISCIPLINE_ICONS = { Design: PenToolIcon, Content: FileTextIcon, Build: CodeXmlIcon }

function DisciplineIcon({ discipline }: { discipline: Discipline }) {
  const Icon = DISCIPLINE_ICONS[discipline]
  return <Icon aria-hidden="true" className="size-4 shrink-0" />
}

// How far each kind of work is on its way to the launch date.
function LaunchPath({ tasks, liveOn }: { tasks: Task[]; liveOn: string }) {
  return (
    <ol
      aria-label="Path To Launch"
      className="grid flex-1 grid-cols-4 lg:flex lg:items-center lg:gap-0"
    >
      {DISCIPLINES.map((discipline) => {
        const parts = tasks.filter((task) => task.discipline === discipline)
        const signed = parts.filter((task) => task.lane === 'done').length
        const isSigned = signed > 0 && signed === parts.length
        return (
          <li
            key={discipline}
            className="relative flex flex-col gap-2 text-sm lg:flex-1 lg:flex-row lg:items-center lg:gap-2.5"
          >
            <span
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-full border bg-background',
                isSigned && 'border-success text-success',
              )}
            >
              {isSigned ? (
                <CircleCheckIcon aria-hidden="true" className="size-4" />
              ) : (
                <DisciplineIcon discipline={discipline} />
              )}
            </span>
            <span className="leading-tight">
              <span className="block font-medium">{discipline}</span>
              <span className="text-muted-foreground">
                {signed}/{parts.length}
                <span className="sr-only"> signed off</span>
              </span>
            </span>
            <span
              aria-hidden="true"
              className={cn(
                'absolute top-4 right-2 left-10 h-px bg-border lg:static lg:mr-4 lg:ml-2 lg:flex-1',
                isSigned && 'bg-success',
              )}
            />
          </li>
        )
      })}
      <li className="flex flex-col gap-2 text-sm lg:flex-row lg:items-center lg:gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <FlagIcon aria-hidden="true" className="size-4" />
        </span>
        <span className="leading-tight">
          <span className="block font-medium">Go Live</span>
          <span className="font-medium">{formatDay(liveOn)}</span>
        </span>
      </li>
    </ol>
  )
}

function Lane({
  board,
  contact,
  id,
  title,
  children,
}: {
  board: Board
  contact: Person
  id: LaneId
  title: string
  children: (task: Task) => ReactNode
}) {
  const titleId = useId()
  const { setNodeRef } = useDroppable({ id })
  const { tasks, gapId } = board.laneView(id)
  return (
    <section
      ref={setNodeRef}
      data-lane={id}
      data-target={board.targetLane === id || undefined}
      aria-labelledby={titleId}
      className="flex w-full shrink-0 snap-start flex-col overflow-hidden rounded-xl bg-muted transition-colors duration-150 data-target:bg-primary/10 sm:w-80 lg:w-auto lg:min-w-0 lg:flex-1 dark:bg-card"
    >
      <div className="flex h-12 shrink-0 items-center gap-2 px-5.5">
        <h2 id={titleId} className="font-heading text-sm font-semibold">
          {title}
        </h2>
        <span className="mr-auto text-sm text-muted-foreground">
          {board.tasks.filter((task) => task.lane === id).length}
        </span>
        <LanePager title={title} />
      </div>
      <LaneScroll lane={id}>
        {tasks.length ? (
          <SortableContext
            items={tasks.filter((task) => task.id !== gapId).map((task) => task.id)}
            strategy={verticalListSortingStrategy}
          >
            <ol aria-labelledby={titleId} className="flex flex-col gap-2">
              {tasks.map((task) =>
                task.id === gapId ? (
                  <li
                    key="gap"
                    aria-hidden="true"
                    className="rounded-lg border border-dashed border-primary/60 bg-primary/5"
                    // The gap is as tall as the card in hand, which only the drag knows.
                    // oxlint-disable-next-line shadcn/no-inline-styles
                    style={{ height: board.held?.height }}
                  />
                ) : (
                  children(task)
                ),
              )}
            </ol>
          </SortableContext>
        ) : (
          <EmptyLane board={board} contact={contact} lane={id} />
        )}
      </LaneScroll>
    </section>
  )
}

// Scrolls on its own, and softens the edge that hides more cards.
function LaneScroll({ lane, children }: { lane: LaneId; children: ReactNode }) {
  const { setNodeRef } = useDroppable({ id: `${lane}-scroll`, data: { scrolls: lane } })
  return (
    <div className="no-scrollbar min-h-0 flex-1 scroll-fade-y overflow-y-auto">
      <div
        ref={setNodeRef}
        // Without it the browser scrolls the lane to make up for the gap that opens in it.
        // oxlint-disable-next-line shadcn/no-arbitrary-values
        className="px-2.5 pt-0.5 pb-2.5 in-data-dragging:[overflow-anchor:none]"
      >
        {children}
      </div>
    </div>
  )
}

function LanePager({ title }: { title: string }) {
  return (
    <div className="-mr-1.5 flex lg:hidden">
      <span className="in-[[data-lane]:first-child]:invisible">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Lane Before ${title}`}
          onClick={(event) => showLane(event.currentTarget, -1)}
        >
          <ChevronLeftIcon aria-hidden="true" />
        </Button>
      </span>
      <span className="in-[[data-lane]:last-child]:invisible">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Lane After ${title}`}
          onClick={(event) => showLane(event.currentTarget, 1)}
        >
          <ChevronRightIcon aria-hidden="true" />
        </Button>
      </span>
    </div>
  )
}

function showLane(button: HTMLElement, direction: 1 | -1) {
  const lane = button.closest('[data-lane]')
  const next = direction === 1 ? lane?.nextElementSibling : lane?.previousElementSibling
  const track = button.closest('[data-lane-track]')
  if (!(next instanceof HTMLElement) || !track) return
  const isReduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  track.scrollBy({
    left: next.getBoundingClientRect().left - track.getBoundingClientRect().left,
    behavior: isReduced ? 'instant' : 'smooth',
  })
}

const EMPTY_LANES: Record<LaneId, { title: string; hint: string; action: string }> = {
  todo: {
    title: 'All Work Has Begun',
    hint: 'Put a task back here if the client changes the plan.',
    action: 'Put Back',
  },
  progress: {
    title: 'Nothing In Progress',
    hint: 'Start the next task to keep the launch date in reach.',
    action: 'Start',
  },
  review: {
    title: 'Nothing To Check',
    hint: 'Send a task over when its checklist is complete.',
    action: 'Send',
  },
  done: {
    title: 'No Approvals Yet',
    hint: 'The path to launch fills in with every task signed off here.',
    action: 'Sign Off',
  },
}

function EmptyLane({ board, contact, lane }: { board: Board; contact: Person; lane: LaneId }) {
  const next = board.nextFor(lane)
  const { title, hint, action } = EMPTY_LANES[lane]
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col items-start rounded-lg border border-dashed border-foreground/30 bg-background p-3">
        {lane === 'review' ? (
          <Face person={contact} size="sm" named />
        ) : (
          <ListChecksIcon aria-hidden="true" className="size-4" />
        )}
        <p className="mt-3 font-heading text-base leading-snug font-medium">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
        {next ? (
          <div className="mt-3 flex max-w-full">
            <Button
              variant="secondary"
              size="sm"
              title={next.title}
              onClick={() => board.move(next, { lane, edge: 'top' })}
            >
              <span className="truncate">
                {action}: {next.title}
              </span>
            </Button>
          </div>
        ) : null}
      </div>
      <GhostCard className="opacity-60" />
      <GhostCard className="opacity-30" />
    </div>
  )
}

function GhostCard({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex flex-col gap-3 rounded-lg bg-background p-3 *:rounded-full *:bg-muted-foreground/20',
        className,
      )}
    >
      <span className="h-2 w-1/4" />
      <span className="h-2.5 w-4/5" />
      <span className="h-2 w-1/2" />
    </div>
  )
}

function TaskCard({
  board,
  contact,
  task,
  onOpen,
}: {
  board: Board
  contact: Person
  task: Task
  onOpen: () => void
}) {
  const sortable = useSortable({
    id: task.id,
    data: { lane: task.lane },
    transition: board.held?.isInstant ? null : SHUFFLE,
    animateLayoutChanges: () => false,
  })
  // dnd-kit moves the card with a transform it computes on every frame.
  /* oxlint-disable shadcn/no-inline-styles */
  const shift = {
    transform: CSS.Translate.toString(sortable.transform),
    transition: sortable.transition,
  }
  /* oxlint-enable shadcn/no-inline-styles */
  return (
    <li
      ref={sortable.setNodeRef}
      data-card-id={task.id}
      style={shift}
      className={cn(
        'relative touch-manipulation rounded-lg bg-background shadow-xs select-none has-[[data-card-primary]:focus-visible]:ring-2 has-[[data-card-primary]:focus-visible]:ring-ring',
        board.held?.task.id === task.id && 'opacity-40',
      )}
    >
      <TaskFace
        board={board}
        contact={contact}
        task={task}
        title={
          <button
            {...sortable.attributes}
            {...sortable.listeners}
            ref={sortable.setActivatorNodeRef}
            type="button"
            data-card-primary
            aria-roledescription="draggable card"
            onClick={onOpen}
            className="cursor-grab text-left outline-none after:absolute after:inset-0"
          >
            {task.title}
          </button>
        }
      />
    </li>
  )
}

function TaskFace({
  board,
  contact,
  task,
  title = task.title,
}: {
  board: Board
  contact: Person
  task: Task
  title?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <DisciplineIcon discipline={task.discipline} />
          {task.discipline}
          {task.lane === 'done' ? null : (
            <span className="ml-auto">
              <span className="sr-only">Due </span>
              {formatDay(task.dueOn)}
            </span>
          )}
        </div>
        <h3 className="font-heading text-base leading-snug font-medium wrap-anywhere">{title}</h3>
      </div>
      {task.lane === 'progress' ? <Checklist board={board} task={task} /> : null}
      {task.lane === 'review' ? (
        <ClientDecision board={board} contact={contact} task={task} />
      ) : (
        <TaskFooter task={task} />
      )}
    </div>
  )
}

function Checklist({ board, task }: { board: Board; task: Task }) {
  const id = useId()
  return (
    <ul aria-label={`Checklist For ${task.title}`}>
      {task.steps.map((step, index) => (
        <li key={step.text} className="relative z-10 flex items-center gap-2.5 text-sm">
          <Checkbox
            id={`${id}-${index}`}
            checked={step.isDone}
            onCheckedChange={(isDone) => board.toggleStep(task, index, isDone === true)}
          />
          <label
            htmlFor={`${id}-${index}`}
            className={cn(
              'min-w-0 flex-1 cursor-pointer py-1 wrap-anywhere',
              step.isDone && 'text-muted-foreground line-through',
            )}
          >
            {step.text}
          </label>
        </li>
      ))}
    </ul>
  )
}

function TaskFooter({ task }: { task: Task }) {
  const finished = task.steps.filter((step) => step.isDone).length
  return (
    <div className="flex items-center gap-4 text-sm text-muted-foreground [&_svg]:size-4">
      {task.lane === 'done' ? (
        <span className="flex items-center gap-1.5">
          <CircleCheckIcon aria-hidden="true" className="shrink-0 text-success" />
          <span className="whitespace-nowrap">
            {/* Four lanes on a small laptop leave room for the date only. */}
            <span className="lg:max-xl:sr-only">Approved </span>
            <Strong>{formatDay(task.movedOn)}</Strong>
          </span>
        </span>
      ) : (
        <span className="flex items-center gap-1.5">
          <ListChecksIcon aria-hidden="true" />
          {finished}/{task.steps.length}
          <span className="sr-only">steps done</span>
        </span>
      )}
      {task.files.length > 0 ? (
        <span className="flex items-center gap-1.5">
          <PaperclipIcon aria-hidden="true" />
          {task.files.length}
          <span className="sr-only">files</span>
        </span>
      ) : null}
      <span className="ml-auto">
        <Face person={task.owner} size="sm" named />
      </span>
    </div>
  )
}

function ClientDecision({ board, contact, task }: { board: Board; contact: Person; task: Task }) {
  return (
    <>
      {task.files.slice(0, 1).map((file) => (
        <FileRow key={file} name={file} />
      ))}
      <div className="flex items-center gap-2 border-t pt-3">
        <Face person={contact} size="sm" />
        <p className="min-w-0 flex-1 text-sm leading-tight">
          <span className="font-medium">{contact.name.split(' ')[0]}</span>
          <span className="block text-xs text-muted-foreground">
            Since {formatDay(task.movedOn)}
          </span>
        </p>
        <span className="relative z-10">
          <Button
            size="sm"
            aria-label={`Approve ${task.title}`}
            onClick={() => board.move(task, { lane: 'done', edge: 'top' })}
          >
            Approve
          </Button>
        </span>
      </div>
    </>
  )
}

function FileRow({ name }: { name: string }) {
  return (
    <p className="flex min-w-0 items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm">
      <PaperclipIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <span className="truncate">{name}</span>
    </p>
  )
}

function TaskDetail({ board, task }: { board: Board; task: Task }) {
  const isDone = task.lane === 'done'
  return (
    <>
      <DialogHeader>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <DisciplineIcon discipline={task.discipline} />
          {task.discipline}
        </p>
        <DialogTitle>
          <span className="block pr-8 text-lg leading-snug wrap-anywhere">{task.title}</span>
        </DialogTitle>
        <DialogDescription>
          {task.owner.name}, {isDone ? 'approved' : 'due'}{' '}
          <Strong>{formatDay(isDone ? task.movedOn : task.dueOn)}</Strong>
        </DialogDescription>
      </DialogHeader>
      <Checklist board={board} task={task} />
      {task.files.length > 0 ? (
        <div className="flex flex-col gap-2">
          {task.files.map((file) => (
            <FileRow key={file} name={file} />
          ))}
        </div>
      ) : null}
      <div className="flex flex-col gap-2 border-t pt-4">
        <LaneField board={board} task={task} />
        <OrderField board={board} task={task} />
      </div>
    </>
  )
}

const LANE_ITEMS = LANES.map((lane) => ({ value: lane.id, label: lane.title }))

function LaneField({ board, task }: { board: Board; task: Task }) {
  const labelId = useId()
  return (
    <div className="flex h-9 items-center justify-between text-sm">
      <span id={labelId} className="text-muted-foreground">
        Lane
      </span>
      <Select
        items={LANE_ITEMS}
        value={task.lane}
        onValueChange={(lane) => {
          if (lane && lane !== task.lane) board.move(task, { lane, edge: 'top' })
        }}
      >
        <SelectTrigger aria-labelledby={labelId}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end" alignItemWithTrigger={false}>
          {LANE_ITEMS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

function OrderField({ board, task }: { board: Board; task: Task }) {
  const { position, total } = positionOf(board.tasks, task.id)
  const isFirst = position === 0
  const isLast = position === total - 1
  return (
    <div className="flex h-9 items-center gap-1 text-sm">
      <span className="text-muted-foreground">Order</span>
      <p aria-live="polite" className="mr-2 ml-auto text-muted-foreground">
        <Strong>{position + 1}</Strong> of {total}
      </p>
      <Button
        variant="secondary"
        size="icon"
        aria-label="Move Up"
        aria-disabled={isFirst}
        onClick={() => board.step(task, -1)}
      >
        <ArrowUpIcon aria-hidden="true" />
      </Button>
      <Button
        variant="secondary"
        size="icon"
        aria-label="Move Down"
        aria-disabled={isLast}
        onClick={() => board.step(task, 1)}
      >
        <ArrowDownIcon aria-hidden="true" />
      </Button>
    </div>
  )
}
