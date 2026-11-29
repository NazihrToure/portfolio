import { apiRequest } from './client'
import type { Blogpost, BlogpostInput } from './types'

export function getBlogposts(signal?: AbortSignal) {
  return apiRequest<Blogpost[]>('/blogposts', { signal })
}

export function getBlogpost(id: number, signal?: AbortSignal) {
  return apiRequest<Blogpost>(`/blogposts/${id}`, { signal })
}

export function createBlogpost(blogpost: BlogpostInput) {
  return apiRequest<Blogpost>('/blogposts', { method: 'POST', body: blogpost })
}

export function updateBlogpost(id: number, blogpost: BlogpostInput) {
  return apiRequest<void>(`/blogposts/${id}`, { method: 'PUT', body: blogpost })
}

export function deleteBlogpost(id: number) {
  return apiRequest<void>(`/blogposts/${id}`, { method: 'DELETE' })
}
