import { useCallback, useEffect, useState } from 'react'
import { ApiError, toApiError } from '../api/client'

type Loader<T> = (signal: AbortSignal) => Promise<T>

type Result<T> = {
  load: Loader<T>
  attempt: number
  data?: T
  error?: ApiError
}

export function useApiData<T>(load: Loader<T>) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result<T>>()

  useEffect(() => {
    const controller = new AbortController()

    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) {
          setResult({ load, attempt, data })
        }
      },
      (error) => {
        if (!controller.signal.aborted) {
          setResult({ load, attempt, error: toApiError(error) })
        }
      },
    )

    return () => controller.abort()
  }, [load, attempt])

  const reload = useCallback(() => setAttempt((value) => value + 1), [])
  const current = result?.load === load && result.attempt === attempt ? result : undefined

  return {
    data: current?.data,
    error: current?.error,
    loading: current === undefined,
    reload,
  }
}
