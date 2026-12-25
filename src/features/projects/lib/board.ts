import { LANES, type LaneId, type Task } from '@/features/projects/lib/types'
import { toDay } from '@/lib/days'

// Where a task is going: next to another task, or to an edge of a lane.
export type Destination = { lane: LaneId; anchor?: string; edge: 'top' | 'bottom' }

export function placeTask(tasks: Task[], task: Task, { lane, anchor, edge }: Destination): Task[] {
  if (anchor === task.id) return tasks
  const rest = tasks.filter((item) => item.id !== task.id)
  const column = rest.filter((item) => item.lane === lane)
  const isMovingDown =
    task.lane === lane &&
    tasks.findIndex((item) => item.id === anchor) > tasks.findIndex((item) => item.id === task.id)
  const neighbor =
    column.find((item) => item.id === anchor) ?? (edge === 'top' ? column[0] : column.at(-1))
  const isAfter = anchor ? isMovingDown : edge === 'bottom'
  const index = neighbor ? rest.indexOf(neighbor) + Number(isAfter) : rest.length
  const placed = task.lane === lane ? task : { ...task, lane, movedOn: toDay() }
  return rest.toSpliced(index, 0, placed)
}

export function positionOf(tasks: Task[], id: string) {
  const lane = tasks.find((item) => item.id === id)?.lane
  const column = tasks.filter((item) => item.lane === lane)
  return { position: column.findIndex((item) => item.id === id), total: column.length }
}

export function describePosition(tasks: Task[], id: string) {
  const task = tasks.find((item) => item.id === id)
  if (!task) return ''
  const { position, total } = positionOf(tasks, id)
  const lane = LANES.find((item) => item.id === task.lane)
  return `${lane?.title}, position ${position + 1} of ${total}`
}
