import { Link } from 'react-router'
import { getBlogposts } from '../api/blogposts'
import { useAuth } from '../auth/authContext'
import BlogpostCard from '../components/BlogpostCard'
import FlashMessage from '../components/FlashMessage'
import LoadError from '../components/LoadError'
import StatusMessage from '../components/StatusMessage'
import { useApiData } from '../hooks/useApiData'

export default function BlogpostsPage() {
  const { data: blogposts, error, loading, reload } = useApiData(getBlogposts)
  const { canManageContent } = useAuth()

  return (
    <div className="page blog-page max-width-container">
      <section className="blog-intro">
        <p className="eyebrow">Student developer / learning in public</p>
        <h1>The learning blog<span>.</span></h1>
        <p className="intro-copy">
          A place for the things I learn while building for the web: small discoveries, project decisions, and lessons I want to remember.
        </p>
        <Link className="text-link" to="/projects">See what I'm building <span aria-hidden="true">↗</span></Link>
      </section>

      <section className="blog-content" aria-labelledby="notes-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">From the notebook</p>
            <h2 id="notes-title">Recent notes</h2>
          </div>
          {canManageContent && <Link className="button" to="/blogposts/new">New blogpost</Link>}
        </div>
        <FlashMessage />

        {loading && <StatusMessage>Loading posts…</StatusMessage>}
        {error && <LoadError error={error} onRetry={reload} />}
        {blogposts && blogposts.length === 0 && <StatusMessage>No posts have been published yet.</StatusMessage>}
        {blogposts && blogposts.length > 0 && (
          <>
            <p className="result-count" role="status">
              {blogposts.length} {blogposts.length === 1 ? 'post' : 'posts'}
            </p>
            <div className="post-list">
              {blogposts.map((blogpost, index) => (
                <BlogpostCard key={blogpost.id} blogpost={blogpost} position={index + 1} />
              ))}
            </div>
          </>
        )}
      </section>

      <aside className="blog-outro">
        <div>
          <p className="eyebrow">Still learning</p>
          <h2>More work in progress.</h2>
          <p>This space will grow along with the projects and ideas behind it.</p>
        </div>
        <Link className="text-link" to="/projects">Explore projects <span aria-hidden="true">↗</span></Link>
      </aside>
    </div>
  )
}
