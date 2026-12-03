import { Link } from 'react-router'
import type { Blogpost } from '../api/types'
import { formatDate } from '../utils/format'

type BlogpostCardProps = {
  blogpost: Blogpost
  position: number
}

export default function BlogpostCard({ blogpost, position }: BlogpostCardProps) {
  const date = formatDate(blogpost.publicationDate)

  return (
    <article className="post-card">
      <div className="post-meta">
        <span>{String(position).padStart(2, '0')}</span>
        <span>{blogpost.category}</span>
        {date && <time dateTime={blogpost.publicationDate}>{date}</time>}
      </div>
      <div className="post-body">
        <h3>
          <Link to={`/blogposts/${blogpost.id}`}>{blogpost.title}</Link>
        </h3>
        <p>{blogpost.summary}</p>
        <Link className="text-link post-link" to={`/blogposts/${blogpost.id}`}>
          Read note<span className="visually-hidden">: {blogpost.title}</span> <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  )
}
