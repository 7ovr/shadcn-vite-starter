import type { Project, ProjectSummary, TaskChange } from '@/features/projects/lib/types'
import { http } from '@/integrations/axios'

export async function fetchProjects(clientId: string | undefined, signal?: AbortSignal) {
  const { data } = await http.get<ProjectSummary[]>('/projects', { params: { clientId }, signal })
  return data
}

export async function fetchProject(id: string, signal?: AbortSignal) {
  const { data } = await http.get<Project>(`/projects/${encodeURIComponent(id)}`, { signal })
  return data
}

export async function changeTask(projectId: string, taskId: string, change: TaskChange) {
  const { data } = await http.patch<Project>(
    `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
    change,
  )
  return data
}
