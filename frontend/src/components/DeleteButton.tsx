import { useRef, useState } from 'react'
import { toApiError } from '../api/client'
import { useAuth } from '../auth/authContext'
import { describeMutationError } from '../utils/errors'
import StatusMessage from './StatusMessage'

type DeleteButtonProps = {
  item: string
  title: string
  onDelete: () => Promise<void>
}

export default function DeleteButton({ item, title, onDelete }: DeleteButtonProps) {
  const { refresh } = useAuth()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const deleteButtonRef = useRef<HTMLButtonElement>(null)

  async function handleConfirm() {
    if (deleting) {
      return
    }
    setDeleting(true)
    setError(null)
    try {
      await onDelete()
    } catch (caught) {
      const apiError = toApiError(caught)
      if (apiError.status === 401) {
        void refresh()
      }
      setError(describeMutationError(apiError, item))
      setDeleting(false)
      setConfirming(false)
    }
  }

  function handleCancel() {
    setConfirming(false)
    requestAnimationFrame(() => deleteButtonRef.current?.focus())
  }

  return (
    <div className="delete-control">
      {confirming ? (
        <div className="confirm-box" role="group" aria-labelledby="confirm-delete-text">
          <p id="confirm-delete-text">
            Delete the {item} “{title}”? This cannot be undone.
          </p>
          <div className="button-row">
            <button className="button button-danger" type="button" onClick={handleConfirm} disabled={deleting} autoFocus>
              {deleting ? 'Deleting…' : `Yes, delete ${item}`}
            </button>
            <button className="button button-secondary" type="button" onClick={handleCancel} disabled={deleting}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button ref={deleteButtonRef} className="button button-danger" type="button" onClick={() => setConfirming(true)}>
          Delete {item}
        </button>
      )}
      {error && <StatusMessage variant="error">{error}</StatusMessage>}
    </div>
  )
}
