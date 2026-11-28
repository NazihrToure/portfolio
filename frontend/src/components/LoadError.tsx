import type { ApiError } from '../api/client'
import StatusMessage from './StatusMessage'

type LoadErrorProps = {
  error: ApiError
  onRetry: () => void
}

export default function LoadError({ error, onRetry }: LoadErrorProps) {
  return (
    <StatusMessage variant="error">
      <p>{error.message}</p>
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onRetry}>Try again</button>
      </div>
    </StatusMessage>
  )
}
