import type { Project } from '../api/types'
import { isWebsiteUrl } from '../utils/format'

type ProjectLinksProps = {
  project: Pick<Project, 'title' | 'liveUrl' | 'gitHubUrl'>
}

export default function ProjectLinks({ project }: ProjectLinksProps) {
  const hasLive = isWebsiteUrl(project.liveUrl)
  const hasGitHub = isWebsiteUrl(project.gitHubUrl)

  return (
    <>
      {hasLive && (
        <a className="project-link" href={project.liveUrl!} target="_blank" rel="noopener noreferrer">
          View project <span aria-hidden="true">↗</span>
          <span className="visually-hidden"> {project.title} (opens in a new tab)</span>
        </a>
      )}
      {hasGitHub && (
        <a className="project-link project-link-github" href={project.gitHubUrl!} target="_blank" rel="noopener noreferrer">
          View GitHub <span aria-hidden="true">↗</span>
          <span className="visually-hidden"> repository of {project.title} (opens in a new tab)</span>
        </a>
      )}
    </>
  )
}
