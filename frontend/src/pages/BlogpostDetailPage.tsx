import { useCallback } from 'react'
import { Link, useParams } from 'react-router'
import { getBlogpost } from '../api/blogposts'
import { ApiError } from '../api/client'
import LoadError from '../components/LoadError'
import StatusMessage from '../components/StatusMessage'
import { useApiData } from '../hooks/useApiData'
import { formatDate, parseId } from '../utils/format'

export default function BlogpostDetailPage() {
  const id = parseId(useParams().id)
  const load = useCallback(
    (signal: AbortSignal) => (id === null ? Promise.reject(new ApiError(404, 'Not found')) : getBlogpost(id, signal)),
    [id],
  )
  const { data: blogpost, error, loading, reload } = useApiData(load)
  const date = blogpost ? formatDate(blogpost.publicationDate) : null

  return (
    <div className="page narrow-page max-width-container detail-page">
      <Link className="back-link" to="/blogposts">← All blogposts</Link>

      {loading && <StatusMessage>Loading blogpost…</StatusMessage>}

      {error?.status === 404 && (
        <>
          <h1>Blogpost not found</h1>
          <p className="page-intro">This blogpost does not exist or has been removed.</p>
        </>
      )}

      {error && error.status !== 404 && <LoadError error={error} onRetry={reload} />}

      {blogpost && (
        <article>
          <header className="detail-header">
            <p className="eyebrow">{blogpost.category}</p>
            <h1>{blogpost.title}</h1>
            {date && (
              <p className="muted">
                <time dateTime={blogpost.publicationDate}>{date}</time>
              </p>
            )}
            <p className="detail-summary">{blogpost.summary}</p>
          </header>
          <div className="detail-body">
            {blogpost.content.split(/\r?\n\s*\r?\n/).filter((text) => text.trim()).map((text, index) => (
              <p key={index}>{text}</p>
            ))}
          </div>
        </article>
      )}
    </div>
  )
}
