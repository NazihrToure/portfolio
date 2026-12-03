import { useCallback } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError } from '../api/client'
import { createProject, getProject, updateProject } from '../api/projects'
import type { ProjectInput } from '../api/types'
import LoadError from '../components/LoadError'
import ProjectForm from '../components/ProjectForm'
import StatusMessage from '../components/StatusMessage'
import { useApiData } from '../hooks/useApiData'
import { parseId } from '../utils/format'

function NewProject() {
  const navigate = useNavigate()

  async function handleCreate(input: ProjectInput) {
    const project = await createProject(input)
    navigate(`/projects/${project.id}`, { state: { message: 'The project has been created.' } })
  }

  return (
    <>
      <h1>New project</h1>
      <ProjectForm submitLabel="Create project" cancelTo="/projects" onSubmit={handleCreate} />
    </>
  )
}

function EditProject({ id }: { id: number | null }) {
  const navigate = useNavigate()
  const load = useCallback(
    (signal: AbortSignal) => (id === null ? Promise.reject(new ApiError(404, 'Not found')) : getProject(id, signal)),
    [id],
  )
  const { data: project, error, loading, reload } = useApiData(load)

  async function handleUpdate(input: ProjectInput) {
    await updateProject(id!, input)
    navigate(`/projects/${id}`, { state: { message: 'The project has been updated.' } })
  }

  return (
    <>
      <h1>Edit project</h1>
      {loading && <StatusMessage>Loading project…</StatusMessage>}
      {error?.status === 404 && <StatusMessage variant="error">This project does not exist or has been removed.</StatusMessage>}
      {error && error.status !== 404 && <LoadError error={error} onRetry={reload} />}
      {project && (
        <ProjectForm key={project.id} project={project} submitLabel="Save changes" cancelTo={`/projects/${project.id}`} onSubmit={handleUpdate} />
      )}
    </>
  )
}

export default function ProjectEditorPage({ mode }: { mode: 'create' | 'edit' }) {
  const id = parseId(useParams().id)

  return (
    <div className="page narrow-page max-width-container">
      <Link className="back-link" to={mode === 'edit' && id !== null ? `/projects/${id}` : '/projects'}>
        ← {mode === 'edit' ? 'Back to project' : 'All projects'}
      </Link>
      {mode === 'create' ? <NewProject /> : <EditProject id={id} />}
    </div>
  )
}
