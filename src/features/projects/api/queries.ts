import { keepPreviousData, queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'

import { toast } from '@/components/ui/toast'
import { activityKeys } from '@/features/activity/api/queries'
import { peopleKeys } from '@/features/people/api/queries'
import { changeTask, fetchProject, fetchProjects } from '@/features/projects/api/api'
import type { Task, TaskChange } from '@/features/projects/lib/types'
import { errorMessage } from '@/lib/api-error'
import { createQueryKeys } from '@/lib/key-factory'

export const projectKeys = createQueryKeys('projects')

export const projectListOptions = (clientId?: string) =>
  queryOptions({
    queryKey: [...projectKeys.lists(), { clientId }] as const,
    queryFn: ({ signal }) => fetchProjects(clientId, signal),
    placeholderData: clientId ? undefined : keepPreviousData,
  })

export const projectOptions = (id: string) =>
  queryOptions({
    queryKey: projectKeys.detail(id),
    queryFn: ({ signal }) => fetchProject(id, signal),
  })

type Change = {
  task: Task
  change: TaskChange
  // The whole board as it looks after the change, shown before the API answers.
  tasks: Task[]
}

export function useTaskChange(projectId: string) {
  const queryClient = useQueryClient()
  const { queryKey } = projectOptions(projectId)
  const mutationKey = [...queryKey, 'change']

  return useMutation({
    mutationKey,
    mutationFn: ({ task, change }: Change) => changeTask(projectId, task.id, change),
    onMutate: async ({ tasks }) => {
      // A refetch that is still on its way would overwrite the optimistic board.
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData(queryKey)
      queryClient.setQueryData(queryKey, (project) => project && { ...project, tasks })
      return { previous }
    },
    onError: (error, { task }, context) => {
      queryClient.setQueryData(queryKey, context?.previous)
      toast.add({
        type: 'error',
        title: `${task.title} Went Back`,
        description: errorMessage(error),
      })
    },
    onSettled: () => {
      // Several quick changes refetch once, after the last one.
      if (queryClient.isMutating({ mutationKey }) > 1) return
      for (const scope of [projectKeys.all, activityKeys.all, peopleKeys.lists()])
        void queryClient.invalidateQueries({ queryKey: scope })
    },
  })
}
