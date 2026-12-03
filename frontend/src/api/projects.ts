import { apiRequest } from './client'
import type { Project, ProjectInput } from './types'

export function getProjects(signal?: AbortSignal) {
  return apiRequest<Project[]>('/projects', { signal })
}

export function getProject(id: number, signal?: AbortSignal) {
  return apiRequest<Project>(`/projects/${id}`, { signal })
}

export function createProject(project: ProjectInput) {
  return apiRequest<Project>('/projects', { method: 'POST', body: project })
}

export function updateProject(id: number, project: ProjectInput) {
  return apiRequest<void>(`/projects/${id}`, { method: 'PUT', body: project })
}

export function deleteProject(id: number) {
  return apiRequest<void>(`/projects/${id}`, { method: 'DELETE' })
}
