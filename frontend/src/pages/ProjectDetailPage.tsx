import { useCallback } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError } from '../api/client'
import { deleteProject, getProject } from '../api/projects'
import { useAuth } from '../auth/authContext'
import DeleteButton from '../components/DeleteButton'
import FlashMessage from '../components/FlashMessage'
import LoadError from '../components/LoadError'
import ProjectLinks from '../components/ProjectLinks'
import StatusMessage from '../components/StatusMessage'
import TagList from '../components/TagList'
import { useApiData } from '../hooks/useApiData'
import { formatDate, parseId } from '../utils/format'

export default function ProjectDetailPage() {
  const id = parseId(useParams().id)
  const load = useCallback(
    (signal: AbortSignal) => (id === null ? Promise.reject(new ApiError(404, 'Not found')) : getProject(id, signal)),
    [id],
  )
  const { data: project, error, loading, reload } = useApiData(load)
  const { canManageContent } = useAuth()
  const navigate = useNavigate()

  async function handleDelete() {
    await deleteProject(id!)
    navigate('/projects', { state: { message: 'The project has been deleted.' } })
  }

  return (
    <div className="page narrow-page max-width-container detail-page">
      <Link className="back-link" to="/projects">← All projects</Link>
      <FlashMessage />

      {loading && <StatusMessage>Loading project…</StatusMessage>}

      {error?.status === 404 && (
        <>
          <h1>Project not found</h1>
          <p className="page-intro">This project does not exist or has been removed.</p>
        </>
      )}

      {error && error.status !== 404 && <LoadError error={error} onRetry={reload} />}

      {project && (
        <article>
          <header className="detail-header">
            <p className="eyebrow">{project.category}</p>
            <h1>{project.title}</h1>
            {formatDate(project.date) && (
              <p className="muted">
                <time dateTime={project.date}>{formatDate(project.date)}</time>
              </p>
            )}
          </header>
          <div className="detail-body">
            {project.description.split(/\r?\n\s*\r?\n/).filter((text) => text.trim()).map((text, index) => (
              <p key={index}>{text}</p>
            ))}
          </div>
          <TagList tags={project.technologies} label="Technologies" />
          <div className="project-links">
            <ProjectLinks project={project} />
          </div>
          {canManageContent && (
            <section className="manage-actions" aria-label="Manage project">
              <Link className="button button-secondary" to={`/projects/${project.id}/edit`}>Edit project</Link>
              <DeleteButton item="project" title={project.title} onDelete={handleDelete} />
            </section>
          )}
        </article>
      )}
    </div>
  )
}
