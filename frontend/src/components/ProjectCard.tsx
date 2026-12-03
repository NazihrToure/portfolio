import { Link } from 'react-router'
import type { Project } from '../api/types'
import ProjectLinks from './ProjectLinks'
import TagList from './TagList'

type ProjectCardProps = {
  project: Project
}

export default function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="project-box">
      <p className="project-category">{project.category}</p>
      <h2>
        <Link to={`/projects/${project.id}`}>{project.title}</Link>
      </h2>
      <TagList tags={project.technologies} label={`Technologies used in ${project.title}`} />
      <div className="project-links">
        <Link className="project-link" to={`/projects/${project.id}`}>
          Read more<span className="visually-hidden"> about {project.title}</span>
        </Link>
        <ProjectLinks project={project} />
      </div>
    </article>
  )
}
