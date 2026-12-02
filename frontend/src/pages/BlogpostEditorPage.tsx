import { useCallback } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { createBlogpost, getBlogpost, updateBlogpost } from '../api/blogposts'
import { ApiError } from '../api/client'
import type { BlogpostInput } from '../api/types'
import BlogpostForm from '../components/BlogpostForm'
import LoadError from '../components/LoadError'
import StatusMessage from '../components/StatusMessage'
import { useApiData } from '../hooks/useApiData'
import { parseId } from '../utils/format'

function NewBlogpost() {
  const navigate = useNavigate()

  async function handleCreate(input: BlogpostInput) {
    const blogpost = await createBlogpost(input)
    navigate(`/blogposts/${blogpost.id}`, { state: { message: 'The blogpost has been created.' } })
  }

  return (
    <>
      <h1>New blogpost</h1>
      <BlogpostForm submitLabel="Create blogpost" cancelTo="/blogposts" onSubmit={handleCreate} />
    </>
  )
}

function EditBlogpost({ id }: { id: number | null }) {
  const navigate = useNavigate()
  const load = useCallback(
    (signal: AbortSignal) => (id === null ? Promise.reject(new ApiError(404, 'Not found')) : getBlogpost(id, signal)),
    [id],
  )
  const { data: blogpost, error, loading, reload } = useApiData(load)

  async function handleUpdate(input: BlogpostInput) {
    await updateBlogpost(id!, input)
    navigate(`/blogposts/${id}`, { state: { message: 'The blogpost has been updated.' } })
  }

  return (
    <>
      <h1>Edit blogpost</h1>
      {loading && <StatusMessage>Loading blogpost…</StatusMessage>}
      {error?.status === 404 && <StatusMessage variant="error">This blogpost does not exist or has been removed.</StatusMessage>}
      {error && error.status !== 404 && <LoadError error={error} onRetry={reload} />}
      {blogpost && (
        <BlogpostForm key={blogpost.id} blogpost={blogpost} submitLabel="Save changes" cancelTo={`/blogposts/${blogpost.id}`} onSubmit={handleUpdate} />
      )}
    </>
  )
}

export default function BlogpostEditorPage({ mode }: { mode: 'create' | 'edit' }) {
  const id = parseId(useParams().id)

  return (
    <div className="page narrow-page max-width-container">
      <Link className="back-link" to={mode === 'edit' && id !== null ? `/blogposts/${id}` : '/blogposts'}>
        ← {mode === 'edit' ? 'Back to blogpost' : 'All blogposts'}
      </Link>
      {mode === 'create' ? <NewBlogpost /> : <EditBlogpost id={id} />}
    </div>
  )
}
