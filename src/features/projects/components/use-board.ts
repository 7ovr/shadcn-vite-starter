import {
  KeyboardSensor,
  MeasuringStrategy,
  MouseSensor,
  TouchSensor,
  defaultDropAnimationSideEffects,
  pointerWithin,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragOverEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import { useEffect, useId, useRef, useState } from 'react'

import {
  describePosition,
  placeTask,
  positionOf,
  type Destination,
} from '@/features/projects/lib/board'
import { LANES, type LaneId, type Task, type TaskChange } from '@/features/projects/lib/types'

export type Board = ReturnType<typeof useBoard>

const DRAG_INSTRUCTIONS =
  'Press Space to pick up this card. Use the arrow keys to move it between positions and columns, then press Space to drop it or Escape to cancel. Press Enter to open it and change its lane or order there.'

export const SHUFFLE = { duration: 150, easing: 'cubic-bezier(0.2, 0, 0, 1)' }

const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Dragging by mouse, touch and keyboard. The tasks belong to the query cache; every change goes to onChange.
export function useBoard(
  tasks: Task[],
  onChange: (next: { task: Task; change: TaskChange; tasks: Task[] }) => void,
) {
  const contextId = useId()
  const root = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState('')
  const [focusRequest, setFocusRequest] = useState<{ id: string }>()
  const [held, setHeld] = useState<{ task: Task; height?: number; isInstant: boolean }>()
  const [target, setTarget] = useState<Destination>()
  const destination = useRef<Destination>(undefined)
  const hasLeft = useRef(false)
  const steered = useRef<string>(undefined)
  const outcome = useRef('')

  const tasksIn = (lane: LaneId) => tasks.filter((task) => task.lane === lane)
  const taskById = (id?: UniqueIdentifier) => tasks.find((task) => task.id === id)
  const cardElement = (id?: string) =>
    root.current?.querySelector<HTMLElement>(`[data-card-id="${id}"] [data-card-primary]`) ?? null

  // A card that changes lane is drawn anew and drops the focus, so it is given back after every change.
  const focused = useRef<object>(undefined)
  useEffect(() => {
    if (!focusRequest) return
    const frame = requestAnimationFrame(() => {
      if (document.activeElement?.closest('[role=dialog]')) return
      if (focused.current === focusRequest && document.activeElement !== document.body) return
      focused.current = focusRequest
      const element = root.current?.querySelector<HTMLElement>(
        `[data-card-id="${focusRequest.id}"] [data-card-primary]`,
      )
      element?.focus()
      element?.closest('[data-card-id]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    })
    return () => cancelAnimationFrame(frame)
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [focusRequest, tasks])

  // A press elsewhere means the person has moved on.
  useEffect(() => {
    const forget = () => setFocusRequest(undefined)
    document.addEventListener('pointerdown', forget)
    return () => document.removeEventListener('pointerdown', forget)
  }, [])

  function move(task: Task, next: Destination) {
    const placed = placeTask(tasks, task, next)
    if (placed === tasks) return
    const position = describePosition(placed, task.id)
    outcome.current = `Dropped ${task.title} in ${position}.`
    setStatus(`Moved ${task.title} to ${position}.`)
    setFocusRequest({ id: task.id })
    onChange({
      task,
      change: { lane: next.lane, position: positionOf(placed, task.id).position },
      tasks: placed,
    })
  }

  function step(task: Task, offset: 1 | -1) {
    const column = tasksIn(task.lane)
    const neighbor = column[column.indexOf(task) + offset]
    if (neighbor) move(task, { lane: task.lane, anchor: neighbor.id, edge: 'bottom' })
  }

  function toggleStep(task: Task, index: number, isDone: boolean) {
    const steps = task.steps.map((item, at) => (at === index ? { ...item, isDone } : item))
    onChange({
      task,
      change: { steps },
      tasks: tasks.map((item) => (item.id === task.id ? { ...item, steps } : item)),
    })
  }

  // The task an empty lane offers to take, from the closest lane before it.
  function nextFor(lane: LaneId) {
    const index = LANES.findIndex((item) => item.id === lane)
    const nearest = [...LANES.slice(0, index).toReversed(), ...LANES.slice(index + 1)]
    return nearest.flatMap((item) => tasksIn(item.id))[0]
  }

  function startDrag({ active }: DragStartEvent) {
    const task = taskById(active.id)
    if (!task) return
    destination.current = undefined
    hasLeft.current = false
    steered.current = undefined
    outcome.current = `${task.title} stayed in ${describePosition(tasks, task.id)}.`
    setHeld({
      task,
      height: cardElement(task.id)?.closest('li')?.offsetHeight,
      isInstant: prefersReducedMotion(),
    })
  }

  function trackDrag({ over, collisions }: DragOverEvent) {
    const anchor = taskById(over?.id)
    const place = over?.data.current?.scrolls ?? over?.id
    const lane = anchor?.lane ?? LANES.find((item) => item.id === place)?.id
    const edge = collisions?.find((hit) => hit.id === over?.id)?.data?.edge
    const previous = destination.current
    if (lane && !anchor && !edge && previous?.lane === lane) return
    destination.current = lane
      ? { lane, anchor: anchor?.id, edge: edge === 'top' ? 'top' : 'bottom' }
      : undefined
    setTarget(destination.current)
  }

  function endDrag(isDropped: boolean) {
    const next = destination.current
    setHeld(undefined)
    setTarget(undefined)
    if (!held) return
    if (isDropped && next) {
      move(held.task, next)
      setStatus('')
    } else setFocusRequest({ id: held.task.id })
  }

  function laneView(lane: LaneId) {
    if (!held || target?.lane !== lane || held.task.lane === lane)
      return { tasks: tasksIn(lane), gapId: undefined }
    return {
      tasks: placeTask(tasks, held.task, target).filter((task) => task.lane === lane),
      gapId: held.task.id,
    }
  }

  const titleOf = (id: UniqueIdentifier) => taskById(id)?.title
  const whereIs = (id: UniqueIdentifier) => describePosition(tasks, String(id))
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${titleOf(active.id)}. ${whereIs(active.id)}.`,
    onDragOver({ active }) {
      const task = taskById(active.id)
      const next = destination.current
      if (!task || !next) return
      if (next.anchor === task.id)
        return hasLeft.current ? `${task.title} is back in ${whereIs(task.id)}.` : undefined
      hasLeft.current = true
      return `${task.title} is in ${describePosition(placeTask(tasks, task, next), task.id)}.`
    },
    onDragEnd: () => outcome.current,
    onDragCancel: ({ active }) =>
      `Move cancelled. ${titleOf(active.id)} is back in ${whereIs(active.id)}.`,
  }

  const steerDrag: KeyboardCoordinateGetter = (event, { context }) => {
    const task = taskById(context.active?.id)
    if (!task || !event.code.startsWith('Arrow')) return
    event.preventDefault()
    const rects = context.droppableRects
    const top = context.collisionRect?.top ?? 0
    const { lane, anchor, edge } = destination.current ?? { lane: task.lane, anchor: task.id }
    const columnRects = (id: LaneId) =>
      tasksIn(id).flatMap((item) => {
        const rect = rects.get(item.id)
        return rect ? [{ id: item.id, rect }] : []
      })

    if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
      const offset = event.code === 'ArrowRight' ? 1 : -1
      const next = LANES[LANES.findIndex((item) => item.id === lane) + offset]
      const laneRect = next && rects.get(next.id)
      const currentRect = rects.get(lane)
      if (!laneRect || !currentRect) return
      if ((laneRect.left - currentRect.left) * offset <= 0) return
      const nearest = columnRects(next.id).toSorted(
        (a, b) => Math.abs(a.rect.top - top) - Math.abs(b.rect.top - top),
      )[0]
      steered.current = nearest?.id ?? next.id
      return {
        x: (nearest?.rect ?? laneRect).left,
        y: nearest?.rect.top ?? Math.max(top, laneRect.top),
      }
    }

    const column = columnRects(lane)
    const isVisiting = lane !== task.lane
    const row = column.findIndex((item) => item.id === anchor)
    const end = column.length - Number(!isVisiting)
    const position = row >= 0 ? row : edge === 'top' ? 0 : end
    const goal = position + (event.code === 'ArrowDown' ? 1 : -1)
    const neighbor = column[goal]
    if (neighbor) {
      steered.current = neighbor.id
      return { x: neighbor.rect.left, y: neighbor.rect.top }
    }
    const last = column.at(-1)?.rect
    if (!last || !isVisiting || goal !== column.length) return
    steered.current = lane
    return { x: last.left, y: last.bottom }
  }

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: steerDrag,
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] },
    }),
  )

  return {
    root,
    tasks,
    held,
    status,
    targetLane: held && target?.lane,
    cardElement,
    laneView,
    move,
    nextFor,
    step,
    toggleStep,
    context: {
      id: contextId,
      sensors,
      collisionDetection: (args: Parameters<CollisionDetection>[0]) =>
        args.pointerCoordinates
          ? detectCollision(args)
          : [{ id: steered.current ?? args.active.id, data: { edge: 'bottom' } }],
      measuring: { droppable: { strategy: MeasuringStrategy.WhileDragging } },
      autoScroll: { threshold: { x: 0.08, y: 0.15 }, acceleration: 4 },
      accessibility: {
        announcements,
        restoreFocus: false,
        screenReaderInstructions: { draggable: DRAG_INSTRUCTIONS },
      },
      onDragStart: startDrag,
      onDragOver: trackDrag,
      onDragEnd: () => endDrag(true),
      onDragCancel: () => endDrag(false),
    },
    overlay: {
      dropAnimation: held?.isInstant
        ? null
        : {
            ...SHUFFLE,
            sideEffects: defaultDropAnimationSideEffects({
              styles: { active: { opacity: '0' } },
            }),
          },
    },
  }
}

const LANE_REACH = 24

// The card under the pointer, else the lane, with the edge the pointer is past.
const detectCollision: CollisionDetection = (args) => {
  const { pointerCoordinates: pointer, droppableContainers } = args
  if (!pointer) return []
  const sortables = droppableContainers.filter((item) => item.data.current?.sortable)
  const targets = droppableContainers.filter((item) => !item.data.current?.scrolls)

  const hits =
    [0, -LANE_REACH, LANE_REACH]
      .map((reach) =>
        pointerWithin({
          ...args,
          droppableContainers: targets,
          pointerCoordinates: { x: pointer.x + reach, y: pointer.y },
        }),
      )
      .find((found) => found.length) ?? []
  const lane = hits.find((hit) => !sortables.some((item) => item.id === hit.id))
  if (!lane) return []
  const cards = sortables.filter((item) => item.data.current?.lane === lane.id)
  const cardHits = hits.filter((hit) => cards.some((card) => card.id === hit.id))
  if (cardHits.length) return [...cardHits, lane]

  const middles = cards.flatMap((card) => {
    const rect = args.droppableRects.get(card.id)
    return rect ? [rect.top + rect.height / 2] : []
  })
  const isAbove = middles.length > 0 && pointer.y < Math.min(...middles)
  const isBelow = !middles.length || pointer.y > Math.max(...middles)
  const edge = isAbove ? 'top' : isBelow ? 'bottom' : undefined
  const scroller = droppableContainers.find((item) => item.data.current?.scrolls === lane.id)
  return [{ id: scroller?.id ?? lane.id, data: { ...lane.data, edge } }]
}
