export type Project = {
  id: number
  title: string
  description: string
  category: string
  technologies: string[]
  gitHubUrl: string | null
  liveUrl: string | null
  date: string
}

export type ProjectInput = Omit<Project, 'id'>

export type Blogpost = {
  id: number
  title: string
  category: string
  summary: string
  content: string
  publicationDate: string
}

export type BlogpostInput = Omit<Blogpost, 'id'>

export type Role = 'Gast' | 'Editor' | 'Admin'

export type CurrentUser = {
  email: string
  roles: Role[]
}

export type Credentials = {
  email: string
  password: string
}
