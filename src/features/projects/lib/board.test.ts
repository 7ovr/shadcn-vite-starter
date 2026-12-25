import { describe, expect, it } from 'vitest'

import { describePosition, placeTask } from '@/features/projects/lib/board'
import type { LaneId, Task } from '@/features/projects/lib/types'

const task = (id: string, lane: LaneId) => ({ id, lane, title: id, movedOn: '2026-01-01' }) as Task

const TASKS = [task('a', 'todo'), task('b', 'todo'), task('c', 'todo'), task('d', 'progress')]
const ids = (tasks: Task[], lane: LaneId) =>
  tasks.filter((item) => item.lane === lane).map((item) => item.id)

describe('placeTask', () => {
  it('moves a task to the top or the bottom of another lane', () => {
    const top = placeTask(TASKS, TASKS[0]!, { lane: 'progress', edge: 'top' })
    expect(ids(top, 'progress')).toEqual(['a', 'd'])
    expect(ids(top, 'todo')).toEqual(['b', 'c'])
    const bottom = placeTask(TASKS, TASKS[0]!, { lane: 'progress', edge: 'bottom' })
    expect(ids(bottom, 'progress')).toEqual(['d', 'a'])
  })

  it('lands after a neighbour when moving down and before it when moving up', () => {
    const down = placeTask(TASKS, TASKS[0]!, { lane: 'todo', anchor: 'b', edge: 'bottom' })
    expect(ids(down, 'todo')).toEqual(['b', 'a', 'c'])
    const up = placeTask(TASKS, TASKS[2]!, { lane: 'todo', anchor: 'a', edge: 'bottom' })
    expect(ids(up, 'todo')).toEqual(['c', 'a', 'b'])
  })

  it('fills an empty lane and leaves a task dropped on itself alone', () => {
    expect(ids(placeTask(TASKS, TASKS[0]!, { lane: 'done', edge: 'top' }), 'done')).toEqual(['a'])
    expect(placeTask(TASKS, TASKS[0]!, { lane: 'todo', anchor: 'a', edge: 'top' })).toBe(TASKS)
  })
})

it('describes where a task is', () => {
  expect(describePosition(TASKS, 'b')).toBe('To Do, position 2 of 3')
})
