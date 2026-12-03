import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { getProjects } from '../api/projects'
import { useAuth } from '../auth/authContext'
import FlashMessage from '../components/FlashMessage'
import LoadError from '../components/LoadError'
import ProjectCard from '../components/ProjectCard'
import StatusMessage from '../components/StatusMessage'
import { useApiData } from '../hooks/useApiData'

export default function ProjectsPage() {
  const { data: projects, error, loading, reload } = useApiData(getProjects)
  const [technology, setTechnology] = useState('all')
  const { canManageContent } = useAuth()

  const technologies = useMemo(() => {
    const names = new Set(projects?.flatMap((project) => project.technologies))
    return Array.from(names).sort((a, b) => a.localeCompare(b))
  }, [projects])

  const visibleProjects = useMemo(() => {
    if (!projects || technology === 'all') {
      return projects ?? []
    }
    return projects.filter((project) => project.technologies.includes(technology))
  }, [projects, technology])

  return (
    <div className="page max-width-container projects-page">
      <div className="page-heading">
        <h1>Projects</h1>
        {canManageContent && <Link className="button" to="/projects/new">New project</Link>}
      </div>
      <FlashMessage />

      {loading && <StatusMessage>Loading projects…</StatusMessage>}
      {error && <LoadError error={error} onRetry={reload} />}
      {projects && projects.length === 0 && <StatusMessage>No projects have been published yet.</StatusMessage>}

      {projects && projects.length > 0 && (
        <>
          <div className="project-filters">
            <label htmlFor="technology-filter">Technology</label>
            <select id="technology-filter" value={technology} onChange={(event) => setTechnology(event.target.value)}>
              <option value="all">All technologies</option>
              {technologies.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>
          <p className="result-count" role="status">
            {visibleProjects.length === 0
              ? 'No projects found for this technology.'
              : `${visibleProjects.length} ${visibleProjects.length === 1 ? 'project' : 'projects'}`}
          </p>
          <div className="projects-container">
            {visibleProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
